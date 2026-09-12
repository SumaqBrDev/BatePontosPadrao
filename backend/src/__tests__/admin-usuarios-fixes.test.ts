import request from 'supertest';
import jwt from 'jsonwebtoken';
import { Request, Response } from 'express';
import { ZodError } from 'zod';
import { ForbiddenError, NotFoundError, ValidationError } from '../utils/errors';
import app from '../server';
import prisma from '../utils/prisma';
import {
  listarUsuarios,
  criarUsuario,
  atualizarUsuario,
  desativarUsuario,
} from '../controllers/admin.controller';

/**
 * Equipe — regras de listagem, desativação e cargo na criação.
 * - GET /admin/usuarios: administrador comum enxerga SOMENTE colaboradores;
 *   super_admin mantém visão completa.
 * - DELETE /admin/usuarios/:id e PATCH com ativo:false: proibidos para si
 *   mesmo e para administradores/super_admin (403 Forbidden).
 * - POST /admin/usuarios: cargoIds opcional (0..n, deduplicado), somente
 *   colaborador, do MESMO tenant, atribuído atomicamente com a criação do
 *   usuário. cargoId (singular) segue aceito por backwards compatibility.
 */

jest.mock('../utils/prisma', () => ({
  __esModule: true,
  default: {
    usuario: { findFirst: jest.fn(), findMany: jest.fn(), create: jest.fn(), update: jest.fn() },
    cargo: { findFirst: jest.fn(), findMany: jest.fn() },
    funcionarioCargo: { create: jest.fn(), createMany: jest.fn() },
    documentoLegal: { findFirst: jest.fn(), findMany: jest.fn() },
    consentimento: { findMany: jest.fn(), create: jest.fn() },
    sessao: { updateMany: jest.fn(), findMany: jest.fn() },
    empresa: { findUnique: jest.fn(), update: jest.fn() },
    configuracaoEmpresa: { findUnique: jest.fn() },
    registroPonto: { findUnique: jest.fn(), findMany: jest.fn() },
    $transaction: jest.fn(),
    $disconnect: jest.fn(),
  },
}));

const ACCESS_SECRET = 'admin-usuarios-fixes-secret';

function tokenDe(opts: { sub?: string; tipo?: string; empresaId?: string | null } = {}): string {
  return jwt.sign(
    {
      sub: opts.sub ?? 'admin-1',
      tipo: opts.tipo ?? 'administrador',
      nome: 'Admin',
      empresaId: opts.empresaId ?? 'emp-1',
      inhabilitado: false,
      loginAt: Date.now(),
    },
    ACCESS_SECRET,
    { expiresIn: '10m' }
  );
}

/** CPF válido (dígitos verificadores corretos) para os testes de criação. */
const CPF_VALIDO = '52998224725';

function reqBase(extra: Record<string, unknown> = {}): Request {
  return {
    params: {},
    body: {},
    ...extra,
  } as unknown as Request;
}

function resMock() {
  const res = { json: jest.fn(), status: jest.fn() } as unknown as Response;
  (res.status as jest.Mock).mockReturnValue(res);
  return res;
}

/** Cliente tx fake para a $transaction do criarUsuario. */
function txMock() {
  return {
    usuario: { create: jest.fn() },
    funcionarioCargo: { create: jest.fn(), createMany: jest.fn() },
  };
}

beforeAll(() => {
  process.env.JWT_ACCESS_SECRET = ACCESS_SECRET;
});

beforeEach(() => {
  jest.clearAllMocks();
  (prisma.empresa.findUnique as jest.Mock).mockResolvedValue({
      ativo: true,
      billingMode: 'free_forever',
      trialEndsAt: null,
      gracePeriodEndsAt: null,
      stripeCustomerId: null,
    });
  // Gate de consentimento: nenhum documento ativo → nada pendente.
  (prisma.documentoLegal.findMany as jest.Mock).mockResolvedValue([]);
  (prisma.consentimento.findMany as jest.Mock).mockResolvedValue([]);
  // Padrão: e-mail/usuário livre (clearAllMocks preserva implementações de
  // testes anteriores, então re-definimos o padrão explicitamente).
  (prisma.usuario.findFirst as jest.Mock).mockResolvedValue(null);
  // $transaction executa a função com o cliente tx fake.
  const tx = txMock();
  (prisma.$transaction as jest.Mock).mockImplementation(
    async (fn: (t: typeof tx) => Promise<unknown>) => fn(tx)
  );
  (prisma.$transaction as jest.Mock & { __tx: typeof tx }).__tx = tx;
});

