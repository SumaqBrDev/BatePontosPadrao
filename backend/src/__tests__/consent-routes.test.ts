import request from 'supertest';
import jwt from 'jsonwebtoken';
import app from '../server';
import prisma from '../utils/prisma';

/**
 * PER-18 (LGPD) — Task 008: endpoints autenticados de consentimento.
 * Escopo rigoroso ao usuário autenticado, versões resolvidas no servidor,
 * eventos imutáveis e export sem segredos.
 */

jest.mock('../utils/prisma', () => ({
  __esModule: true,
  default: {
    usuario: { findUnique: jest.fn() },
    documentoLegal: { findFirst: jest.fn(), findMany: jest.fn() },
    consentimento: { findMany: jest.fn(), create: jest.fn() },
    registroPonto: { findMany: jest.fn() },
    historicoEdicao: { findMany: jest.fn() },
    sessao: { findMany: jest.fn() },
    configuracaoEmpresa: { findUnique: jest.fn() },
    $transaction: jest.fn(),
    $disconnect: jest.fn(),
  },
}));

const ACCESS_SECRET = 'consent-routes-access-secret';

function token(payload: Record<string, unknown>): string {
  return jwt.sign(payload, ACCESS_SECRET, { expiresIn: '10m' });
}

function tokenDe(opts: { sub?: string; tipo?: string; empresaId?: string | null; inhabilitado?: boolean } = {}): string {
  return token({
    sub: opts.sub ?? 'u-1',
    tipo: opts.tipo ?? 'colaborador',
    nome: 'Usuário Teste',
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

function evento(tipo: string, concedido: boolean, extra: Record<string, unknown> = {}) {
  const agora = new Date('2026-08-17T12:00:00.000Z');
  return {
    id: `ev-${tipo}-${concedido}-${Math.random().toString(36).slice(2, 8)}`,
    usuarioId: 'u-1',
    documentoId: `doc-${tipo}`,
    finalidade: tipo === 'terms' ? 'service' : tipo === 'privacy' ? 'service_privacy' : tipo === 'cookies' ? 'analytics' : tipo,
    baseLegal: 'consentimento',
    concedido,
    concedidoEm: concedido ? agora : null,
    revogadoEm: concedido ? null : agora,
    origem: 'signup',
    locale: 'pt-BR',
    ipAddress: null,
    userAgent: null,
    criadoEm: agora,
    documento: { tipo, versao: 1, titulo: `Doc ${tipo}`, hash: 'a'.repeat(64) },
    ...extra,
  };
}

describe('PER-18 — GET /api/auth/consentimentos', () => {
  beforeAll(() => {
    process.env.JWT_ACCESS_SECRET = ACCESS_SECRET;
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('sem token → 401', async () => {
    const res = await request(app).get('/api/auth/consentimentos');
    expect(res.status).toBe(401);
    expect(res.body.codigo).toBe('UNAUTHORIZED');
  });

  it('retorna APENAS o histórico do usuário autenticado (where.usuarioId = sub)', async () => {
    (prisma.consentimento.findMany as jest.Mock).mockResolvedValue([
      evento('terms', true),
      evento('marketing', false),
    ]);

    const res = await request(app)
      .get('/api/auth/consentimentos')
      .set('Authorization', `Bearer ${tokenDe({ sub: 'u-1' })}`);

    expect(res.status).toBe(200);
    expect(res.body.sucesso).toBe(true);
    expect(res.body.dados).toHaveLength(2);
    expect(prisma.consentimento.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ where: { usuarioId: 'u-1' } })
    );
    // Nenhum campo sensível na resposta
    const serialized = JSON.stringify(res.body);
    expect(serialized).not.toContain('senhaHash');
    expect(serialized).not.toContain('ipAddress');
    expect(serialized).not.toContain('userAgent');
  });

  it('não aceita userId no corpo para trocar de sujeito (escopo imutável)', async () => {
    (prisma.consentimento.findMany as jest.Mock).mockResolvedValue([]);
    const res = await request(app)
      .get('/api/auth/consentimentos')
      .set('Authorization', `Bearer ${tokenDe({ sub: 'u-1' })}`)
      .query({ userId: 'u-2' });

    expect(res.status).toBe(200);
    expect(prisma.consentimento.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ where: { usuarioId: 'u-1' } })
    );
  });
});

describe('PER-18 — GET /api/auth/consentimentos/status', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('sem evidência vigente → consentimentoObrigatorioPendente = true com lista segura', async () => {
    (prisma.documentoLegal.findMany as jest.Mock).mockResolvedValue([
      docAtivo('terms'),
      docAtivo('privacy'),
    ]);
    (prisma.consentimento.findMany as jest.Mock).mockResolvedValue([]);

    const res = await request(app)
      .get('/api/auth/consentimentos/status')
      .set('Authorization', `Bearer ${tokenDe()}`);

    expect(res.status).toBe(200);
    expect(res.body.dados.consentimentoObrigatorioPendente).toBe(true);
    expect(res.body.dados.obrigatoriosPendentes.map((d: { tipo: string }) => d.tipo).sort())
      .toEqual(['privacy', 'terms']);
    // A resposta do status NÃO expõe o histórico completo do usuário
    expect(res.body.dados.historico).toBeUndefined();
  });

  it('com concessão vigente para os dois obrigatórios → não pendente', async () => {
    (prisma.documentoLegal.findMany as jest.Mock).mockResolvedValue([
      docAtivo('terms'),
      docAtivo('privacy'),
    ]);
    (prisma.consentimento.findMany as jest.Mock).mockResolvedValue([
      evento('terms', true),
      evento('privacy', true),
    ]);

    const res = await request(app)
      .get('/api/auth/consentimentos/status')
      .set('Authorization', `Bearer ${tokenDe()}`);

    expect(res.status).toBe(200);
    expect(res.body.dados.consentimentoObrigatorioPendente).toBe(false);
    expect(res.body.dados.obrigatoriosPendentes).toHaveLength(0);
  });

  it('concessão de versão ANTERIOR (v1 com v2 vigente) → pendente (versão desatualizada)', async () => {
    (prisma.documentoLegal.findMany as jest.Mock).mockResolvedValue([
      docAtivo('terms', 2),
      docAtivo('privacy', 2),
    ]);
    (prisma.consentimento.findMany as jest.Mock).mockResolvedValue([
      evento('terms', true, { documento: { tipo: 'terms', versao: 1, titulo: 'T', hash: 'b'.repeat(64) } }),
      evento('privacy', true, { documento: { tipo: 'privacy', versao: 1, titulo: 'P', hash: 'b'.repeat(64) } }),
    ]);

    const res = await request(app)
      .get('/api/auth/consentimentos/status')
      .set('Authorization', `Bearer ${tokenDe()}`);

    expect(res.body.dados.consentimentoObrigatorioPendente).toBe(true);
    expect(res.body.dados.obrigatoriosPendentes).toHaveLength(2);
  });
});

