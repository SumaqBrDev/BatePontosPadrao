import request from 'supertest';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import app from '../server';
import prisma from '../utils/prisma';
import { refreshToken as refreshTokenController } from '../controllers/auth.controller';
import { UnauthorizedError } from '../utils/errors';

jest.mock('../utils/prisma', () => ({
  __esModule: true,
  default: {
    usuario: { findFirst: jest.fn(), findUnique: jest.fn(), update: jest.fn() },
    documentoLegal: { findMany: jest.fn().mockResolvedValue([]) },
    consentimento: { findMany: jest.fn().mockResolvedValue([]) },
    sessao: { create: jest.fn(), findFirst: jest.fn(), update: jest.fn(), updateMany: jest.fn() },
    funcionarioCargo: { findFirst: jest.fn() },
    registroPonto: { findUnique: jest.fn(), create: jest.fn(), update: jest.fn(), findMany: jest.fn() },
    configuracaoEmpresa: { findUnique: jest.fn() },
    historicoEdicao: { create: jest.fn() },
    $disconnect: jest.fn(),
  },
}));

const ACCESS_SECRET = 'wu1-access-secret';
const REFRESH_SECRET = 'wu1-refresh-secret';
const NOW = 1_700_000_000_000;
const SESSION_EXPIRY = new Date(NOW + 7 * 24 * 60 * 60 * 1000);

function signAccessToken(payload: Record<string, unknown>): string {
  return jwt.sign(payload, ACCESS_SECRET, { expiresIn: '10m' });
}

function signRefreshToken(sub = 'u-1'): string {
  return jwt.sign({ sub }, REFRESH_SECRET, { expiresIn: '7d' });
}

const sameTenantAdmin = {
  id: 'admin-1',
  nomeCompleto: 'Admin Tenant',
  email: 'admin@tenant.test',
  tipo: 'administrador',
  senhaHash: bcrypt.hashSync('12345678', 4),
  ativo: true,
  trocarSenha: false,
  inhabilitado: false,
  telefone: null,
  cpf: '11111111111',
  deletedAt: null,
  empresaId: 'emp-1',
  empresa: { id: 'emp-1', slug: 'emp-1' },
};

const sameTenantCollaborator = {
  ...sameTenantAdmin,
  id: 'colab-1',
  tipo: 'colaborador',
  email: 'colab@tenant.test',
};

const otherTenantCollaborator = {
  ...sameTenantCollaborator,
  id: 'colab-2',
  empresaId: 'emp-2',
  empresa: { id: 'emp-2', slug: 'emp-2' },
};

