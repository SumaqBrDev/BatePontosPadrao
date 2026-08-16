import { Request, Response } from 'express';
import { ZodError } from 'zod';
import { ForbiddenError, NotFoundError } from '../utils/errors';
import { exigirHabilitado } from '../middlewares/auth';
import { listarUsuarios, toggleInhabilitado } from '../controllers/admin.controller';
import { atualizarPerfil } from '../controllers/auth.controller';
import prisma from '../utils/prisma';

// WU2 / task 2.3 — Inhabilitado Read/Export-Only (spec:
// authentication-session-inhabilitado) + Profile Update. D5: exigirHabilitado
// after autenticar on all writes; toggleInhabilitado blocks self/admin targets
// and invalidates Sessao; profile PATCH is active-user-only with digits phone.
jest.mock('../utils/prisma', () => ({
  __esModule: true,
  default: {
    usuario: { findFirst: jest.fn(), findUnique: jest.fn(), findMany: jest.fn(), update: jest.fn() },
    sessao: { updateMany: jest.fn(), findFirst: jest.fn(), create: jest.fn() },
    funcionarioCargo: { findFirst: jest.fn() },
    $disconnect: jest.fn(),
  },
}));

describe('exigirHabilitado — inabilitado é somente leitura (D5)', () => {
  it('bloqueia usuário inabilitado com 403', () => {
    const req = { usuario: { inhabilitado: true } } as unknown as Request;
    expect(() => exigirHabilitado(req, {} as Response, jest.fn())).toThrow(ForbiddenError);
  });

  it('permite usuário habilitado', () => {
    const next = jest.fn();
    exigirHabilitado({ usuario: { inhabilitado: false } } as unknown as Request, {} as Response, next);
    expect(next).toHaveBeenCalledTimes(1);
  });

  it('trata ausência do campo inhabilitado (tokens antigos) como habilitado', () => {
    const next = jest.fn();
    exigirHabilitado({ usuario: {} } as unknown as Request, {} as Response, next);
    expect(next).toHaveBeenCalledTimes(1);
  });
});

describe('toggleInhabilitado — administrador, sem self/admin, invalida sessões (D5)', () => {
  beforeEach(() => jest.clearAllMocks());

  it('bloqueia alterar o próprio status (403)', async () => {
    const req = {
      params: { id: 'u-self' },
      body: { inhabilitado: true },
      usuario: { sub: 'u-self', empresaId: 'emp-1', tipo: 'administrador' },
    } as unknown as Request;
    await expect(toggleInhabilitado(req, {} as Response)).rejects.toThrow(ForbiddenError);
  });

  it('bloqueia inabilitar outro administrador (403)', async () => {
    (prisma.usuario.findFirst as jest.Mock).mockResolvedValue({ id: 'u-admin', tipo: 'administrador' });
    const req = {
      params: { id: 'u-admin' },
      body: { inhabilitado: true },
      usuario: { sub: 'u-boss', empresaId: 'emp-1', tipo: 'administrador' },
    } as unknown as Request;
    await expect(toggleInhabilitado(req, {} as Response)).rejects.toThrow(ForbiddenError);
  });

  it('bloqueia inabilitar super_admin (403)', async () => {
    (prisma.usuario.findFirst as jest.Mock).mockResolvedValue({ id: 'u-sa', tipo: 'super_admin' });
    const req = {
      params: { id: 'u-sa' },
      body: { inhabilitado: true },
      usuario: { sub: 'u-boss', empresaId: 'emp-1', tipo: 'administrador' },
    } as unknown as Request;
    await expect(toggleInhabilitado(req, {} as Response)).rejects.toThrow(ForbiddenError);
  });

  it('retorna 404 para usuário inexistente ou fora da empresa', async () => {
    (prisma.usuario.findFirst as jest.Mock).mockResolvedValue(null);
    const req = {
      params: { id: 'u-outra' },
      body: { inhabilitado: true },
      usuario: { sub: 'u-boss', empresaId: 'emp-1', tipo: 'administrador' },
    } as unknown as Request;
    await expect(toggleInhabilitado(req, {} as Response)).rejects.toThrow(NotFoundError);
  });

  it('persiste o toggle e invalida as sessões do usuário alvo', async () => {
    (prisma.usuario.findFirst as jest.Mock).mockResolvedValue({ id: 'u-alvo', tipo: 'colaborador' });
    (prisma.usuario.update as jest.Mock).mockResolvedValue({ id: 'u-alvo', inhabilitado: true });
    const res = { json: jest.fn() } as unknown as Response;
    const req = {
      params: { id: 'u-alvo' },
      body: { inhabilitado: true },
      usuario: { sub: 'u-boss', empresaId: 'emp-1', tipo: 'administrador' },
    } as unknown as Request;

    await toggleInhabilitado(req, res);

    expect(prisma.usuario.update).toHaveBeenCalledWith(
      expect.objectContaining({ where: { id: 'u-alvo' }, data: { inhabilitado: true } })
    );
    expect(prisma.sessao.updateMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({ usuarioId: 'u-alvo', isActive: true }),
        data: { isActive: false },
      })
    );
    expect((res.json as jest.Mock).mock.calls[0][0]).toEqual({
      sucesso: true,
      dados: { id: 'u-alvo', inhabilitado: true },
    });
  });
});