describe('PER-18 — POST /api/auth/consentimentos (concessão)', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('concede marketing: cria UM evento com origem settings e ipAddress não populado', async () => {
    (prisma.documentoLegal.findFirst as jest.Mock).mockResolvedValue(docAtivo('marketing'));
    (prisma.consentimento.findMany as jest.Mock).mockResolvedValue([]);
    (prisma.consentimento.create as jest.Mock).mockResolvedValue(evento('marketing', true));

    const res = await request(app)
      .post('/api/auth/consentimentos')
      .set('Authorization', `Bearer ${tokenDe()}`)
      .send({ tipo: 'marketing', concedido: true });

    expect(res.status).toBe(201);
    expect(res.body.dados.criado).toBe(true);
    const chamada = (prisma.consentimento.create as jest.Mock).mock.calls[0][0].data;
    expect(chamada.finalidade).toBe('marketing');
    expect(chamada.concedido).toBe(true);
    expect(chamada.concedidoEm).toBeTruthy();
    expect(chamada.origem).toBe('settings');
    expect(chamada.ipAddress).toBeUndefined();
    expect(chamada.userAgent).toBeUndefined();
  });

  it('concessão idempotente: mesmo documento ativo já concedido → NENHUM evento duplicado', async () => {
    (prisma.documentoLegal.findFirst as jest.Mock).mockResolvedValue(docAtivo('marketing'));
    (prisma.consentimento.findMany as jest.Mock).mockResolvedValue([evento('marketing', true)]);

    const res = await request(app)
      .post('/api/auth/consentimentos')
      .set('Authorization', `Bearer ${tokenDe()}`)
      .send({ tipo: 'marketing', concedido: true });

    expect(res.status).toBe(200);
    expect(res.body.dados.criado).toBe(false);
    expect(prisma.consentimento.create).not.toHaveBeenCalled();
  });

  it('versão desatualizada enviada pelo cliente → 422 (servidor é autoridade)', async () => {
    (prisma.documentoLegal.findFirst as jest.Mock).mockResolvedValue(docAtivo('marketing', 2));
    (prisma.consentimento.findMany as jest.Mock).mockResolvedValue([]);

    const res = await request(app)
      .post('/api/auth/consentimentos')
      .set('Authorization', `Bearer ${tokenDe()}`)
      .send({ tipo: 'marketing', concedido: true, versao: 1 });

    expect(res.status).toBe(422);
    expect(res.body.mensagem).toContain('desatualizada');
    expect(prisma.consentimento.create).not.toHaveBeenCalled();
  });

  it('tipo desconhecido → 422', async () => {
    (prisma.documentoLegal.findFirst as jest.Mock).mockResolvedValue(null);
    const res = await request(app)
      .post('/api/auth/consentimentos')
      .set('Authorization', `Bearer ${tokenDe()}`)
      .send({ tipo: 'hack', concedido: true });

    expect(res.status).toBe(422);
  });

  it('concedido=false via endpoint de concessão → 422 (revogação tem endpoint próprio)', async () => {
    const res = await request(app)
      .post('/api/auth/consentimentos')
      .set('Authorization', `Bearer ${tokenDe()}`)
      .send({ tipo: 'marketing', concedido: false });

    expect(res.status).toBe(422);
    expect(prisma.consentimento.create).not.toHaveBeenCalled();
  });

  it('usuário inabilitado não pode escrever (exigirHabilitado) → 403', async () => {
    const res = await request(app)
      .post('/api/auth/consentimentos')
      .set('Authorization', `Bearer ${tokenDe({ inhabilitado: true })}`)
      .send({ tipo: 'marketing', concedido: true });

    expect(res.status).toBe(403);
    expect(prisma.consentimento.create).not.toHaveBeenCalled();
  });
});

