import { Request, Response } from 'express';
import { ForbiddenError } from '../utils/errors';
import { temCargoProfessor } from '../utils/professor';
import { exigirProfessor } from '../middlewares/auth';
import prisma from '../utils/prisma';

// WU2 / task 2.2 — JWT-Only Professor Derivation (spec:
// authentication-session-inhabilitado). D4: temCargoProfessor(userId, empresaId)
// checks an ACTIVE FuncionarioCargo on a Cargo named like 'professor' scoped to
// the same empresa; 'professor' lives only in the JWT; client-supplied role
// claims are never trusted.
jest.mock('../utils/prisma', () => ({
  __esModule: true,
  default: {
    funcionarioCargo: { findFirst: jest.fn() },
    $disconnect: jest.fn(),
  },
}));

describe('temCargoProfessor — derivação empresa-scoped (D4)', () => {
  beforeEach(() => jest.clearAllMocks());

  it('retorna true para cargo ativo de professor na mesma empresa', async () => {
    (prisma.funcionarioCargo.findFirst as jest.Mock).mockResolvedValue({ id: 1, ativo: true });
    await expect(temCargoProfessor('u-1', 'emp-1')).resolves.toBe(true);
    expect(prisma.funcionarioCargo.findFirst).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({
          funcionarioId: 'u-1',
          empresaId: 'emp-1',
          ativo: true,
          dataRemocao: null,
          cargo: expect.objectContaining({ nome: expect.any(Object) }),
        }),
      })
    );
  });

  it('retorna false quando não há cargo de professor', async () => {
    (prisma.funcionarioCargo.findFirst as jest.Mock).mockResolvedValue(null);
    await expect(temCargoProfessor('u-1', 'emp-1')).resolves.toBe(false);
  });

  it('retorna false para cargo inativo (ativo: true filtra)', async () => {
    (prisma.funcionarioCargo.findFirst as jest.Mock).mockResolvedValue(null);
    await expect(temCargoProfessor('u-1', 'emp-1')).resolves.toBe(false);
    expect(prisma.funcionarioCargo.findFirst).toHaveBeenCalledWith(
      expect.objectContaining({ where: expect.objectContaining({ ativo: true }) })
    );
  });

  it('escopa a consulta pela empresa do usuário — não vê cargo de outra empresa', async () => {
    (prisma.funcionarioCargo.findFirst as jest.Mock).mockResolvedValue({ id: 2 });
    // cargo em empresa diversa: consulta com empresaId diferente retorna null
    (prisma.funcionarioCargo.findFirst as jest.Mock).mockResolvedValueOnce(null);
    await expect(temCargoProfessor('u-1', 'emp-2')).resolves.toBe(false);
    expect(prisma.funcionarioCargo.findFirst).toHaveBeenCalledWith(
      expect.objectContaining({ where: expect.objectContaining({ empresaId: 'emp-2' }) })
    );
  });

  it('retorna false para cargo removido (dataRemocao preenchida filtra)', async () => {
    (prisma.funcionarioCargo.findFirst as jest.Mock).mockResolvedValue(null);
    await expect(temCargoProfessor('u-1', 'emp-1')).resolves.toBe(false);
    expect(prisma.funcionarioCargo.findFirst).toHaveBeenCalledWith(
      expect.objectContaining({ where: expect.objectContaining({ dataRemocao: null }) })
    );
  });

  it('retorna false para super_admin sem empresa, sem consultar o banco', async () => {
    await expect(temCargoProfessor('sa-1', null)).resolves.toBe(false);
    expect(prisma.funcionarioCargo.findFirst).not.toHaveBeenCalled();
  });
});

describe('exigirProfessor — papel apenas no JWT, claims do cliente ignoradas (D4)', () => {
  function montarReq(payload: any, extras: any = {}): Request {
    return { usuario: payload, body: {}, headers: {}, ...extras } as unknown as Request;
  }

  it('permite payload com tipo professor', () => {
    const next = jest.fn();
    exigirProfessor(montarReq({ tipo: 'professor' }), {} as Response, next);
    expect(next).toHaveBeenCalledTimes(1);
  });

  it('bloqueia colaborador com 403', () => {
    expect(() =>
      exigirProfessor(montarReq({ tipo: 'colaborador' }), {} as Response, jest.fn())
    ).toThrow(ForbiddenError);
  });

  it('ignora flag professor forjada no corpo da requisição (403)', () => {
    const req = montarReq({ tipo: 'colaborador' }, { body: { professor: true } });
    expect(() => exigirProfessor(req, {} as Response, jest.fn())).toThrow(ForbiddenError);
  });

  it('ignora header professor forjado (403)', () => {
    const req = montarReq({ tipo: 'colaborador' }, { headers: { 'x-professor': 'true' } });
    expect(() => exigirProfessor(req, {} as Response, jest.fn())).toThrow(ForbiddenError);
  });

  it('bloqueia requisição sem usuário autenticado', () => {
    expect(() => exigirProfessor({} as Request, {} as Response, jest.fn())).toThrow(ForbiddenError);
  });
});
