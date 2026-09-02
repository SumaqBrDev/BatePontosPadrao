import { Request, Response } from 'express';
import { ForbiddenError } from '../utils/errors';

jest.mock('../utils/prisma', () => ({
  __esModule: true,
  default: {
    configuracaoEmpresa: { findUnique: jest.fn() },
    usuario: { findMany: jest.fn(), findFirst: jest.fn(), findUnique: jest.fn() },
    registroPonto: { findMany: jest.fn() },
    assinatura: { findUnique: jest.fn() },
  },
}));

jest.mock('exceljs', () => {
  class FakeRow {
    font: Record<string, unknown> | undefined;
    alignment: Record<string, unknown> | undefined;
    private cells = new Map<string, { value: unknown; font?: Record<string, unknown>; alignment?: Record<string, unknown> }>();

    getCell(key: string) {
      if (!this.cells.has(key)) {
        this.cells.set(key, { value: null });
      }
      return this.cells.get(key)!;
    }

    commit() {
      return undefined;
    }
  }

  class FakeWorksheet {
    columns: unknown[] = [];
    rows: unknown[] = [];
    private indexedRows = new Map<number, FakeRow>();

    constructor(public readonly name: string) {}

    getRow(index: number) {
      if (!this.indexedRows.has(index)) {
        this.indexedRows.set(index, new FakeRow());
      }
      return this.indexedRows.get(index)!;
    }

    addRow(data: unknown) {
      this.rows.push(data);
      return new FakeRow();
    }
  }

  class FakeWorkbook {
    creator: string | undefined;
    created: Date | undefined;
    worksheets = [new FakeWorksheet('Template')];
    xlsx = {
      write: jest.fn(async () => undefined),
      readFile: jest.fn(async () => undefined),
      load: jest.fn(async () => undefined),
    };

    addWorksheet(name: string) {
      const worksheet = new FakeWorksheet(name);
      this.worksheets.push(worksheet);
      return worksheet;
    }
  }

  return {
    __esModule: true,
    default: {
      Workbook: FakeWorkbook,
    },
  };
});

import prisma from '../utils/prisma';
import { listarRelatorioGeral } from '../controllers/admin.controller';
import { exportarExcelEmpresa } from '../controllers/excel.controller';
import stripeRoutes from '../routes/stripe.routes';
import { escopoEmpresa, getEmpresaId } from '../utils/tenant';
import { FUSO_PADRAO, fusoHorarioDaEmpresa, toUTCNoon } from '../utils/timezone';

function makeRequest(extra: Partial<Request> = {}): Request {
  return {
    query: {},
    params: {},
    body: {},
    usuario: {
      sub: 'admin-1',
      tipo: 'administrador',
      nome: 'Admin',
      empresaId: 'emp-1',
      inhabilitado: false,
      loginAt: Date.now(),
    },
    ...extra,
  } as Request;
}

function makeResponse() {
  const headers = new Map<string, string>();
  const res = {
    json: jest.fn(),
    status: jest.fn(),
    setHeader: jest.fn((name: string, value: string) => {
      headers.set(name, value);
    }),
    end: jest.fn(),
    send: jest.fn(),
  } as unknown as Response;

  (res.status as jest.Mock).mockReturnValue(res);

  return {
    res,
    headers,
  };
}

