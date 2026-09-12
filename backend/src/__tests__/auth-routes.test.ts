import request from 'supertest';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import app from '../server';
import prisma from '../utils/prisma';

// WU2 runtime harness — Login/refresh API flow (tasks.md WU2).
// Exercises the real Express app: login claims (professor/inhabilitado),
// absolute session, profile PATCH guards, and read-open/write-closed for
// inhabilitado users.
jest.mock('../utils/prisma', () => ({
  __esModule: true,
  default: {
    usuario: { findFirst: jest.fn(), findUnique: jest.fn(), update: jest.fn() },
    empresa: { findUnique: jest.fn(), update: jest.fn() },
    // PER-18 gate (middlewares/consentimento) consulta estes modelos; [] = sem pendências.
    documentoLegal: { findMany: jest.fn().mockResolvedValue([]) },
    consentimento: { findMany: jest.fn().mockResolvedValue([]) },
    assinatura: { findUnique: jest.fn() },
    sessao: { create: jest.fn(), findFirst: jest.fn(), updateMany: jest.fn() },
    funcionarioCargo: { findFirst: jest.fn() },
    registroPonto: { findUnique: jest.fn(), create: jest.fn(), update: jest.fn(), findMany: jest.fn() },
    configuracaoEmpresa: { findUnique: jest.fn() },
    historicoEdicao: { create: jest.fn() },
    $disconnect: jest.fn(),
  },
}));

const ACCESS_SECRET = 'integration-access-secret';
const REFRESH_SECRET = 'integration-refresh-secret';

function token(payload: Record<string, unknown>): string {
  return jwt.sign(payload, ACCESS_SECRET, { expiresIn: '10m' });
}

const colaboradorBase = {
  id: 'u-1',
  nomeCompleto: 'Colaborador Teste',
  email: 'colab@teste.com',
  tipo: 'colaborador',
  senhaHash: bcrypt.hashSync('123456', 4),
  ativo: true,
  trocarSenha: false,
  inhabilitado: false,
  telefone: null,
  cpf: '11111111111',
  deletedAt: null,
  empresaId: 'emp-1',
  empresa: { id: 'emp-1', slug: 'emp-1' },
};

