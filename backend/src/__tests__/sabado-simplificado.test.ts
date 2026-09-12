import request from 'supertest';
import jwt from 'jsonwebtoken';
import app from '../server';
import prisma from '../utils/prisma';

jest.mock('../utils/prisma', () => ({
  __esModule: true,
  default: {
    assinatura: { findUnique: jest.fn() },
    empresa: { findUnique: jest.fn(), update: jest.fn() },
    usuario: { findUnique: jest.fn(), findFirst: jest.fn(), update: jest.fn() },
    documentoLegal: { findMany: jest.fn().mockResolvedValue([]) },
    consentimento: { findMany: jest.fn().mockResolvedValue([]) },
    configuracaoEmpresa: { findUnique: jest.fn(), create: jest.fn(), update: jest.fn() },
    registroPonto: { findUnique: jest.fn(), create: jest.fn(), update: jest.fn(), updateMany: jest.fn(), findMany: jest.fn() },
    historicoEdicao: { create: jest.fn() },
    sessao: { create: jest.fn(), findFirst: jest.fn(), updateMany: jest.fn() },
    $disconnect: jest.fn(),
  },
}));

const ACCESS_SECRET = 'sabado-simplificado-secret';
const empresaId = '00000000-0000-0000-0000-000000000001';

function token(tipo = 'colaborador') {
  return jwt.sign({
    sub: '00000000-0000-0000-0000-000000000002',
    tipo,
    nome: 'Test User',
    empresaId,
    inhabilitado: false,
    loginAt: Date.now(),
  }, ACCESS_SECRET, { expiresIn: '10m' });
}

const pontoBase = {
  id: '00000000-0000-0000-0000-000000000003',
  usuarioId: '00000000-0000-0000-0000-000000000002',
  dataRegistro: new Date('2026-01-03T12:00:00Z'),
  totalTrabalhado: null,
  tempoAlmoco: null,
  status: 'incompleto',
  editado: false,
  horaEntrada: null,
  saidaAlmoco: null,
  retornoAlmoco: null,
  horaSaida: null,
  faltou: false,
  feriado: false,
};