function tx() {
  return (prisma.$transaction as jest.Mock & { __tx: ReturnType<typeof txMock> }).__tx;
}

describe('listarUsuarios — administrador vê somente colaboradores (Equipe)', () => {
  it('admin comum filtra por tipo=colaborador na consulta', async () => {
    (prisma.usuario.findMany as jest.Mock).mockResolvedValue([
      { id: 'u1', nomeCompleto: 'Maria', tipo: 'colaborador', cpf: '1', email: 'm@x.com', ativo: true, trocarSenha: false, inhabilitado: false, criadoEm: new Date() },
    ]);
    const res = resMock();
    const req = reqBase({ usuario: { sub: 'admin-1', empresaId: 'emp-1', tipo: 'administrador' } });

    await listarUsuarios(req, res);

    expect(prisma.usuario.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({ empresaId: 'emp-1', tipo: 'colaborador' }),
      })
    );
    expect((res.json as jest.Mock).mock.calls[0][0].dados).toHaveLength(1);
  });

  it('super_admin mantém visão completa (sem filtro de tipo/empresa)', async () => {
    (prisma.usuario.findMany as jest.Mock).mockResolvedValue([]);
    const res = resMock();
    const req = reqBase({ usuario: { sub: 'sa-1', empresaId: null, tipo: 'super_admin' } });

    await listarUsuarios(req, res);

    const where = (prisma.usuario.findMany as jest.Mock).mock.calls[0][0].where;
    expect(where.tipo).toBeUndefined();
    expect(where.empresaId).toBeUndefined();
    expect(where.deletedAt).toBeNull();
  });

  it('GET /api/admin/usuarios (integração): resposta contém apenas colaboradores', async () => {
    (prisma.usuario.findMany as jest.Mock).mockResolvedValue([
      { id: 'u1', nomeCompleto: 'Maria', cpf: '1', email: 'm@x.com', tipo: 'colaborador', ativo: true, trocarSenha: false, inhabilitado: false, criadoEm: new Date() },
    ]);

    const res = await request(app)
      .get('/api/admin/usuarios')
      .set('Authorization', `Bearer ${tokenDe()}`);

    expect(res.status).toBe(200);
    expect(res.body.sucesso).toBe(true);
    expect(res.body.dados).toHaveLength(1);
    expect(res.body.dados[0].tipo).toBe('colaborador');
    const where = (prisma.usuario.findMany as jest.Mock).mock.calls[0][0].where;
    expect(where.tipo).toBe('colaborador');
  });
});

describe('desativarUsuario — proibido para self e administradores', () => {
  it('bloqueia desativar a si mesmo (403)', async () => {
    (prisma.usuario.findFirst as jest.Mock).mockResolvedValue({ id: 'admin-1', tipo: 'administrador' });
    const req = reqBase({
      params: { id: 'admin-1' },
      usuario: { sub: 'admin-1', empresaId: 'emp-1', tipo: 'administrador' },
    });
    await expect(desativarUsuario(req, {} as Response)).rejects.toThrow(ForbiddenError);
  });

  it('bloqueia desativar outro administrador (403)', async () => {
    (prisma.usuario.findFirst as jest.Mock).mockResolvedValue({ id: 'u-admin', tipo: 'administrador' });
    const req = reqBase({
      params: { id: 'u-admin' },
      usuario: { sub: 'admin-1', empresaId: 'emp-1', tipo: 'administrador' },
    });
    await expect(desativarUsuario(req, {} as Response)).rejects.toThrow(ForbiddenError);
  });

  it('bloqueia desativar super_admin (403)', async () => {
    (prisma.usuario.findFirst as jest.Mock).mockResolvedValue({ id: 'u-sa', tipo: 'super_admin' });
    const req = reqBase({
      params: { id: 'u-sa' },
      usuario: { sub: 'admin-1', empresaId: 'emp-1', tipo: 'administrador' },
    });
    await expect(desativarUsuario(req, {} as Response)).rejects.toThrow(ForbiddenError);
  });

  it('permite desativar colaborador (soft delete)', async () => {
    (prisma.usuario.findFirst as jest.Mock).mockResolvedValue({ id: 'u-col', tipo: 'colaborador' });
    (prisma.usuario.update as jest.Mock).mockResolvedValue({ id: 'u-col' });
    const res = resMock();
    const req = reqBase({
      params: { id: 'u-col' },
      usuario: { sub: 'admin-1', empresaId: 'emp-1', tipo: 'administrador' },
    });

    await desativarUsuario(req, res);

    expect(prisma.usuario.update).toHaveBeenCalledWith(
      expect.objectContaining({ where: { id: 'u-col' }, data: expect.objectContaining({ deletedAt: expect.any(Date), ativo: false }) })
    );
    expect((res.json as jest.Mock).mock.calls[0][0].sucesso).toBe(true);
  });
});