describe('WU-5 backend cleanup', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.useFakeTimers().setSystemTime(new Date('2026-08-01T04:30:00.000Z'));
    (prisma.configuracaoEmpresa.findUnique as jest.Mock).mockResolvedValue({
      empresaId: 'emp-1',
      fusoHorario: 'America/Lima',
    });
    (prisma.usuario.findMany as jest.Mock).mockResolvedValue([]);
    (prisma.registroPonto.findMany as jest.Mock).mockResolvedValue([]);
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  describe('tenant helper', () => {
    it('escopoEmpresa retorna filtro de empresa para administradores', () => {
      const req = makeRequest();
      expect(escopoEmpresa(req)).toEqual({ empresaId: 'emp-1' });
    });

    it('escopoEmpresa libera super_admin sem filtro e getEmpresaId exige empresa concreta', () => {
      const superReq = makeRequest({
        usuario: {
          sub: 'super-1',
          tipo: 'super_admin',
          nome: 'Super',
          empresaId: null,
          inhabilitado: false,
          loginAt: Date.now(),
        },
      });

      expect(escopoEmpresa(superReq)).toEqual({});
      expect(() => getEmpresaId(superReq)).toThrow(ForbiddenError);
    });
  });

  describe('shared timezone resolution', () => {
    it('fusoHorarioDaEmpresa usa o fuso configurado da empresa', async () => {
      await expect(fusoHorarioDaEmpresa('emp-1')).resolves.toBe('America/Lima');
      expect(prisma.configuracaoEmpresa.findUnique).toHaveBeenCalledWith({ where: { empresaId: 'emp-1' } });
    });

    it('fusoHorarioDaEmpresa cai no padrão quando a empresa não tem configuração ou quando é super_admin', async () => {
      (prisma.configuracaoEmpresa.findUnique as jest.Mock).mockResolvedValueOnce(null);

      await expect(fusoHorarioDaEmpresa('emp-1')).resolves.toBe(FUSO_PADRAO);
      await expect(fusoHorarioDaEmpresa(null)).resolves.toBe(FUSO_PADRAO);
    });
  });

  describe('admin reports use company timezone', () => {
    it('listarRelatorioGeral calcula o período usando o fuso da empresa', async () => {
      const req = makeRequest();
      const { res } = makeResponse();

      await listarRelatorioGeral(req, res);

      const call = (prisma.usuario.findMany as jest.Mock).mock.calls[0][0];
      expect(call.where).toEqual(expect.objectContaining({ empresaId: 'emp-1', ativo: true, deletedAt: null }));
      expect(call.select.registros.where.dataRegistro.gte.toISOString()).toBe(toUTCNoon('2026-07-01').toISOString());
      expect(call.select.registros.where.dataRegistro.lte.toISOString()).toBe(toUTCNoon('2026-07-31').toISOString());
      expect((res.json as jest.Mock).mock.calls[0][0].periodo).toBe('07/2026');
    });

    it('listarRelatorioGeral preserva o fallback legado para America/Sao_Paulo sem configuração', async () => {
      (prisma.configuracaoEmpresa.findUnique as jest.Mock).mockResolvedValueOnce(null);
      const req = makeRequest();
      const { res } = makeResponse();

      await listarRelatorioGeral(req, res);

      const call = (prisma.usuario.findMany as jest.Mock).mock.calls[0][0];
      expect(call.select.registros.where.dataRegistro.gte.toISOString()).toBe(toUTCNoon('2026-08-01').toISOString());
      expect(call.select.registros.where.dataRegistro.lte.toISOString()).toBe(toUTCNoon('2026-08-31').toISOString());
      expect((res.json as jest.Mock).mock.calls[0][0].periodo).toBe('08/2026');
    });
  });

  describe('excel exports use company timezone', () => {
    it('exportarExcelEmpresa usa o fuso da empresa para período padrão e mantém o escopo do tenant', async () => {
      (prisma.usuario.findMany as jest.Mock).mockResolvedValue([
        { id: 'col-1', nomeCompleto: 'Maria', cpf: '12345678901' },
      ]);
      const req = makeRequest();
      const { res, headers } = makeResponse();

      await exportarExcelEmpresa(req, res);

      const usuariosCall = (prisma.usuario.findMany as jest.Mock).mock.calls[0][0];
      const registrosCall = (prisma.registroPonto.findMany as jest.Mock).mock.calls[0][0];
      expect(usuariosCall.where).toEqual(expect.objectContaining({ empresaId: 'emp-1', tipo: 'colaborador', ativo: true, deletedAt: null }));
      expect(registrosCall.where.dataRegistro.gte.toISOString()).toBe(toUTCNoon('2026-07-01').toISOString());
      expect(registrosCall.where.dataRegistro.lte.toISOString()).toBe(toUTCNoon('2026-07-31').toISOString());
      expect(headers.get('Content-Disposition')).toContain('Espelho_Empresa_JULHO_2026.xlsx');
      expect(res.end).toHaveBeenCalled();
    });

    it('exportarExcelEmpresa cai para Sao Paulo sem configuração da empresa', async () => {
      (prisma.configuracaoEmpresa.findUnique as jest.Mock).mockResolvedValueOnce(null);
      (prisma.usuario.findMany as jest.Mock).mockResolvedValue([
        { id: 'col-1', nomeCompleto: 'Maria', cpf: '12345678901' },
      ]);
      const req = makeRequest();
      const { res, headers } = makeResponse();

      await exportarExcelEmpresa(req, res);

      const registrosCall = (prisma.registroPonto.findMany as jest.Mock).mock.calls[0][0];
      expect(registrosCall.where.dataRegistro.gte.toISOString()).toBe(toUTCNoon('2026-08-01').toISOString());
      expect(registrosCall.where.dataRegistro.lte.toISOString()).toBe(toUTCNoon('2026-08-31').toISOString());
      expect(headers.get('Content-Disposition')).toContain('Espelho_Empresa_AGOSTO_2026.xlsx');
    });
  });

  describe('stripe status route cleanup', () => {
    it('mantém apenas uma rota GET /status em stripe.routes.ts', () => {
      const statusRoutes = (stripeRoutes as unknown as { stack: Array<{ route?: { path?: string; methods?: Record<string, boolean> } }> }).stack
        .filter((layer) => layer.route?.path === '/status' && layer.route.methods?.get);

      expect(statusRoutes).toHaveLength(1);
    });
  });
});
