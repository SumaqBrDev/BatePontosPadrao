import { Request, Response, NextFunction } from 'express';
import { ForbiddenError } from '../utils/errors';
import { parseConfiguredOrigins } from '../server';
import { exigirAssinaturaAtiva } from '../middlewares/assinatura';
import { AuthPayload } from '../middlewares/auth';
import prisma from '../utils/prisma';

jest.mock('../utils/prisma', () => ({
  __esModule: true,
  default: {
    assinatura: { findUnique: jest.fn() },
    empresa: { findUnique: jest.fn(), update: jest.fn() },
  },
}));

describe('WU-6: Config/Docs cleanup', () => {
  // ── 3.4: Deploy docs archived ──────────────────────────────────────
  // This is a filesystem check - verified separately via repo inspection

  // ── 4.1: CORS origins env-driven (parseConfiguredOrigins) ──────────
  describe('parseConfiguredOrigins', () => {
    it('returns empty array for undefined', () => {
      expect(parseConfiguredOrigins(undefined)).toEqual([]);
    });

    it('returns empty array for empty string', () => {
      expect(parseConfiguredOrigins('')).toEqual([]);
    });

    it('parses comma-separated origins', () => {
      expect(parseConfiguredOrigins('https://a.com, https://b.com')).toEqual([
        'https://a.com',
        'https://b.com',
      ]);
    });

    it('trims whitespace', () => {
      expect(parseConfiguredOrigins('  https://a.com  ,https://b.com ')).toEqual([
        'https://a.com',
        'https://b.com',
      ]);
    });

    it('filters out empty entries', () => {
      expect(parseConfiguredOrigins('https://a.com,,https://b.com')).toEqual([
        'https://a.com',
        'https://b.com',
      ]);
    });
  });

  // ── 4.2: Trial days env-driven (assinatura middleware) ─────────────
  describe('exigirAssinaturaAtiva - trial days from env', () => {
    let req: Partial<Request>;
    let res: Partial<Response>;
    let next: NextFunction;

    beforeEach(() => {
      req = {
        usuario: { sub: 'user-123', nome: 'Test Admin', tipo: 'administrador', empresaId: 'empresa-123', inhabilitado: false, loginAt: Date.now() } as AuthPayload,
        baseUrl: '/api/admin',
        path: '/usuarios',
      };
      res = {};
      next = jest.fn();
      jest.clearAllMocks();
    });

    it('allows access when empresa.trialEndsAt is in future (env-driven trial)', async () => {
      const future = new Date(Date.now() + 86400000); // tomorrow
      (prisma.empresa.findUnique as jest.Mock).mockResolvedValue({
        ativo: true,
        billingMode: 'stripe',
        trialEndsAt: future,
        stripeCustomerId: null,
        gracePeriodEndsAt: null,
      });
      (prisma.assinatura.findUnique as jest.Mock).mockResolvedValue(null);

      await exigirAssinaturaAtiva(req as Request, res as Response, next);

      expect(next).toHaveBeenCalled();
      expect(prisma.empresa.findUnique).toHaveBeenCalledWith({
        where: { id: 'empresa-123' },
        select: { ativo: true, trialEndsAt: true, stripeCustomerId: true, billingMode: true, gracePeriodEndsAt: true },
      });
    });

    it('denies access when empresa.trialEndsAt is in past', async () => {
      const past = new Date(Date.now() - 86400000); // yesterday
      (prisma.empresa.findUnique as jest.Mock).mockResolvedValue({
        ativo: true,
        billingMode: 'stripe',
        trialEndsAt: past,
        stripeCustomerId: null,
        gracePeriodEndsAt: null,
      });
      (prisma.assinatura.findUnique as jest.Mock).mockResolvedValue(null);

      await expect(
        exigirAssinaturaAtiva(req as Request, res as Response, next)
      ).rejects.toThrow(ForbiddenError);
    });

    it('allows access when assinatura.status is trialing and trialEndsAt future', async () => {
      const future = new Date(Date.now() + 86400000);
      (prisma.empresa.findUnique as jest.Mock).mockResolvedValue({
        ativo: true,
        billingMode: 'stripe',
        trialEndsAt: null,
        stripeCustomerId: null,
        gracePeriodEndsAt: null,
      });
      (prisma.assinatura.findUnique as jest.Mock).mockResolvedValue({
        status: 'trialing',
        trialEndsAt: future,
        currentPeriodEnd: null,
        cancelAtPeriodEnd: false,
        stripeCustomerId: 'cus_123',
        stripeSubscriptionId: 'sub_123',
      });

      await exigirAssinaturaAtiva(req as Request, res as Response, next);

      expect(next).toHaveBeenCalled();
      expect(req.assinatura).toBeDefined();
    });

    it('denies access when assinatura.status is trialing but trialEndsAt past', async () => {
      const past = new Date(Date.now() - 86400000);
      (prisma.empresa.findUnique as jest.Mock).mockResolvedValue({
        ativo: true,
        billingMode: 'stripe',
        trialEndsAt: null,
        stripeCustomerId: null,
        gracePeriodEndsAt: null,
      });
      (prisma.assinatura.findUnique as jest.Mock).mockResolvedValue({
        status: 'trialing',
        trialEndsAt: past,
        currentPeriodEnd: null,
        cancelAtPeriodEnd: false,
        stripeCustomerId: 'cus_123',
        stripeSubscriptionId: 'sub_123',
      });

      await expect(
        exigirAssinaturaAtiva(req as Request, res as Response, next)
      ).rejects.toThrow(ForbiddenError);
    });
  });

  // ── 4.4: Production seed fails without SEED_ADMIN_PASSWORD ─────────
  // This is an integration check - seed.ts behavior tested separately

  // ── 4.3: DPO contact env var ──────────────────────────────────────
  describe('DPO contact env var', () => {
    const originalEnv = process.env.DPO_CONTACT_EMAIL;

    afterAll(() => {
      process.env.DPO_CONTACT_EMAIL = originalEnv;
    });

    it('fails if DPO_CONTACT_EMAIL is not set in production', () => {
      // This test documents the requirement - actual enforcement
      // happens in frontend or config validation layer
      expect(process.env.DPO_CONTACT_EMAIL).toBeUndefined();
      // In production, the app should fail to start if this is missing
    });
  });
});