describe('atualizarUsuario — ativo:false proibido para self e administradores', () => {
  it('bloqueia desativar a si mesmo via PATCH (403)', async () => {
    (prisma.usuario.findFirst as jest.Mock).mockResolvedValue({ id: 'admin-1', tipo: 'administrador' });
    const req = reqBase({
      params: { id: 'admin-1' },
      body: { ativo: false },
      usuario: { sub: 'admin-1', empresaId: 'emp-1', tipo: 'administrador' },
    });
    await expect(atualizarUsuario(req, {} as Response)).rejects.toThrow(ForbiddenError);
  });

  it('bloqueia desativar outro administrador via PATCH (403)', async () => {
    (prisma.usuario.findFirst as jest.Mock).mockResolvedValue({ id: 'u-admin', tipo: 'administrador' });
    const req = reqBase({
      params: { id: 'u-admin' },
      body: { ativo: false },
      usuario: { sub: 'admin-1', empresaId: 'emp-1', tipo: 'administrador' },
    });
    await expect(atualizarUsuario(req, {} as Response)).rejects.toThrow(ForbiddenError);
  });

  it('permite desativar colaborador via PATCH', async () => {
    (prisma.usuario.findFirst as jest.Mock).mockResolvedValue({ id: 'u-col', tipo: 'colaborador' });
    (prisma.usuario.update as jest.Mock).mockResolvedValue({ id: 'u-col', ativo: false });
    const res = resMock();
    const req = reqBase({
      params: { id: 'u-col' },
      body: { ativo: false },
      usuario: { sub: 'admin-1', empresaId: 'emp-1', tipo: 'administrador' },
    });

    await atualizarUsuario(req, res);

    expect(prisma.usuario.update).toHaveBeenCalledWith(
      expect.objectContaining({ where: { id: 'u-col' }, data: { ativo: false } })
    );
  });
});

