import request from 'supertest';
import jwt from 'jsonwebtoken';
import app from '../server';
import prisma from '../utils/prisma';

/**
 * PER-18 (LGPD) — Task 010: gate de re-consentimento (CONSENT_REQUIRED).
 * Usuário sem evidência vigente dos documentos obrigatórios é bloqueado em
 * APIs protegidas, mas logout/consentimento continuam acessíveis.
 */

jest.mock('../utils/prisma', () => ({
  __esModule: true,
  default: {
    usuario: { findFirst: jest.fn(), findUnique: jest.fn() },
    documentoLegal: { findFirst: jest.fn(), findMany: jest.fn() },
    consentimento: { findMany: jest.fn(), create: jest.fn() },
    assinatura: { findUnique: jest.fn() },
    empresa: { findUnique: jest.fn(), update: jest.fn() },
    registroPonto: { findUnique: jest.fn(), findMany: jest.fn() },
    sessao: { updateMany: jest.fn(), findMany: jest.fn() },
    configuracaoEmpresa: { findUnique: jest.fn() },
    $transaction: jest.fn(),
    $disconnect: jest.fn(),
  },
}));

const ACCESS_SECRET = 'consent-gating-access-secret';

function token(payload: Record<string, unknown>): string {
  return jwt.sign(payload, ACCESS_SECRET, { expiresIn: '10m' });
}

function tokenDe(opts: { sub?: string; tipo?: string; empresaId?: string | null; inhabilitado?: boolean } = {}): string {
  return token({
    sub: opts.sub ?? 'u-1',
    tipo: opts.tipo ?? 'colaborador',
    nome: 'Usuário',
    empresaId: opts.empresaId ?? 'emp-1',
    inhabilitado: opts.inhabilitado ?? false,
    loginAt: Date.now(),
  });
}

const docAtivo = (tipo: string, versao = 1) => ({
  id: `doc-${tipo}`,
  tipo,
  versao,
  titulo: `Doc ${tipo}`,
  hash: 'a'.repeat(64),
  ativo: true,
});

function eventoConcedido(tipo: string, versao = 1) {
  return {
    id: `ev-${tipo}`,
    usuarioId: 'u-1',
    documentoId: `doc-${tipo}`,
    finalidade: tipo === 'terms' ? 'service' : 'service_privacy',
    baseLegal: 'x',
    concedido: true,
    concedidoEm: new Date(),
    revogadoEm: null,
    origem: 'signup',
    locale: 'pt-BR',
    criadoEm: new Date(),
    documento: { tipo, versao, titulo: `Doc ${tipo}`, hash: 'a'.repeat(64) },
  };
}

describe('PER-18 — Gate CONSENT_REQUIRED em rotas protegidas', () => {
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
    (prisma.assinatura.findUnique as jest.Mock).mockResolvedValue({
      status: 'active',
      trialEndsAt: null,
      currentPeriodEnd: null,
      cancelAtPeriodEnd: false,
      stripeCustomerId: 'cus_consent',
      stripeSubscriptionId: 'sub_consent',
    });
  });

  it('usuário existente SEM consentimento vigente → 403 CONSENT_REQUIRED em /api/ponto/hoje', async () => {
    (prisma.documentoLegal.findMany as jest.Mock).mockResolvedValue([
      docAtivo('terms'),
      docAtivo('privacy'),
    ]);
    (prisma.consentimento.findMany as jest.Mock).mockResolvedValue([]);

    const res = await request(app)
      .get('/api/ponto/hoje')
      .set('Authorization', `Bearer ${tokenDe()}`);

    expect(res.status).toBe(403);
    expect(res.body.codigo).toBe('CONSENT_REQUIRED');
    // A resposta NÃO expõe o histórico do usuário
    expect(JSON.stringify(res.body)).not.toContain('finalidade');
  });

  it('usuário com concessão vigente passa pelo gate e a API responde 200', async () => {
    (prisma.documentoLegal.findMany as jest.Mock).mockResolvedValue([
      docAtivo('terms'),
      docAtivo('privacy'),
    ]);
    (prisma.consentimento.findMany as jest.Mock).mockResolvedValue([
      eventoConcedido('terms'),
      eventoConcedido('privacy'),
    ]);
    (prisma.configuracaoEmpresa.findUnique as jest.Mock).mockResolvedValue({ fusoHorario: 'America/Sao_Paulo' });
    (prisma.registroPonto.findUnique as jest.Mock).mockResolvedValue(null);

    const res = await request(app)
      .get('/api/ponto/hoje')
      .set('Authorization', `Bearer ${tokenDe()}`);

    expect(res.status).toBe(200);
    expect(res.body.sucesso).toBe(true);
  });

  it('concessão de versão antiga (v1, vigente v2) → 403 CONSENT_REQUIRED', async () => {
    (prisma.documentoLegal.findMany as jest.Mock).mockResolvedValue([
      docAtivo('terms', 2),
      docAtivo('privacy', 2),
    ]);
    (prisma.consentimento.findMany as jest.Mock).mockResolvedValue([
      eventoConcedido('terms', 1),
      eventoConcedido('privacy', 1),
    ]);

    const res = await request(app)
      .get('/api/ponto/hoje')
      .set('Authorization', `Bearer ${tokenDe()}`);

    expect(res.status).toBe(403);
    expect(res.body.codigo).toBe('CONSENT_REQUIRED');
  });

  it('super_admin é isento do gate (política explícita)', async () => {
    (prisma.configuracaoEmpresa.findUnique as jest.Mock).mockResolvedValue(null);
    (prisma.registroPonto.findUnique as jest.Mock).mockResolvedValue(null);

    const res = await request(app)
      .get('/api/ponto/hoje')
      .set('Authorization', `Bearer ${tokenDe({ tipo: 'super_admin', empresaId: null })}`);

    expect(res.status).toBe(200);
    // Não consultou documentoLegal/consentimento para o super_admin
    expect(prisma.documentoLegal.findMany).not.toHaveBeenCalled();
  });

  it('logout permanece disponível mesmo com consentimento pendente (rota de recuperação)', async () => {
    (prisma.documentoLegal.findMany as jest.Mock).mockResolvedValue([
      docAtivo('terms'),
      docAtivo('privacy'),
    ]);
    (prisma.consentimento.findMany as jest.Mock).mockResolvedValue([]);
    (prisma.sessao.updateMany as jest.Mock).mockResolvedValue({ count: 1 });

    const res = await request(app)
      .post('/api/auth/logout')
      .set('Authorization', `Bearer ${tokenDe()}`)
      .send({ refreshToken: 'rt-1' });

    expect(res.status).toBe(200);
    expect(res.body.sucesso).toBe(true);
  });

  it('aceite de consentimento (POST /api/auth/consentimentos) permanece acessível com pendência', async () => {
    (prisma.documentoLegal.findFirst as jest.Mock).mockResolvedValue(docAtivo('terms'));
    (prisma.consentimento.findMany as jest.Mock).mockResolvedValue([]);
    (prisma.consentimento.create as jest.Mock).mockResolvedValue(eventoConcedido('terms'));

    const res = await request(app)
      .post('/api/auth/consentimentos')
      .set('Authorization', `Bearer ${tokenDe()}`)
      .send({ tipo: 'terms', concedido: true, origem: 'reconsent' });

    expect(res.status).toBe(201);
    expect((prisma.consentimento.create as jest.Mock).mock.calls[0][0].data.origem).toBe('reconsent');
  });
});