describe('WU2 auth API flow', () => {
  beforeAll(() => {
    process.env.JWT_ACCESS_SECRET = ACCESS_SECRET;
    process.env.JWT_REFRESH_SECRET = REFRESH_SECRET;
  });

  beforeEach(() => {
    jest.clearAllMocks();
    (prisma.assinatura.findUnique as jest.Mock).mockResolvedValue({
      status: 'active',
      trialEndsAt: null,
      currentPeriodEnd: null,
      cancelAtPeriodEnd: false,
      stripeCustomerId: 'cus_auth',
      stripeSubscriptionId: 'sub_auth',
    });
    (prisma.empresa.findUnique as jest.Mock).mockResolvedValue({
      ativo: true,
      billingMode: 'stripe',
      gracePeriodEndsAt: null,
    });
  });

  it('login retorna accessToken com loginAt e claims professor/inhabilitado', async () => {
    (prisma.usuario.findFirst as jest.Mock).mockResolvedValue(colaboradorBase);
    (prisma.funcionarioCargo.findFirst as jest.Mock).mockResolvedValue(null);
    (prisma.sessao.create as jest.Mock).mockResolvedValue({ id: 's-1' });

    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'colab@teste.com', senha: '123456' });

    expect(res.status).toBe(200);
    expect(res.body.sucesso).toBe(true);
    expect(res.body.dados.accessToken).toBeTruthy();
    expect(res.body.dados.usuario).toMatchObject({
      id: 'u-1',
      professor: false,
      inhabilitado: false,
    });
    const payload = jwt.verify(res.body.dados.accessToken, ACCESS_SECRET) as any;
    expect(typeof payload.loginAt).toBe('number');
  });

  it('login de usuário com cargo professor deriva tipo professor no JWT', async () => {
    (prisma.usuario.findFirst as jest.Mock).mockResolvedValue(colaboradorBase);
    (prisma.funcionarioCargo.findFirst as jest.Mock).mockResolvedValue({ id: 1 });
    (prisma.sessao.create as jest.Mock).mockResolvedValue({ id: 's-2' });

    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'colab@teste.com', senha: '123456' });

    expect(res.status).toBe(200);
    expect(res.body.dados.usuario.professor).toBe(true);
    const payload = jwt.verify(res.body.dados.accessToken, ACCESS_SECRET) as any;
    expect(payload.tipo).toBe('professor');
  });

  it('login de administrador permanece administrador mesmo com cargo professor', async () => {
    const administrador = { ...colaboradorBase, tipo: 'administrador', email: 'admin@teste.com', trocarSenha: true };
    (prisma.usuario.findFirst as jest.Mock).mockResolvedValue(administrador);
    (prisma.funcionarioCargo.findFirst as jest.Mock).mockResolvedValue({ id: 1 });
    (prisma.sessao.create as jest.Mock).mockResolvedValue({ id: 's-admin' });

    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'admin@teste.com', senha: '123456' });

    expect(res.status).toBe(200);
    expect(res.body.dados.usuario.tipo).toBe('administrador');
    expect(res.body.dados.usuario.professor).toBe(false);
    expect(res.body.dados.usuario.trocarSenha).toBe(false);
    const payload = jwt.verify(res.body.dados.accessToken, ACCESS_SECRET) as any;
    expect(payload.tipo).toBe('administrador');
  });

  it('login retorna alerta quando empresa está em prazo de regularização', async () => {
    const administrador = { ...colaboradorBase, tipo: 'administrador', email: 'admin@teste.com' };
    const gracePeriodEndsAt = new Date(Date.now() + 3 * 24 * 60 * 60 * 1000);
    (prisma.usuario.findFirst as jest.Mock).mockResolvedValue(administrador);
    (prisma.empresa.findUnique as jest.Mock).mockResolvedValue({
      ativo: true,
      billingMode: 'stripe',
      gracePeriodEndsAt,
    });
    (prisma.funcionarioCargo.findFirst as jest.Mock).mockResolvedValue(null);
    (prisma.sessao.create as jest.Mock).mockResolvedValue({ id: 's-grace' });

    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'admin@teste.com', senha: '123456' });

    expect(res.status).toBe(200);
    expect(res.body.dados.usuario.alerta).toMatchObject({
      tipo: 'grace_period_admin',
      gracePeriodEndsAt: gracePeriodEndsAt.toISOString(),
    });
    expect(res.body.dados.usuario.alerta.diasRestantes).toBeGreaterThan(0);
  });

  it('login inabilita empresa quando prazo de regularização venceu', async () => {
    const administrador = { ...colaboradorBase, tipo: 'administrador', email: 'admin@teste.com' };
    const gracePeriodEndsAt = new Date(Date.now() - 1000);
    (prisma.usuario.findFirst as jest.Mock).mockResolvedValue(administrador);
    (prisma.empresa.findUnique as jest.Mock).mockResolvedValue({
      ativo: true,
      billingMode: 'stripe',
      gracePeriodEndsAt,
    });

    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'admin@teste.com', senha: '123456' });

    expect(res.status).toBe(403);
    expect(prisma.empresa.update).toHaveBeenCalledWith({
      where: { id: 'emp-1' },
      data: { ativo: false },
    });
    expect(prisma.sessao.create).not.toHaveBeenCalled();
  });

  it('PATCH /auth/profile persiste telefone do próprio usuário', async () => {
    (prisma.usuario.update as jest.Mock).mockResolvedValue({
      id: 'u-1', nomeCompleto: 'Colaborador Teste', email: 'colab@teste.com', telefone: '47999999999',
    });
    const t = token({
      sub: 'u-1', tipo: 'colaborador', nome: 'Colaborador Teste',
      empresaId: 'emp-1', inhabilitado: false, loginAt: Date.now(),
    });

    const res = await request(app)
      .patch('/api/auth/profile')
      .set('Authorization', `Bearer ${t}`)
      .send({ telefone: '47999999999' });

    expect(res.status).toBe(200);
    expect(res.body.sucesso).toBe(true);
    expect(res.body.dados.telefone).toBe('47999999999');
    expect(prisma.usuario.update).toHaveBeenCalledWith(
      expect.objectContaining({ where: { id: 'u-1' } })
    );
  });

  it('PATCH /auth/profile com token inabilitado → 403, sem tocar o banco', async () => {
    const t = token({
      sub: 'u-1', tipo: 'colaborador', nome: 'X',
      empresaId: 'emp-1', inhabilitado: true, loginAt: Date.now(),
    });

    const res = await request(app)
      .patch('/api/auth/profile')
      .set('Authorization', `Bearer ${t}`)
      .send({ telefone: '47999999999' });

    expect(res.status).toBe(403);
    expect(res.body.codigo).toBe('FORBIDDEN');
    expect(prisma.usuario.update).not.toHaveBeenCalled();
  });

  it('PATCH /auth/profile com telefone inválido → 422 (validação)', async () => {
    const t = token({
      sub: 'u-1', tipo: 'colaborador', nome: 'X',
      empresaId: 'emp-1', inhabilitado: false, loginAt: Date.now(),
    });

    const res = await request(app)
      .patch('/api/auth/profile')
      .set('Authorization', `Bearer ${t}`)
      .send({ telefone: '47abc99999' });

    expect(res.status).toBe(422);
    expect(res.body.codigo).toBe('VALIDATION_ERROR');
    expect(prisma.usuario.update).not.toHaveBeenCalled();
  });

  it('PATCH /auth/password com token inabilitado → 403', async () => {
    const t = token({
      sub: 'u-1', tipo: 'colaborador', nome: 'X',
      empresaId: 'emp-1', inhabilitado: true, loginAt: Date.now(),
    });

    const res = await request(app)
      .patch('/api/auth/password')
      .set('Authorization', `Bearer ${t}`)
      .send({ senhaAtual: '12345678', novaSenha: 'NovaSenha1' });

    expect(res.status).toBe(403);
    expect(res.body.codigo).toBe('FORBIDDEN');
  });

  it('POST /api/ponto/marcar com token inabilitado → 403 (escrita negada)', async () => {
    const t = token({
      sub: 'u-1', tipo: 'colaborador', nome: 'X',
      empresaId: 'emp-1', inhabilitado: true, loginAt: Date.now(),
    });

    const res = await request(app)
      .post('/api/ponto/marcar')
      .set('Authorization', `Bearer ${t}`)
      .send({});

    expect(res.status).toBe(403);
    expect(prisma.registroPonto.create).not.toHaveBeenCalled();
  });

  it('GET /api/ponto/hoje com token inabilitado → 200 (leitura permitida)', async () => {
    (prisma.registroPonto.findUnique as jest.Mock).mockResolvedValue(null);
    const t = token({
      sub: 'u-1', tipo: 'colaborador', nome: 'X',
      empresaId: 'emp-1', inhabilitado: true, loginAt: Date.now(),
    });

    const res = await request(app)
      .get('/api/ponto/hoje')
      .set('Authorization', `Bearer ${t}`);

    expect(res.status).toBe(200);
    expect(res.body.sucesso).toBe(true);
  });

  it('POST /api/auth/refresh com sessão expirada (criadoEm ≥ 10min) → 401 e invalida sessão', async () => {
    const rt = jwt.sign({ sub: 'u-1' }, REFRESH_SECRET, { expiresIn: '7d' });
    (prisma.sessao.findFirst as jest.Mock).mockResolvedValue({
      id: 's-1',
      token: rt,
      usuarioId: 'u-1',
      isActive: true,
      criadoEm: new Date(Date.now() - 600_000),
      expiraEm: new Date(Date.now() + 3_600_000),
    });

    const res = await request(app).post('/api/auth/refresh').send({ refreshToken: rt });

    expect(res.status).toBe(401);
    expect(prisma.sessao.updateMany).toHaveBeenCalledWith(
      expect.objectContaining({ data: { isActive: false } })
    );
  });
});