describe('criarUsuario — cargoIds opcionais (0..n), somente colaborador e do mesmo tenant', () => {
  const payload = {
    nomeCompleto: 'Novo Colaborador',
    cpf: CPF_VALIDO,
    email: 'novo@jumper.com.br',
    tipo: 'colaborador',
    senhaInicial: 'Senha@123',
  };

  it('rejeita cargoId singular para perfil administrador (422)', async () => {
    const req = reqBase({
      body: { ...payload, tipo: 'administrador', cargoId: 7 },
      usuario: { sub: 'admin-1', empresaId: 'emp-1', tipo: 'administrador' },
    });
    await expect(criarUsuario(req, {} as Response)).rejects.toThrow(ValidationError);
    // Nenhuma consulta de cargo nem criação deve ocorrer.
    expect(prisma.cargo.findMany).not.toHaveBeenCalled();
    expect(prisma.$transaction).not.toHaveBeenCalled();
  });

  it('rejeita cargoIds para perfil administrador (422)', async () => {
    const req = reqBase({
      body: { ...payload, tipo: 'administrador', cargoIds: [7, 8] },
      usuario: { sub: 'admin-1', empresaId: 'emp-1', tipo: 'administrador' },
    });
    await expect(criarUsuario(req, {} as Response)).rejects.toThrow(ValidationError);
    // Nenhuma consulta de cargo nem criação deve ocorrer.
    expect(prisma.cargo.findMany).not.toHaveBeenCalled();
    expect(prisma.$transaction).not.toHaveBeenCalled();
  });

  it('rejeita cargoId de outra empresa (404, sem vazar tenant)', async () => {
    (prisma.usuario.findFirst as jest.Mock).mockResolvedValue(null); // email livre
    (prisma.cargo.findMany as jest.Mock).mockResolvedValue([]); // cargo não pertence à empresa
    const req = reqBase({
      body: { ...payload, cargoId: 99 },
      usuario: { sub: 'admin-1', empresaId: 'emp-1', tipo: 'administrador' },
    });
    await expect(criarUsuario(req, {} as Response)).rejects.toThrow(NotFoundError);
    expect(prisma.cargo.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ where: { id: { in: [99] }, empresaId: 'emp-1' } })
    );
    expect(prisma.$transaction).not.toHaveBeenCalled();
  });

  it('rejeita cargoIds parcialmente fora da empresa (404, sem vazar quais falharam)', async () => {
    (prisma.usuario.findFirst as jest.Mock).mockResolvedValue(null); // email livre
    // Só o cargo 7 existe na empresa; 99 é de outro tenant ou não existe.
    (prisma.cargo.findMany as jest.Mock).mockResolvedValue([{ id: 7 }]);
    const req = reqBase({
      body: { ...payload, cargoIds: [7, 99] },
      usuario: { sub: 'admin-1', empresaId: 'emp-1', tipo: 'administrador' },
    });
    await expect(criarUsuario(req, {} as Response)).rejects.toThrow(NotFoundError);
    expect(prisma.cargo.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ where: { id: { in: [7, 99] }, empresaId: 'emp-1' } })
    );
    expect(prisma.$transaction).not.toHaveBeenCalled();
  });

  it('rejeita cargoIds com elementos inválidos (422 Zod)', async () => {
    const req = reqBase({
      body: { ...payload, cargoIds: [7, 0] },
      usuario: { sub: 'admin-1', empresaId: 'emp-1', tipo: 'administrador' },
    });
    await expect(criarUsuario(req, {} as Response)).rejects.toThrow(ZodError);
    expect(prisma.$transaction).not.toHaveBeenCalled();
  });

  it('cria usuário + atribuição de cargo atomicamente para colaborador com cargoId singular (backwards compat)', async () => {
    (prisma.usuario.findFirst as jest.Mock).mockResolvedValue(null); // email livre
    (prisma.cargo.findMany as jest.Mock).mockResolvedValue([{ id: 7 }]); // cargo da empresa
    tx().usuario.create.mockResolvedValue({ id: 'u-novo', nomeCompleto: payload.nomeCompleto, email: payload.email, tipo: 'colaborador', criadoEm: new Date() });
    tx().funcionarioCargo.createMany.mockResolvedValue({ count: 1 });
    const res = resMock();
    const req = reqBase({
      body: { ...payload, cargoId: 7 },
      usuario: { sub: 'admin-1', empresaId: 'emp-1', tipo: 'administrador' },
    });

    await criarUsuario(req, res);

    expect(prisma.$transaction).toHaveBeenCalledTimes(1);
    expect(tx().funcionarioCargo.createMany).toHaveBeenCalledWith(
      expect.objectContaining({
        data: [expect.objectContaining({ funcionarioId: 'u-novo', cargoId: 7, empresaId: 'emp-1', atribuidoPor: 'admin-1' })],
      })
    );
    expect(res.status).toHaveBeenCalledWith(201);
    expect((res.json as jest.Mock).mock.calls[0][0].dados.id).toBe('u-novo');
  });

  it('atribui múltiplos cargos (cargoIds) atomicamente para colaborador válido', async () => {
    (prisma.usuario.findFirst as jest.Mock).mockResolvedValue(null); // email livre
    (prisma.cargo.findMany as jest.Mock).mockResolvedValue([{ id: 7 }, { id: 8 }]); // cargos da empresa
    tx().usuario.create.mockResolvedValue({ id: 'u-multi', nomeCompleto: payload.nomeCompleto, email: payload.email, tipo: 'colaborador', criadoEm: new Date() });
    tx().funcionarioCargo.createMany.mockResolvedValue({ count: 2 });
    const res = resMock();
    const req = reqBase({
      body: { ...payload, cargoIds: [7, 8] },
      usuario: { sub: 'admin-1', empresaId: 'emp-1', tipo: 'administrador' },
    });

    await criarUsuario(req, res);

    expect(prisma.cargo.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ where: { id: { in: [7, 8] }, empresaId: 'emp-1' } })
    );
    expect(prisma.$transaction).toHaveBeenCalledTimes(1);
    expect(tx().funcionarioCargo.createMany).toHaveBeenCalledWith(
      expect.objectContaining({
        data: [
          expect.objectContaining({ funcionarioId: 'u-multi', cargoId: 7, empresaId: 'emp-1', atribuidoPor: 'admin-1' }),
          expect.objectContaining({ funcionarioId: 'u-multi', cargoId: 8, empresaId: 'emp-1', atribuidoPor: 'admin-1' }),
        ],
      })
    );
    expect(res.status).toHaveBeenCalledWith(201);
    expect((res.json as jest.Mock).mock.calls[0][0].dados.id).toBe('u-multi');
  });

  it('deduplica cargoIds repetidos antes de validar e atribuir', async () => {
    (prisma.usuario.findFirst as jest.Mock).mockResolvedValue(null); // email livre
    (prisma.cargo.findMany as jest.Mock).mockResolvedValue([{ id: 7 }, { id: 8 }]);
    tx().usuario.create.mockResolvedValue({ id: 'u-dedup', nomeCompleto: payload.nomeCompleto, email: payload.email, tipo: 'colaborador', criadoEm: new Date() });
    tx().funcionarioCargo.createMany.mockResolvedValue({ count: 2 });
    const res = resMock();
    const req = reqBase({
      body: { ...payload, cargoIds: [7, 7, 8, 7] },
      usuario: { sub: 'admin-1', empresaId: 'emp-1', tipo: 'administrador' },
    });

    await criarUsuario(req, res);

    // Deduplicado ANTES da consulta: [7, 7, 8, 7] → [7, 8]
    expect(prisma.cargo.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ where: { id: { in: [7, 8] }, empresaId: 'emp-1' } })
    );
    expect(tx().funcionarioCargo.createMany).toHaveBeenCalledWith(
      expect.objectContaining({ data: expect.arrayContaining([
        expect.objectContaining({ cargoId: 7 }),
        expect.objectContaining({ cargoId: 8 }),
      ]) })
    );
    const data = (tx().funcionarioCargo.createMany as jest.Mock).mock.calls[0][0].data;
    expect(data).toHaveLength(2);
    expect(res.status).toHaveBeenCalledWith(201);
  });

  it('sem cargoId nem cargoIds, cria somente o usuário (zero cargos)', async () => {
    (prisma.usuario.findFirst as jest.Mock).mockResolvedValue(null);
    tx().usuario.create.mockResolvedValue({ id: 'u-novo2', nomeCompleto: payload.nomeCompleto, email: payload.email, tipo: 'colaborador', criadoEm: new Date() });
    const res = resMock();
    const req = reqBase({
      body: payload,
      usuario: { sub: 'admin-1', empresaId: 'emp-1', tipo: 'administrador' },
    });

    await criarUsuario(req, res);

    expect(prisma.$transaction).toHaveBeenCalledTimes(1);
    expect(tx().funcionarioCargo.createMany).not.toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(201);
  });

  it('com cargoIds vazio ([]), cria somente o usuário (zero cargos)', async () => {
    (prisma.usuario.findFirst as jest.Mock).mockResolvedValue(null);
    tx().usuario.create.mockResolvedValue({ id: 'u-vazio', nomeCompleto: payload.nomeCompleto, email: payload.email, tipo: 'colaborador', criadoEm: new Date() });
    const res = resMock();
    const req = reqBase({
      body: { ...payload, cargoIds: [] },
      usuario: { sub: 'admin-1', empresaId: 'emp-1', tipo: 'administrador' },
    });

    await criarUsuario(req, res);

    expect(prisma.cargo.findMany).not.toHaveBeenCalled();
    expect(tx().funcionarioCargo.createMany).not.toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(201);
  });

  it('falha na atribuição de cargos aborta a transação inteira (atomicidade)', async () => {
    (prisma.usuario.findFirst as jest.Mock).mockResolvedValue(null); // email livre
    (prisma.cargo.findMany as jest.Mock).mockResolvedValue([{ id: 7 }, { id: 8 }]);
    tx().usuario.create.mockResolvedValue({ id: 'u-atomic', nomeCompleto: payload.nomeCompleto, email: payload.email, tipo: 'colaborador', criadoEm: new Date() });
    tx().funcionarioCargo.createMany.mockRejectedValue(new Error('db boom'));
    const req = reqBase({
      body: { ...payload, cargoIds: [7, 8] },
      usuario: { sub: 'admin-1', empresaId: 'emp-1', tipo: 'administrador' },
    });

    await expect(criarUsuario(req, {} as Response)).rejects.toThrow('db boom');

    // O usuário foi criado DENTRO da transação, mas a falha na atribuição
    // propaga e a transação inteira é revertida (nenhuma resposta emitida).
    expect(tx().usuario.create).toHaveBeenCalledTimes(1);
    expect(tx().funcionarioCargo.createMany).toHaveBeenCalledTimes(1);
  });

  it('CPF inválido continua sendo rejeitado pela validação Zod (422)', async () => {
    const req = reqBase({
      body: { ...payload, cpf: '123' },
      usuario: { sub: 'admin-1', empresaId: 'emp-1', tipo: 'administrador' },
    });
    await expect(criarUsuario(req, {} as Response)).rejects.toThrow(ZodError);
  });
});
