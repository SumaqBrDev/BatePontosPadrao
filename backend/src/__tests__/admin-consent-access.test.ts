import request from 'supertest';
import jwt from 'jsonwebtoken';
import app from '../server';
import prisma from '../utils/prisma';

/**
 * PER-18 (LGPD) — Task 009: GET /api/admin/usuarios/:id/consentimentos.
 * Acesso de administrador restrito à MESMA empresa (cross-tenant → 403).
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

const ACCESS_SECRET = 'admin-consent-access-secret';

function token(payload: Record<string, unknown>): string {
  return jwt.sign(payload, ACCESS_SECRET, { expiresIn: '10m' });
}

function tokenDe(opts: { sub?: string; tipo?: string; empresaId?: string | null } = {}): string {
  return token({
    sub: opts.sub ?? 'admin-1',
    tipo: opts.tipo ?? 'administrador',
    nome: 'Admin',
    empresaId: opts.empresaId ?? 'emp-1',
    inhabilitado: false,
    loginAt: Date.now(),
  });
}

function evento(tipo: string, concedido: boolean) {
  return {
    id: `ev-${tipo}-${concedido}`,
    usuarioId: 'u-alvo',
    documentoId: `doc-${tipo}`,
    finalidade: tipo === 'terms' ? 'service' : 'service_privacy',
    baseLegal: 'x',
    concedido,
    concedidoEm: concedido ? new Date() : null,
    revogadoEm: concedido ? null : new Date(),
    origem: 'signup',
    locale: 'pt-BR',
    ipAddress: null,
    userAgent: null,
    criadoEm: new Date(),
    documento: { tipo, versao: 1, titulo: `Doc ${tipo}`, hash: 'a'.repeat(64) },
  };
}

describe('PER-18 — GET /api/admin/usuarios/:id/consentimentos', () => {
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
      stripeCustomerId: 'cus_admin_consent',
      stripeSubscriptionId: 'sub_admin_consent',
    });
  });

  it('admin vê histórico de usuário da MESMA empresa', async () => {
    (prisma.usuario.findFirst as jest.Mock).mockResolvedValue({ id: 'u-alvo', empresaId: 'emp-1' });
    (prisma.documentoLegal.findMany as jest.Mock).mockResolvedValue([
      { id: 'doc-terms', tipo: 'terms', versao: 1, titulo: 'T', hash: 'a'.repeat(64), ativo: true },
      { id: 'doc-privacy', tipo: 'privacy', versao: 1, titulo: 'P', hash: 'a'.repeat(64), ativo: true },
    ]);
    (prisma.consentimento.findMany as jest.Mock).mockResolvedValue([
      evento('terms', true),
      evento('privacy', true),
    ]);

    const res = await request(app)
      .get('/api/admin/usuarios/u-alvo/consentimentos')
      .set('Authorization', `Bearer ${tokenDe()}`);

    expect(res.status).toBe(200);
    expect(res.body.sucesso).toBe(true);
    expect(res.body.dados).toHaveLength(2);
    // ipAddress/userAgent NÃO são expostos a admin (decisão Fase 0)
    expect(JSON.stringify(res.body)).not.toContain('ipAddress');
    expect(JSON.stringify(res.body)).not.toContain('userAgent');
  });

  it('admin de OUTRA empresa → 403 (cross-tenant)', async () => {
    (prisma.usuario.findFirst as jest.Mock).mockResolvedValue({ id: 'u-alvo', empresaId: 'emp-2' });

    const res = await request(app)
      .get('/api/admin/usuarios/u-alvo/consentimentos')
      .set('Authorization', `Bearer ${tokenDe({ empresaId: 'emp-1' })}`);

    expect(res.status).toBe(403);
    expect(res.body.codigo).toBe('FORBIDDEN');
    // Nenhuma consulta ao histórico do usuário ALVO foi feita (a checagem de
    // empresa acontece antes). O gate consulta apenas o status do PRÓPRIO admin.
    const chamadas = (prisma.consentimento.findMany as jest.Mock).mock.calls.map(
      (c: Array<{ where: { usuarioId: string } }>) => c[0].where.usuarioId
    );
    expect(chamadas).not.toContain('u-alvo');
  });

  it('colaborador (não-admin) → 403', async () => {
    const res = await request(app)
      .get('/api/admin/usuarios/u-alvo/consentimentos')
      .set('Authorization', `Bearer ${tokenDe({ tipo: 'colaborador' })}`);

    expect(res.status).toBe(403);
  });

  it('usuário inexistente → 404', async () => {
    (prisma.usuario.findFirst as jest.Mock).mockResolvedValue(null);

    const res = await request(app)
      .get('/api/admin/usuarios/nao-existe/consentimentos')
      .set('Authorization', `Bearer ${tokenDe()}`);

    expect(res.status).toBe(404);
    expect(res.body.codigo).toBe('NOT_FOUND');
  });

  it('super_admin pode consultar qualquer empresa (padrão existente de listarUsuarios)', async () => {
    (prisma.usuario.findFirst as jest.Mock).mockResolvedValue({ id: 'u-alvo', empresaId: 'emp-9' });
    (prisma.consentimento.findMany as jest.Mock).mockResolvedValue([evento('terms', true)]);

    const res = await request(app)
      .get('/api/admin/usuarios/u-alvo/consentimentos')
      .set('Authorization', `Bearer ${tokenDe({ tipo: 'super_admin', empresaId: null })}`);

    expect(res.status).toBe(200);
    expect(prisma.consentimento.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ where: { usuarioId: 'u-alvo' } })
    );
  });
});