describe('WU-1 strict TDD — auth remediation', () => {
  let nowSpy: jest.SpyInstance;

  beforeAll(() => {
    process.env.NODE_ENV = 'test';
    process.env.JWT_ACCESS_SECRET = ACCESS_SECRET;
    process.env.JWT_REFRESH_SECRET = REFRESH_SECRET;
    process.env.JWT_ACCESS_EXPIRY = '10m';
    process.env.JWT_REFRESH_EXPIRY = '7d';
  });

  beforeEach(() => {
    nowSpy = jest.spyOn(Date, 'now').mockReturnValue(NOW);
    jest.clearAllMocks();
  });

  afterEach(() => {
    nowSpy.mockRestore();
  });

  describe('refresh rotation', () => {
    it('returns replacement access and refresh tokens and rotates storage atomically', async () => {
      const submittedRefreshToken = signRefreshToken('u-1');
      const session = {
        id: 'sess-1',
        token: submittedRefreshToken,
        usuarioId: 'u-1',
        isActive: true,
        criadoEm: new Date(NOW - 60_000),
        expiraEm: SESSION_EXPIRY,
      };

      (prisma.sessao.findFirst as jest.Mock).mockResolvedValue(session);
      (prisma.sessao.update as jest.Mock).mockResolvedValue({ ...session, token: 'rotated' });
      (prisma.usuario.findUnique as jest.Mock).mockResolvedValue(sameTenantCollaborator);
      (prisma.funcionarioCargo.findFirst as jest.Mock).mockResolvedValue(null);

      const res = { json: jest.fn() } as any;

      await refreshTokenController(
        {
          body: { refreshToken: submittedRefreshToken },
          ip: '203.0.113.10',
          headers: { 'user-agent': 'jest' },
        } as any,
        res,
      );

      const payload = res.json.mock.calls[0][0];
      expect(payload.sucesso).toBe(true);
      expect(payload.dados.accessToken).toEqual(expect.any(String));
      expect(payload.dados.refreshToken).toEqual(expect.any(String));
      expect(payload.dados.refreshToken).not.toBe(submittedRefreshToken);
      expect(prisma.sessao.update).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { token: submittedRefreshToken },
          data: expect.objectContaining({
            token: payload.dados.refreshToken,
            ipAddress: '203.0.113.10',
            userAgent: 'jest',
          }),
        }),
      );

      const decodedAccess = jwt.verify(payload.dados.accessToken, ACCESS_SECRET) as jwt.JwtPayload;
      expect(decodedAccess.loginAt).toBe(session.criadoEm.getTime());
    });

    it('rejects a stale refresh token when the conditional rotation loses before responding', async () => {
      const submittedRefreshToken = signRefreshToken('u-1');
      (prisma.sessao.findFirst as jest.Mock).mockResolvedValue({
        id: 'sess-1',
        token: submittedRefreshToken,
        usuarioId: 'u-1',
        isActive: true,
        criadoEm: new Date(NOW - 60_000),
        expiraEm: SESSION_EXPIRY,
      });
      const staleWriteError = new Error('missing row') as Error & { code?: string };
      staleWriteError.code = 'P2025';
      (prisma.sessao.update as jest.Mock).mockRejectedValue(staleWriteError);
      (prisma.usuario.findUnique as jest.Mock).mockResolvedValue(sameTenantCollaborator);
      (prisma.funcionarioCargo.findFirst as jest.Mock).mockResolvedValue(null);

      const res = { json: jest.fn() } as any;

      await expect(
        refreshTokenController(
          {
            body: { refreshToken: submittedRefreshToken },
            ip: '203.0.113.11',
            headers: { 'user-agent': 'jest' },
          } as any,
          res,
        ),
      ).rejects.toThrow(UnauthorizedError);

      expect(res.json).not.toHaveBeenCalled();
    });
  });

  describe('reset-password authorization and rate limit', () => {
    it('returns 404 when an admin targets a user from another tenant', async () => {
      (prisma.usuario.findUnique as jest.Mock).mockResolvedValue(otherTenantCollaborator);

      const adminToken = signAccessToken({
        sub: 'admin-1',
        tipo: 'administrador',
        nome: 'Admin Tenant',
        empresaId: 'emp-1',
        inhabilitado: false,
        loginAt: NOW,
      });

      const response = await request(app)
        .post('/api/auth/admin/reset-password/colab-2')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ novaSenha: 'NovaSenha1' });

      expect(response.status).toBe(404);
      expect(response.body.codigo).toBe('NOT_FOUND');
      expect(prisma.usuario.update).not.toHaveBeenCalled();
    });

    it('returns 403 when a tenant admin tries to reset another admin password', async () => {
      (prisma.usuario.findUnique as jest.Mock).mockResolvedValue(sameTenantAdmin);

      const adminToken = signAccessToken({
        sub: 'admin-1',
        tipo: 'administrador',
        nome: 'Admin Tenant',
        empresaId: 'emp-1',
        inhabilitado: false,
        loginAt: NOW,
      });

      const response = await request(app)
        .post('/api/auth/admin/reset-password/admin-2')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ novaSenha: 'NovaSenha1' });

      expect(response.status).toBe(403);
      expect(response.body.codigo).toBe('FORBIDDEN');
      expect(prisma.usuario.update).not.toHaveBeenCalled();
    });

    it('returns 429 after repeated reset-password attempts from the same IP', async () => {
      (prisma.usuario.findUnique as jest.Mock).mockResolvedValue(sameTenantCollaborator);
      (prisma.usuario.update as jest.Mock).mockResolvedValue({ id: 'colab-1' });

      const adminToken = signAccessToken({
        sub: 'admin-1',
        tipo: 'administrador',
        nome: 'Admin Tenant',
        empresaId: 'emp-1',
        inhabilitado: false,
        loginAt: NOW,
      });

      const attempt = () =>
        request(app)
          .post('/api/auth/admin/reset-password/colab-1')
          .set('Authorization', `Bearer ${adminToken}`)
          .set('X-Forwarded-For', '198.51.100.10')
          .send({ novaSenha: 'NovaSenha1' });

      for (let index = 0; index < 5; index += 1) {
        const response = await attempt();
        expect(response.status).toBe(200);
      }

      const limitedResponse = await attempt();
      expect(limitedResponse.status).toBe(429);
      expect(limitedResponse.body.codigo).toBe('RATE_LIMIT');
    });
  });

  describe('refresh reuse runtime harness', () => {
    it('rejects reuse of the previously exchanged refresh token', async () => {
      const originalRefreshToken = signRefreshToken('u-1');
      let activeToken = originalRefreshToken;
      const session = {
        id: 'sess-rt-1',
        usuarioId: 'u-1',
        isActive: true,
        criadoEm: new Date(NOW - 60_000),
        expiraEm: SESSION_EXPIRY,
      };

      (prisma.sessao.findFirst as jest.Mock).mockImplementation(async ({ where }) => {
        if (where.token !== activeToken) {
          return null;
        }

        return {
          ...session,
          token: activeToken,
        };
      });

      (prisma.sessao.update as jest.Mock).mockImplementation(async ({ where, data }) => {
        if (where.token === activeToken) {
          activeToken = data.token;
          return { ...session, token: activeToken };
        }

        const error = new Error('missing row') as Error & { code?: string };
        error.code = 'P2025';
        throw error;
      });

      (prisma.usuario.findUnique as jest.Mock).mockResolvedValue(sameTenantCollaborator);
      (prisma.funcionarioCargo.findFirst as jest.Mock).mockResolvedValue(null);

      const firstResponse = await request(app)
        .post('/api/auth/refresh')
        .send({ refreshToken: originalRefreshToken });

      expect(firstResponse.status).toBe(200);
      expect(firstResponse.body.dados.refreshToken).toEqual(expect.any(String));
      expect(firstResponse.body.dados.refreshToken).not.toBe(originalRefreshToken);

      const reusedResponse = await request(app)
        .post('/api/auth/refresh')
        .send({ refreshToken: originalRefreshToken });

      expect(reusedResponse.status).toBe(401);
      expect(reusedResponse.body.codigo).toBe('UNAUTHORIZED');
    });
  });
});