describe('PER-18 — POST /api/auth/consentimentos/:tipo/revogar', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('revoga marketing: NOVO evento concedido=false; a concessão anterior NÃO é alterada', async () => {
    (prisma.documentoLegal.findFirst as jest.Mock).mockResolvedValue(docAtivo('marketing'));
    (prisma.consentimento.findMany as jest.Mock).mockResolvedValue([evento('marketing', true)]);
    (prisma.consentimento.create as jest.Mock).mockResolvedValue(evento('marketing', false));

    const res = await request(app)
      .post('/api/auth/consentimentos/marketing/revogar')
      .set('Authorization', `Bearer ${tokenDe()}`)
      .send({});

    expect(res.status).toBe(201);
    expect(res.body.dados.criado).toBe(true);
    // Apenas UM create (o evento de revogação); nenhum update/delete do grant
    expect(prisma.consentimento.create).toHaveBeenCalledTimes(1);
    const chamada = (prisma.consentimento.create as jest.Mock).mock.calls[0][0].data;
    expect(chamada.concedido).toBe(false);
    expect(chamada.revogadoEm).toBeTruthy();
    expect(chamada.concedidoEm).toBeUndefined();
    expect(chamada.ipAddress).toBeUndefined();
  });

  it('revogação de documento OBRIGATÓRIO (terms) → 422 (bloqueado até aprovação legal)', async () => {
    (prisma.documentoLegal.findFirst as jest.Mock).mockResolvedValue(docAtivo('terms'));
    (prisma.consentimento.findMany as jest.Mock).mockResolvedValue([evento('terms', true)]);

    const res = await request(app)
      .post('/api/auth/consentimentos/terms/revogar')
      .set('Authorization', `Bearer ${tokenDe()}`);

    expect(res.status).toBe(422);
    expect(res.body.mensagem).toContain('não pode ser revogado');
    expect(prisma.consentimento.create).not.toHaveBeenCalled();
  });

  it('tipo desconhecido → 422', async () => {
    const res = await request(app)
      .post('/api/auth/consentimentos/hack/revogar')
      .set('Authorization', `Bearer ${tokenDe()}`);

    expect(res.status).toBe(422);
  });

  it('revogação já efetuada → idempotente (sem duplicata)', async () => {
    (prisma.documentoLegal.findFirst as jest.Mock).mockResolvedValue(docAtivo('marketing'));
    (prisma.consentimento.findMany as jest.Mock).mockResolvedValue([evento('marketing', false)]);

    const res = await request(app)
      .post('/api/auth/consentimentos/marketing/revogar')
      .set('Authorization', `Bearer ${tokenDe()}`);

    expect(res.status).toBe(200);
    expect(res.body.dados.criado).toBe(false);
    expect(prisma.consentimento.create).not.toHaveBeenCalled();
  });
});