describe('listarUsuarios — expõe o estado de inabilitação para a gestão (D5)', () => {
  beforeEach(() => jest.clearAllMocks());

  it('inclui inhabilitado no select da listagem administrativa', async () => {
    (prisma.usuario.findMany as jest.Mock).mockResolvedValue([]);
    const res = { json: jest.fn() } as unknown as Response;
    const req = { usuario: { empresaId: 'emp-1', tipo: 'administrador' } } as unknown as Request;

    await listarUsuarios(req, res);

    expect(prisma.usuario.findMany).toHaveBeenCalledWith(expect.objectContaining({
      select: expect.objectContaining({ inhabilitado: true }),
    }));
  });
});

describe('atualizarPerfil — edição somente do próprio perfil, telefone dígitos (spec)', () => {
  beforeEach(() => jest.clearAllMocks());

  it('persiste telefone válido do usuário autenticado e retorna o perfil', async () => {
    (prisma.usuario.update as jest.Mock).mockResolvedValue({
      id: 'u-1', nomeCompleto: 'Teste', email: 't@t.com', telefone: '47999999999',
    });
    const res = { json: jest.fn() } as unknown as Response;
    const req = { body: { telefone: '47999999999' }, usuario: { sub: 'u-1' } } as unknown as Request;

    await atualizarPerfil(req, res);

    expect(prisma.usuario.update).toHaveBeenCalledWith(
      expect.objectContaining({ where: { id: 'u-1' }, data: { telefone: '47999999999' } })
    );
    expect((res.json as jest.Mock).mock.calls[0][0]).toEqual({
      sucesso: true,
      dados: { id: 'u-1', nomeCompleto: 'Teste', email: 't@t.com', telefone: '47999999999' },
    });
  });

  it('rejeita telefone com letras (apenas dígitos)', async () => {
    const req = { body: { telefone: '47abc99999' }, usuario: { sub: 'u-1' } } as unknown as Request;
    // Contrato do projeto: schemas zod disparam ZodError → errorHandler → 422 VALIDATION_ERROR
    await expect(atualizarPerfil(req, {} as Response)).rejects.toThrow(ZodError);
  });

  it('rejeita telefone com tamanho inválido', async () => {
    const req = { body: { telefone: '123' }, usuario: { sub: 'u-1' } } as unknown as Request;
    await expect(atualizarPerfil(req, {} as Response)).rejects.toThrow(ZodError);
  });

  it('rejeita tentativa de alterar perfil de outro usuário (403)', async () => {
    const req = {
      body: { telefone: '47999999999', userId: 'u-outro' },
      usuario: { sub: 'u-1' },
    } as unknown as Request;
    await expect(atualizarPerfil(req, {} as Response)).rejects.toThrow(ForbiddenError);
  });
});
