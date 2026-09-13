import { Request, Response } from 'express';
import { ForbiddenError, ValidationError } from '../utils/errors';

const mockStripeClient = {
  customers: {
    retrieve: jest.fn(),
    create: jest.fn(),
  },
  checkout: {
    sessions: {
      create: jest.fn(),
    },
  },
  billingPortal: {
    sessions: {
      create: jest.fn(),
    },
  },
  subscriptions: {
    update: jest.fn(),
  },
  webhooks: {
    constructEvent: jest.fn(),
  },
};

jest.mock('stripe', () => ({
  __esModule: true,
  default: jest.fn(() => mockStripeClient),
}));

jest.mock('../utils/prisma', () => ({
  __esModule: true,
  default: {
    empresa: {
      findUnique: jest.fn(),
      update: jest.fn(),
    },
    usuario: {
      findFirst: jest.fn(),
    },
    assinatura: {
      findUnique: jest.fn(),
      create: jest.fn(),
    },
  },
}));

import prisma from '../utils/prisma';
import {
  cancelarAssinatura,
  criarCheckoutSession,
  criarPortalSession,
  obterStatusAssinatura,
} from '../controllers/stripe.controller';

function makeResponse() {
  const res = {
    json: jest.fn(),
    status: jest.fn(),
  } as unknown as Response;

  (res.status as jest.Mock).mockReturnValue(res);
  return res;
}

