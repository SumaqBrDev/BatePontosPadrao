import jwt from 'jsonwebtoken';
import { Request, Response } from 'express';
import { UnauthorizedError } from '../utils/errors';
import { autenticar } from '../middlewares/auth';
import { refreshToken } from '../controllers/auth.controller';
import prisma from '../utils/prisma';

// WU2 / task 2.1 — Ten-Minute Session (spec: authentication-session-inhabilitado).
// D1: access JWT carries `loginAt`; autenticar 401s when now-loginAt >= 600000
// (missing loginAt treated as expired); refresh 401s when now - sessao.criadoEm
// >= 600000 and invalidates the Sessao.
jest.mock('../utils/prisma', () => ({
  __esModule: true,
  default: {
    usuario: { findUnique: jest.fn(), findFirst: jest.fn() },
    sessao: { findFirst: jest.fn(), update: jest.fn(), updateMany: jest.fn(), create: jest.fn() },
    funcionarioCargo: { findFirst: jest.fn() },
    $disconnect: jest.fn(),
  },
}));

const SEGUNDO = 1000;
const MINUTO = 60 * SEGUNDO;
const AGORA = 1_700_000_000_000; // referência fixa para Date.now

function assinarAccessToken(payload: Record<string, unknown>): string {
  return jwt.sign(payload, process.env.JWT_ACCESS_SECRET as string, { expiresIn: '10m' });
}

function montarReq(token?: string): Request {
  return {
    headers: token ? { authorization: `Bearer ${token}` } : {},
    body: {},
  } as unknown as Request;
}

const basePayload = {
  sub: 'u-1',
  tipo: 'colaborador',
  nome: 'Teste',
  empresaId: 'emp-1',
  inhabilitado: false,
};

describe('autenticar — sessão absoluta de 10 minutos (D1)', () => {
  let nowSpy: jest.SpyInstance;

  beforeAll(() => {
    process.env.JWT_ACCESS_SECRET = process.env.JWT_ACCESS_SECRET || 'test-access-secret';
    process.env.JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || 'test-refresh-secret';
  });

  beforeEach(() => {
    nowSpy = jest.spyOn(Date, 'now').mockReturnValue(AGORA);
    jest.clearAllMocks();
  });

  afterEach(() => nowSpy.mockRestore());

  it('aceita token emitido há menos de 10 minutos', () => {
    const token = assinarAccessToken({ ...basePayload, loginAt: AGORA - 9 * MINUTO });
    const req = montarReq(token);
    const next = jest.fn();
    autenticar(req, {} as Response, next);
    expect(next).toHaveBeenCalledTimes(1);
    expect((req as any).usuario.sub).toBe('u-1');
  });

  it('aceita token no limite de 9:59 (599999 ms)', () => {
    const token = assinarAccessToken({ ...basePayload, loginAt: AGORA - 599_999 });
    const next = jest.fn();
    autenticar(montarReq(token), {} as Response, next);
    expect(next).toHaveBeenCalledTimes(1);
  });

  it('rejeita token com exatamente 10 minutos (600000 ms) — fronteira', () => {
    const token = assinarAccessToken({ ...basePayload, loginAt: AGORA - 600_000 });
    expect(() => autenticar(montarReq(token), {} as Response, jest.fn())).toThrow(UnauthorizedError);
  });

  it('rejeita token mais velho que 10 minutos', () => {
    const token = assinarAccessToken({ ...basePayload, loginAt: AGORA - 11 * MINUTO });
    expect(() => autenticar(montarReq(token), {} as Response, jest.fn())).toThrow(UnauthorizedError);
  });

  it('rejeita token antigo sem loginAt (comportamento legado especificado)', () => {
    const token = assinarAccessToken(basePayload); // sem loginAt
    expect(() => autenticar(montarReq(token), {} as Response, jest.fn())).toThrow(UnauthorizedError);
  });

  it('rejeita requisição sem header Bearer', () => {
    expect(() => autenticar(montarReq(), {} as Response, jest.fn())).toThrow(UnauthorizedError);
  });

  it('normaliza inhabilitado ausente (tokens antigos) para false', () => {
    const token = assinarAccessToken({ ...basePayload, loginAt: AGORA - 1000 }); // sem inhabilitado
    const req = montarReq(token);
    autenticar(req, {} as Response, jest.fn());
    expect((req as any).usuario.inhabilitado).toBe(false);
  });
});

