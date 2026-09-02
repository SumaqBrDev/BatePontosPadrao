import { Request, Response } from 'express';
import {
  buildFinancialAssinaturaWhere,
  exportarRelatorioFinanceiro,
  listarEmpresas,
  listarEmpresasFinanceiro,
} from '../controllers/superadmin.controller';
import prisma from '../utils/prisma';

jest.mock('../utils/prisma', () => ({
  __esModule: true,
  default: {
    empresa: {
      findMany: jest.fn(),
    },
    usuario: {
      count: jest.fn(),
      groupBy: jest.fn(),
    },
    assinatura: {
      findMany: jest.fn(),
      count: jest.fn(),
    },
  },
}));

describe('financial dashboard query helpers', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('normalizes UI search and date filters into a shared assinatura where clause', () => {
    expect(
      buildFinancialAssinaturaWhere({
        status: 'active',
        search: ' acme ',
        dateFrom: '2026-08-01',
        dateTo: '2026-08-31',
      })
    ).toEqual({
      status: 'active',
      OR: [
        {
          trialEndsAt: {
            gte: new Date('2026-08-01'),
            lte: new Date('2026-08-31'),
          },
        },
        {
          currentPeriodEnd: {
            gte: new Date('2026-08-01'),
            lte: new Date('2026-08-31'),
          },
        },
      ],
      AND: [
        {
          OR: [
            { stripeCustomerId: { contains: 'acme', mode: 'insensitive' } },
            { stripeSubscriptionId: { contains: 'acme', mode: 'insensitive' } },
            {
              empresa: {
                is: {
                  OR: [
                    { nome: { contains: 'acme', mode: 'insensitive' } },
                    { slug: { contains: 'acme', mode: 'insensitive' } },
                    {
                      usuarios: {
                        some: {
                          OR: [
                            { email: { contains: 'acme', mode: 'insensitive' } },
                            { nomeCompleto: { contains: 'acme', mode: 'insensitive' } },
                          ],
                        },
                      },
                    },
                  ],
                },
              },
            },
          ],
        },
      ],
    });
  });
});

describe('listarEmpresasFinanceiro', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('applies shared filters and sorting compatible with the current UI', async () => {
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
    expect(call.where).toEqual(
      buildFinancialAssinaturaWhere({
        search: 'acme',
        dateFrom: '2026-08-01',
        dateTo: '2026-08-31',
      })
    );
    expect(call.orderBy).toEqual({ empresa: { nome: 'asc' } });
    expect(json).toHaveBeenCalledWith(expect.objectContaining({ sucesso: true }));
  });

  it('reuses the same where clause builder for CSV exports', async () => {
    const assinaturaMock = prisma.assinatura as unknown as {
      findMany: jest.Mock;
      count: jest.Mock;
    };
    assinaturaMock.findMany.mockResolvedValue([] as never);

    const req = {
      query: {
        status: 'trialing',
        search: 'beta',
        trialEndFrom: '2026-09-01',
        trialEndTo: '2026-09-30',
      },
    } as unknown as Request;

    const res = {
      setHeader: jest.fn(),
      send: jest.fn(),
    } as unknown as Response;

    await exportarRelatorioFinanceiro(req, res);

    expect(assinaturaMock.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: buildFinancialAssinaturaWhere({
          status: 'trialing',
          search: 'beta',
          trialEndFrom: '2026-09-01',
          trialEndTo: '2026-09-30',
        }),
      })
    );
  });
});

describe('listarEmpresas', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('aggregates collaborator and admin totals without per-company count queries', async () => {
    const empresaMock = prisma.empresa as unknown as { findMany: jest.Mock };
    const usuarioMock = prisma.usuario as unknown as { groupBy: jest.Mock; count: jest.Mock };

    empresaMock.findMany.mockResolvedValue([
      {
        id: 'empresa-1',
        nome: 'Escola Acme',
        slug: 'acme',
        logoUrl: null,
        corPrimaria: '#111111',
        ativo: true,
        criadoEm: new Date('2026-08-01T00:00:00.000Z'),
      },
      {
        id: 'empresa-2',
        nome: 'Escola Beta',
        slug: 'beta',
        logoUrl: null,
        corPrimaria: '#222222',
        ativo: false,
        criadoEm: new Date('2026-08-02T00:00:00.000Z'),
      },
    ] as never);
    usuarioMock.groupBy.mockResolvedValue([
      { empresaId: 'empresa-1', tipo: 'colaborador', _count: { _all: 3 } },
      { empresaId: 'empresa-1', tipo: 'administrador', _count: { _all: 1 } },
      { empresaId: 'empresa-2', tipo: 'administrador', _count: { _all: 2 } },
    ] as never);

    const json = jest.fn();
    const res = { json } as unknown as Response;

    await listarEmpresas({ query: {} } as Request, res);

    expect(usuarioMock.groupBy).toHaveBeenCalledWith({
      by: ['empresaId', 'tipo'],
      where: {
        empresaId: { in: ['empresa-1', 'empresa-2'] },
        deletedAt: null,
        tipo: { in: ['colaborador', 'administrador'] },
      },
      _count: { _all: true },
    });
    expect(usuarioMock.count).not.toHaveBeenCalled();
    expect(json).toHaveBeenCalledWith({
      sucesso: true,
      dados: [
        expect.objectContaining({ id: 'empresa-1', totalColaboradores: 3, totalAdmins: 1 }),
        expect.objectContaining({ id: 'empresa-2', totalColaboradores: 0, totalAdmins: 2 }),
      ],
    });
  });
});