describe('WU-7: Stripe controller coverage', () => {
  const originalEnv = { ...process.env };

  beforeEach(() => {
    jest.clearAllMocks();
    jest.useFakeTimers().setSystemTime(new Date('2026-08-10T12:00:00.000Z'));
    process.env.STRIPE_MONTHLY_PRICE_ID = 'price_monthly';
    process.env.STRIPE_ANNUAL_PRICE_ID = 'price_annual';
    process.env.FRONTEND_URL = 'https://app.example.com';

    (prisma.empresa.findUnique as jest.Mock).mockResolvedValue({
      id: 'empresa-1',
      nome: 'Escola Acme',
      slug: 'escola-acme',
      stripeCustomerId: 'cus_existing',
      trialEndsAt: new Date('2026-08-20T00:00:00.000Z'),
      criadoEm: new Date('2026-08-01T00:00:00.000Z'),
    });
    (prisma.usuario.findFirst as jest.Mock).mockResolvedValue({
      email: 'admin@acme.com',
      nomeCompleto: 'Admin Acme',
    });
    (prisma.assinatura.findUnique as jest.Mock).mockResolvedValue({
      empresaId: 'empresa-1',
      stripeCustomerId: 'cus_existing',
      stripeSubscriptionId: null,
      status: 'trialing',
      trialEndsAt: new Date('2026-08-20T00:00:00.000Z'),
      currentPeriodStart: new Date('2026-08-01T00:00:00.000Z'),
      currentPeriodEnd: new Date('2026-08-31T00:00:00.000Z'),
      cancelAtPeriodEnd: false,
      canceledAt: null,
    });
    (mockStripeClient.customers.retrieve as jest.Mock).mockResolvedValue({ id: 'cus_existing' });
    (mockStripeClient.checkout.sessions.create as jest.Mock).mockResolvedValue({ url: 'https://checkout.stripe.test/session' });
    (mockStripeClient.billingPortal.sessions.create as jest.Mock).mockResolvedValue({ url: 'https://billing.stripe.test/portal' });
    (mockStripeClient.subscriptions.update as jest.Mock).mockResolvedValue({ id: 'sub_123' });
  });

  afterEach(() => {
    jest.useRealTimers();
    process.env = { ...originalEnv };
  });

  it('creates checkout sessions from whitelisted monthly pricing and preserves an active signup trial', async () => {
    const req = {
      body: {},
      usuario: {
        sub: 'admin-1',
        tipo: 'administrador',
        nome: 'Admin Acme',
        empresaId: 'empresa-1',
        inhabilitado: false,
        loginAt: Date.now(),
      },
    } as unknown as Request;
    const res = makeResponse();

    await criarCheckoutSession(req, res);

    expect(mockStripeClient.checkout.sessions.create).toHaveBeenCalledWith(
      expect.objectContaining({
        customer: 'cus_existing',
        line_items: [{ price: 'price_monthly', quantity: 1 }],
        success_url: 'https://app.example.com/admin/assinatura?success=true&session_id={CHECKOUT_SESSION_ID}',
        cancel_url: 'https://app.example.com/admin/assinatura?canceled=true',
        subscription_data: expect.objectContaining({
          trial_end: Math.floor(new Date('2026-08-20T00:00:00.000Z').getTime() / 1000),
          metadata: { empresaId: 'empresa-1', plan: 'monthly' },
        }),
      })
    );
    expect(res.json).toHaveBeenCalledWith({
      sucesso: true,
      dados: { url: 'https://checkout.stripe.test/session' },
    });
  });

  it('creates a new Stripe customer before annual checkout when the saved customer was deleted', async () => {
    (mockStripeClient.customers.retrieve as jest.Mock).mockRejectedValue(new Error('missing customer'));
    (mockStripeClient.customers.create as jest.Mock).mockResolvedValue({ id: 'cus_recreated' });
    (prisma.assinatura.findUnique as jest.Mock).mockResolvedValueOnce(null).mockResolvedValueOnce({
      empresaId: 'empresa-1',
      stripeCustomerId: 'cus_recreated',
      stripeSubscriptionId: null,
      status: 'trialing',
      trialEndsAt: new Date('2026-08-20T00:00:00.000Z'),
      currentPeriodStart: null,
      currentPeriodEnd: null,
      cancelAtPeriodEnd: false,
      canceledAt: null,
    });
    (prisma.assinatura.create as jest.Mock).mockResolvedValue({
      empresaId: 'empresa-1',
      stripeCustomerId: 'cus_recreated',
      stripeSubscriptionId: null,
      status: 'trialing',
      trialEndsAt: new Date('2026-08-20T00:00:00.000Z'),
    });

    const req = {
      body: { plan: 'annual' },
      usuario: {
        sub: 'admin-1',
        tipo: 'administrador',
        nome: 'Admin Acme',
        empresaId: 'empresa-1',
        inhabilitado: false,
        loginAt: Date.now(),
      },
    } as unknown as Request;

    await criarCheckoutSession(req, makeResponse());

    expect(mockStripeClient.customers.create).toHaveBeenCalledWith({
      email: 'admin@acme.com',
      name: 'Escola Acme',
      metadata: { empresaId: 'empresa-1', empresaSlug: 'escola-acme' },
    });
    expect(prisma.empresa.update).toHaveBeenCalledWith({
      where: { id: 'empresa-1' },
      data: { stripeCustomerId: 'cus_recreated' },
    });
    expect(mockStripeClient.checkout.sessions.create).toHaveBeenCalledWith(
      expect.objectContaining({
        customer: 'cus_recreated',
        line_items: [{ price: 'price_annual', quantity: 1 }],
      })
    );
  });

  it('rejects checkout when no whitelisted monthly price is configured', async () => {
    delete process.env.STRIPE_MONTHLY_PRICE_ID;
    delete process.env.STRIPE_PRICE_ID;

    const req = {
      body: { plan: 'monthly' },
      usuario: {
        sub: 'admin-1',
        tipo: 'administrador',
        nome: 'Admin Acme',
        empresaId: 'empresa-1',
        inhabilitado: false,
        loginAt: Date.now(),
      },
    } as unknown as Request;

    await expect(criarCheckoutSession(req, makeResponse())).rejects.toThrow(ValidationError);
  });

  it('creates a customer portal session from the stored Stripe customer id', async () => {
    (prisma.assinatura.findUnique as jest.Mock).mockResolvedValueOnce({
      empresaId: 'empresa-1',
      stripeCustomerId: 'cus_existing',
      stripeSubscriptionId: 'sub_123',
      status: 'active',
      trialEndsAt: null,
      currentPeriodStart: new Date('2026-08-01T00:00:00.000Z'),
      currentPeriodEnd: new Date('2026-08-31T00:00:00.000Z'),
      cancelAtPeriodEnd: false,
      canceledAt: null,
    });

    const req = {
      usuario: {
        sub: 'admin-1',
        tipo: 'administrador',
        nome: 'Admin Acme',
        empresaId: 'empresa-1',
        inhabilitado: false,
        loginAt: Date.now(),
      },
    } as unknown as Request;
    const res = makeResponse();

    await criarPortalSession(req, res);

    expect(mockStripeClient.billingPortal.sessions.create).toHaveBeenCalledWith({
      customer: 'cus_existing',
      return_url: 'https://app.example.com/admin/assinatura',
    });
    expect(res.json).toHaveBeenCalledWith({
      sucesso: true,
      dados: { url: 'https://billing.stripe.test/portal' },
    });
  });

  it('computes status fields for super admins using the requested empresa id', async () => {
    const req = {
      query: { empresaId: 'empresa-77' },
      usuario: {
        sub: 'super-1',
        tipo: 'super_admin',
        nome: 'Super',
        empresaId: null,
        inhabilitado: false,
        loginAt: Date.now(),
      },
    } as unknown as Request;
    const res = makeResponse();

    (prisma.assinatura.findUnique as jest.Mock).mockResolvedValueOnce({
      empresaId: 'empresa-77',
      stripeCustomerId: 'cus_super',
      stripeSubscriptionId: 'sub_super',
      status: 'active',
      trialEndsAt: null,
      currentPeriodStart: new Date('2026-08-01T00:00:00.000Z'),
      currentPeriodEnd: new Date('2026-08-14T00:00:00.000Z'),
      cancelAtPeriodEnd: true,
      canceledAt: null,
      empresa: { trialEndsAt: null, stripeCustomerId: 'cus_super', billingMode: 'free_forever' },
    });

    await obterStatusAssinatura(req, res);

    expect(prisma.assinatura.findUnique).toHaveBeenCalledWith({
      where: { empresaId: 'empresa-77' },
      include: { empresa: { select: { trialEndsAt: true, stripeCustomerId: true, billingMode: true } } },
    });
    expect(res.json).toHaveBeenCalledWith({
      sucesso: true,
      dados: expect.objectContaining({
        status: 'active',
        daysRemaining: 4,
        periodEnd: new Date('2026-08-14T00:00:00.000Z'),
        cancelAtPeriodEnd: true,
        billingMode: 'free_forever',
      }),
    });
  });

  it('updates Stripe cancellation flags and returns the unschedule message', async () => {
    (prisma.assinatura.findUnique as jest.Mock).mockResolvedValueOnce({
      empresaId: 'empresa-1',
      stripeCustomerId: 'cus_existing',
      stripeSubscriptionId: 'sub_123',
      status: 'active',
      trialEndsAt: null,
      currentPeriodStart: new Date('2026-08-01T00:00:00.000Z'),
      currentPeriodEnd: new Date('2026-08-31T00:00:00.000Z'),
      cancelAtPeriodEnd: false,
      canceledAt: null,
    });

    const req = {
      body: { cancelAtPeriodEnd: false },
      usuario: {
        sub: 'admin-1',
        tipo: 'administrador',
        nome: 'Admin Acme',
        empresaId: 'empresa-1',
        inhabilitado: false,
        loginAt: Date.now(),
      },
    } as unknown as Request;
    const res = makeResponse();

    await cancelarAssinatura(req, res);

    expect(mockStripeClient.subscriptions.update).toHaveBeenCalledWith('sub_123', {
      cancel_at_period_end: false,
    });
    expect(res.json).toHaveBeenCalledWith({
      sucesso: true,
      mensagem: 'Cancelamento agendado removido. A assinatura continuará ativa.',
    });
  });

  it('rejects non-admin checkout attempts before reaching Stripe', async () => {
    const req = {
      body: {},
      usuario: {
        sub: 'colab-1',
        tipo: 'colaborador',
        nome: 'Colab',
        empresaId: 'empresa-1',
        inhabilitado: false,
        loginAt: Date.now(),
      },
    } as unknown as Request;

    await expect(criarCheckoutSession(req, makeResponse())).rejects.toThrow(ForbiddenError);
    expect(mockStripeClient.checkout.sessions.create).not.toHaveBeenCalled();
  });
});