describe('refreshToken — expiração absoluta via Sessao.criadoEm (D1)', () => {
  let nowSpy: jest.SpyInstance;

  beforeAll(() => {
    process.env.JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || 'test-refresh-secret';
  });

  beforeEach(() => {
    nowSpy = jest.spyOn(Date, 'now').mockReturnValue(AGORA);
    jest.clearAllMocks();
  });

  afterEach(() => nowSpy.mockRestore());

  function refreshTokenValido(): string {
    return jwt.sign({ sub: 'u-1' }, process.env.JWT_REFRESH_SECRET as string, { expiresIn: '7d' });
  }

  function montarSessao(criadoHaMs: number) {
    return {
      id: 's-1',
      token: refreshTokenValido(),
      usuarioId: 'u-1',
      isActive: true,
      criadoEm: new Date(AGORA - criadoHaMs),
      expiraEm: new Date(AGORA + 7 * 24 * 3600 * 1000),
    };
  }

  const usuarioMock = {
    id: 'u-1', nomeCompleto: 'Teste', email: 't@t.com', tipo: 'colaborador',
    ativo: true, trocarSenha: false, inhabilitado: false, telefone: null,
    empresaId: 'emp-1', empresa: { id: 'emp-1', slug: 'emp-1' },
    senhaHash: 'x', cpf: '11111111111', deletedAt: null,
  };

  it('emite novo access token carregando loginAt = Sessao.criadoEm', async () => {
    (prisma.sessao.findFirst as jest.Mock).mockResolvedValue(montarSessao(60_000));
    (prisma.sessao.update as jest.Mock).mockResolvedValue({ id: 's-1' });
    (prisma.usuario.findUnique as jest.Mock).mockResolvedValue(usuarioMock);
    (prisma.funcionarioCargo.findFirst as jest.Mock).mockResolvedValue(null);

    const res = { json: jest.fn() } as unknown as Response;
    await refreshToken({ body: { refreshToken: refreshTokenValido() } } as Request, res);

    const dados = (res.json as jest.Mock).mock.calls[0][0].dados;
    expect(dados.accessToken).toBeTruthy();
    expect(dados.refreshToken).toBeTruthy();
    const decodificado = jwt.verify(dados.accessToken, process.env.JWT_ACCESS_SECRET as string) as any;
    expect(decodificado.loginAt).toBe(AGORA - 60_000);
  });

  it('rejeita refresh com sessão de 10 minutos ou mais e invalida a sessão', async () => {
    (prisma.sessao.findFirst as jest.Mock).mockResolvedValue(montarSessao(600_000));

    const res = { json: jest.fn() } as unknown as Response;
    await expect(
      refreshToken({ body: { refreshToken: refreshTokenValido() } } as Request, res)
    ).rejects.toThrow(UnauthorizedError);
    expect(prisma.sessao.updateMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({ token: refreshTokenValido() }),
        data: { isActive: false },
      })
    );
  });

  it('aceita refresh com sessão de 9:59 (599999 ms)', async () => {
    (prisma.sessao.findFirst as jest.Mock).mockResolvedValue(montarSessao(599_999));
    (prisma.sessao.update as jest.Mock).mockResolvedValue({ id: 's-1' });
    (prisma.usuario.findUnique as jest.Mock).mockResolvedValue(usuarioMock);
    (prisma.funcionarioCargo.findFirst as jest.Mock).mockResolvedValue(null);

    const res = { json: jest.fn() } as unknown as Response;
    await refreshToken({ body: { refreshToken: refreshTokenValido() } } as Request, res);
    expect(res.json).toHaveBeenCalledTimes(1);
    expect(prisma.sessao.updateMany).not.toHaveBeenCalled();
  });

  it('rejeita refresh sem token no corpo', async () => {
    const res = { json: jest.fn() } as unknown as Response;
    await expect(refreshToken({ body: {} } as Request, res)).rejects.toThrow(UnauthorizedError);
  });
});
