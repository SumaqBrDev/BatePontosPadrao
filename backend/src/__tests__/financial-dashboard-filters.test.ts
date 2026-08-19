import { Request, Response } from 'express';
import { listarEmpresasFinanceiro } from '../controllers/superadmin.controller';
import prisma from '../utils/prisma';

jest.mock('../utils/prisma', () => ({
  __esModule: true,
  default: {
    assinatura: {
      findMany: jest.fn(),
      count: jest.fn(),
    },
  },
}));

describe('listarEmpresasFinanceiro', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('aplica filtros de busca e datas compatíveis com a UI atual', async () => {
    const assinaturaMock = prisma.assinatura as unknown as {
      findMany: jest.Mock;
      count: jest.Mock;
    };

    assinaturaMock.findMany.mockResolvedValue([
      {
        empresa: {
          id: 'empresa-1',
          nome: 'Escola Acme',
          slug: 'escola-acme',
          stripeCustomerId: 'cus_123',
          trialEndsAt: null,
          usuarios: [{ email: 'admin@acme.com', nomeCompleto: 'Admin Acme' }],
        },
        stripeCustomerId: 'cus_123',
        stripeSubscriptionId: 'sub_123',
        status: 'active',
        trialEndsAt: null,
        currentPeriodStart: new Date('2026-08-01T00:00:00.000Z'),
        currentPeriodEnd: new Date('2026-08-31T00:00:00.000Z'),
        cancelAtPeriodEnd: false,
        canceledAt: null,
      },
    ] as never);
    assinaturaMock.count.mockResolvedValue(1);

    const req = {
      query: {
        search: 'acme',
        dateFrom: '2026-08-01',
        dateTo: '2026-08-31',
        sort_by: 'empresaNome',
        sort_dir: 'asc',
      },
    } as unknown as Request;

    const json = jest.fn();
    const res = { json } as unknown as Response;

    await listarEmpresasFinanceiro(req, res);

    expect(assinaturaMock.findMany).toHaveBeenCalledTimes(1);
    const call = assinaturaMock.findMany.mock.calls[0][0];
    expect(call.where.AND).toBeDefined();
    expect(call.where.OR).toBeDefined();
    expect(call.orderBy).toEqual({ empresa: { nome: 'asc' } });
    expect(json).toHaveBeenCalledWith(expect.objectContaining({ sucesso: true }));
  });
});
