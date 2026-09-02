import request from 'supertest';
import jwt from 'jsonwebtoken';
import app from '../server';
import prisma from '../utils/prisma';

jest.mock('../utils/prisma', () => ({
  __esModule: true,
  default: {
    assinatura: { findUnique: jest.fn() },
    empresa: { findUnique: jest.fn(), findFirst: jest.fn() },
    usuario: { findMany: jest.fn() },
    turma: { findMany: jest.fn() },
    registroPonto: { findUnique: jest.fn() },
    configuracaoEmpresa: { findUnique: jest.fn(), create: jest.fn() },
    documentoLegal: { findMany: jest.fn().mockResolvedValue([]) },
    consentimento: { findMany: jest.fn().mockResolvedValue([]) },
    $disconnect: jest.fn(),
  },
}));

const ACCESS_SECRET = 'subscription-enforcement-access-secret';

function tokenDe(opts: { sub?: string; tipo?: string; empresaId?: string | null } = {}): string {
  return jwt.sign(
    {
      sub: opts.sub ?? 'u-1',
      tipo: opts.tipo ?? 'administrador',
      nome: 'Usuário Teste',
      empresaId: opts.empresaId ?? 'emp-1',
      inhabilitado: false,
      loginAt: Date.now(),
    },
    ACCESS_SECRET,
    { expiresIn: '10m' }
  );
}

describe('WU-2 subscription enforcement', () => {
  beforeAll(() => {
    process.env.JWT_ACCESS_SECRET = ACCESS_SECRET;
  });

  beforeEach(() => {
    jest.clearAllMocks();
    (prisma.documentoLegal.findMany as jest.Mock).mockResolvedValue([]);
    (prisma.consentimento.findMany as jest.Mock).mockResolvedValue([]);
    (prisma.configuracaoEmpresa.findUnique as jest.Mock).mockResolvedValue({
      empresaId: 'emp-1',
      fusoHorario: 'America/Sao_Paulo',
    });
    (prisma.assinatura.findUnique as jest.Mock).mockResolvedValue({
      status: 'active',
      trialEndsAt: null,
      currentPeriodEnd: null,
      cancelAtPeriodEnd: false,
      stripeCustomerId: 'cus_123',
      stripeSubscriptionId: 'sub_123',
    });
    (prisma.empresa.findUnique as jest.Mock).mockResolvedValue({
      id: 'emp-1',
      nome: 'Empresa Ativa',
      slug: 'empresa-ativa',
      logoUrl: null,
      corPrimaria: '#A6D63D',
      ativo: true,
      configuracoes: {
        empresaId: 'emp-1',
        cargaHorariaDiaria: 480,
        tempoAlmocoMaximo: 60,
        fusoHorario: 'America/Sao_Paulo',
      },
      trialEndsAt: null,
      stripeCustomerId: 'cus_123',
    });
    (prisma.empresa.findFirst as jest.Mock).mockResolvedValue({
      id: 'emp-publica',
      nome: 'Empresa Pública',
      slug: 'empresa-publica',
      logoUrl: null,
      corPrimaria: '#123456',
      ativo: true,
    });
    (prisma.usuario.findMany as jest.Mock).mockResolvedValue([]);
    (prisma.turma.findMany as jest.Mock).mockResolvedValue([]);
    (prisma.registroPonto.findUnique as jest.Mock).mockResolvedValue(null);
  });

  it.each([
    ['admin', 'GET', '/api/admin/usuarios', 'administrador'],
    ['ponto', 'GET', '/api/ponto/hoje', 'colaborador'],
    ['professor', 'GET', '/api/professor/turmas', 'professor'],
    ['empresa protegida', 'GET', '/api/admin/empresa', 'administrador'],
  ])(
    'returns 403 for inactive company on protected %s route',
    async (_group, method, path, tipo) => {
      (prisma.assinatura.findUnique as jest.Mock).mockResolvedValue({
        status: 'canceled',
        trialEndsAt: null,
        currentPeriodEnd: null,
        cancelAtPeriodEnd: true,
        stripeCustomerId: 'cus_123',
        stripeSubscriptionId: 'sub_123',
      });

      const response = await request(app)[method.toLowerCase() as 'get'](path).set(
        'Authorization',
        `Bearer ${tokenDe({ tipo })}`
      );

      expect(response.status).toBe(403);
      expect(response.body.codigo).toBe('SUBSCRIPTION_REQUIRED');
    }
  );

  it.each([
    ['admin', 'GET', '/api/admin/usuarios', 'administrador'],
    ['ponto', 'GET', '/api/ponto/hoje', 'colaborador'],
    ['professor', 'GET', '/api/professor/turmas', 'professor'],
    ['empresa protegida', 'GET', '/api/admin/empresa', 'administrador'],
  ])(
    'returns 200 for active company on protected %s route',
    async (_group, method, path, tipo) => {
      const response = await request(app)[method.toLowerCase() as 'get'](path).set(
        'Authorization',
        `Bearer ${tokenDe({ tipo })}`
      );

      expect(response.status).toBe(200);
      expect(response.body.sucesso).toBe(true);
    }
  );

  it('keeps public company configuration accessible with 200 without authentication', async () => {
    const response = await request(app).get('/api/empresa/config');

    expect(response.status).toBe(200);
    expect(response.body.sucesso).toBe(true);
    expect(response.body.dados).toMatchObject({
      nome: 'Empresa Pública',
      slug: 'empresa-publica',
      corPrimaria: '#123456',
    });
    expect(prisma.assinatura.findUnique).not.toHaveBeenCalled();
  });
});