describe('PER-18 — GET /api/auth/consentimentos/export', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('exporta SÓ os dados do titular, SEM senha/hash/tokens e SEM outras pessoas', async () => {
    (prisma.usuario.findUnique as jest.Mock).mockResolvedValue({
      id: 'u-1',
      nomeCompleto: 'Usuário Teste',
      email: 'u1@empresa.com.br',
      cpf: '52998224725',
      telefone: '11999999999',
      tipo: 'colaborador',
      criadoEm: new Date('2026-01-01T00:00:00Z'),
      senhaHash: '$2a$12$segredo-que-nunca-deve-sair',
      empresa: { id: 'emp-1', nome: 'Empresa 1', slug: 'empresa-1' },
    });
    (prisma.registroPonto.findMany as jest.Mock).mockResolvedValue([
      { id: 'rp-1', usuarioId: 'u-1', dataRegistro: new Date('2026-08-01T00:00:00Z'), status: 'verde' },
    ]);
    (prisma.historicoEdicao.findMany as jest.Mock).mockResolvedValue([
      { id: 'he-1', pontoId: 'rp-1', editorId: 'u-1', justificativa: 'correção', dataEdicao: new Date(), snapshotAnterior: {}, snapshotNovo: {} },
    ]);
    (prisma.sessao.findMany as jest.Mock).mockResolvedValue([
      { id: 's-1', tokenType: 'refresh', isActive: true, criadoEm: new Date(), expiraEm: new Date(), token: 'segredo-de-sessao' },
    ]);
    (prisma.consentimento.findMany as jest.Mock).mockResolvedValue([
      evento('terms', true),
      evento('privacy', true),
    ]);

    const res = await request(app)
      .get('/api/auth/consentimentos/export')
      .set('Authorization', `Bearer ${tokenDe({ sub: 'u-1' })}`);

    expect(res.status).toBe(200);
    expect(res.body.sucesso).toBe(true);
    const dados = res.body.dados;
    expect(dados.perfil.email).toBe('u1@empresa.com.br');
    expect(dados.empresa.slug).toBe('empresa-1');
    expect(dados.registrosPonto).toHaveLength(1);
    expect(dados.consentimentos).toHaveLength(2);

    // Proibido: senha/hash, tokens, segredos
    const serialized = JSON.stringify(res.body);
    expect(serialized).not.toContain('senhaHash');
    expect(serialized).not.toContain('$2a$12$');
    expect(serialized).not.toContain('segredo-de-sessao');
    expect(serialized).not.toContain('accessToken');
    expect(serialized).not.toContain('refreshToken');

    // Escopo: TODAS as consultas filtram por usuarioId = sub
    expect(prisma.registroPonto.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ where: { usuarioId: 'u-1' } })
    );
    expect(prisma.historicoEdicao.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ where: { editorId: 'u-1' } })
    );
    expect(prisma.sessao.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ where: { usuarioId: 'u-1' } })
    );
  });
});