describe('sabadoSimplificado per-company behavior', () => {
  beforeAll(() => {
    process.env.JWT_ACCESS_SECRET = ACCESS_SECRET;
  });

  beforeEach(() => {
    jest.clearAllMocks();
    (prisma.empresa.findUnique as jest.Mock).mockResolvedValue({
      ativo: true,
      billingMode: 'free_forever',
      trialEndsAt: null,
      gracePeriodEndsAt: null,
      stripeCustomerId: null,
    });
    jest.useFakeTimers().setSystemTime(new Date('2026-01-03T15:00:00Z'));
    (prisma.assinatura.findUnique as jest.Mock).mockResolvedValue({
      status: 'active', trialEndsAt: null, currentPeriodEnd: null,
      cancelAtPeriodEnd: false, stripeCustomerId: 'cus_123', stripeSubscriptionId: 'sub_123',
    });
    (prisma.empresa.findUnique as jest.Mock).mockResolvedValue({
      id: empresaId, nome: 'Jumper', slug: 'jumper-pomerode', ativo: true,
      logoUrl: null, corPrimaria: null, configuracoes: null,
    });
    (prisma.registroPonto.updateMany as jest.Mock).mockResolvedValue({ count: 1 });
    (prisma.registroPonto.update as jest.Mock).mockImplementation(async ({ data }) => ({ ...pontoBase, ...data }));
  });

  afterEach(() => jest.useRealTimers());

  it('uses the two-punch Saturday sequence when the company enables simplified Saturday', async () => {
    (prisma.configuracaoEmpresa.findUnique as jest.Mock).mockResolvedValue({
      fusoHorario: 'America/Sao_Paulo', sabadoSimplificado: true,
    });
    (prisma.registroPonto.findUnique as jest.Mock).mockResolvedValue({
      ...pontoBase,
      horaEntrada: new Date('2026-01-03T08:00:00-03:00'),
    });

    const res = await request(app)
      .post('/api/ponto/marcar')
      .set('Authorization', `Bearer ${token()}`)
      .send({});

    expect(res.status).toBe(201);
    expect(res.body.dados.tipo).toBe('hora_saida');
  });

  it('uses the four-punch Saturday sequence when the company disables simplified Saturday', async () => {
    (prisma.configuracaoEmpresa.findUnique as jest.Mock).mockResolvedValue({
      fusoHorario: 'America/Sao_Paulo', sabadoSimplificado: false,
    });
    (prisma.registroPonto.findUnique as jest.Mock).mockResolvedValue({
      ...pontoBase,
      horaEntrada: new Date('2026-01-03T08:00:00-03:00'),
    });

    const res = await request(app)
      .post('/api/ponto/marcar')
      .set('Authorization', `Bearer ${token()}`)
      .send({});

    expect(res.status).toBe(201);
    expect(res.body.dados.tipo).toBe('saida_almoco');
  });

  it('calculates a two-punch Saturday as incomplete when simplified Saturday is disabled', async () => {
    (prisma.configuracaoEmpresa.findUnique as jest.Mock).mockResolvedValue({
      fusoHorario: 'America/Sao_Paulo', sabadoSimplificado: false,
    });
    (prisma.registroPonto.findMany as jest.Mock).mockResolvedValue([{
      ...pontoBase,
      horaEntrada: new Date('2026-01-03T08:00:00-03:00'),
      horaSaida: new Date('2026-01-03T12:00:00-03:00'),
    }]);

    const res = await request(app)
      .get('/api/ponto/espelho?mes=1&ano=2026')
      .set('Authorization', `Bearer ${token()}`);

    expect(res.status).toBe(200);
    expect(res.body.dados[0].status).toBe('vermelho');
  });

  it('returns and persists sabadoSimplificado through the company admin API', async () => {
    (prisma.configuracaoEmpresa.findUnique as jest.Mock).mockResolvedValue({
      empresaId, fusoHorario: 'America/Sao_Paulo', sabadoSimplificado: false,
      cargaHorariaDiaria: 480, tempoAlmocoMaximo: 60,
    });
    (prisma.empresa.findUnique as jest.Mock).mockResolvedValue({
      id: empresaId, nome: 'Jumper', slug: 'jumper-pomerode', ativo: true,
      logoUrl: null, corPrimaria: null,
      configuracoes: { fusoHorario: 'America/Sao_Paulo', sabadoSimplificado: false, cargaHorariaDiaria: 480, tempoAlmocoMaximo: 60 },
    });

    const getRes = await request(app)
      .get('/api/admin/empresa')
      .set('Authorization', `Bearer ${token('administrador')}`);
    expect(getRes.status).toBe(200);
    expect(getRes.body.dados.sabadoSimplificado).toBe(false);

    (prisma.empresa.findUnique as jest.Mock).mockResolvedValue({
      id: empresaId, nome: 'Jumper', slug: 'jumper-pomerode', ativo: true,
      logoUrl: null, corPrimaria: null,
      configuracoes: { fusoHorario: 'America/Sao_Paulo', sabadoSimplificado: true, cargaHorariaDiaria: 480, tempoAlmocoMaximo: 60 },
    });
    const patchRes = await request(app)
      .patch('/api/admin/empresa')
      .set('Authorization', `Bearer ${token('administrador')}`)
      .send({ sabadoSimplificado: true });

    expect(patchRes.status).toBe(200);
    expect(prisma.configuracaoEmpresa.update).toHaveBeenCalledWith(expect.objectContaining({
      where: { empresaId }, data: { sabadoSimplificado: true },
    }));
    expect(patchRes.body.dados.sabadoSimplificado).toBe(true);
  });
});
