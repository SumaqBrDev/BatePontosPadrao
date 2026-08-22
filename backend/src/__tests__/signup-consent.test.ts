import request from 'supertest';
import bcrypt from 'bcryptjs';
import app from '../server';
import prisma from '../utils/prisma';

/**
 * PER-18 (LGPD) — signup exige consentimento obrigatório válido e persiste a
 * evidência na MESMA transação. Regras do plano (Task 006).
 */

jest.mock('../utils/prisma', () => {
  const txModels = {
    empresa: { create: jest.fn() },
    configuracaoEmpresa: { create: jest.fn() },
    usuario: { create: jest.fn() },
    assinatura: { create: jest.fn() },
    consentimento: { create: jest.fn() },
  };
  return {
    __esModule: true,
    default: {
      usuario: { findFirst: jest.fn(), findUnique: jest.fn() },
      documentoLegal: { findMany: jest.fn() },
      $transaction: jest.fn(async (cb: (tx: typeof txModels) => unknown) => cb(txModels)),
      $disconnect: jest.fn(),
    },
  };
});

const docAtivo = (tipo: string) => ({
  id: `doc-${tipo}`,
  tipo,
  versao: 1,
  hash: 'a'.repeat(64),
  ativo: true,
});

function baseBody(overrides: Record<string, unknown> = {}): Record<string, unknown> {
  return {
    email: 'novo@empresa.com.br',
    nomes: 'Novo Administrador',
    cpf: '52998224725', // CPF válido
    senha: 'Senha1234',
    consentimentos: [
      { tipo: 'terms', concedido: true },
      { tipo: 'privacy', concedido: true },
    ],
    ...overrides,
  };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function getTxModels(): any {
  // Recupera o objeto tx capturado na última chamada de $transaction
  const call = (prisma.$transaction as jest.Mock).mock.calls.at(-1);
  return call ? call[1] : undefined;
}

async function prepararDocs(ativos: string[]) {
  (prisma.documentoLegal.findMany as jest.Mock).mockImplementation(async (args: { where: { tipo: { in: string[] } } }) => {
    return args.where.tipo.in
      .filter((t) => ativos.includes(t))
      .map((t) => docAtivo(t));
  });
}

describe('POST /api/public/solicitar-assinatura com consentimento (LGPD)', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (prisma.usuario.findFirst as jest.Mock).mockResolvedValue(null);
    (prisma.usuario.findUnique as jest.Mock).mockResolvedValue(null);
    (prisma.$transaction as jest.Mock).mockImplementation(async (cb: (tx: unknown) => unknown) => cb(getTxModels()));
  });

  it('consentimento ausente → 422 e nenhum registro criado', async () => {
    await prepararDocs(['terms', 'privacy']);
    const body = baseBody();
    delete body.consentimentos;

    const res = await request(app).post('/api/public/solicitar-assinatura').send(body);

    expect(res.status).toBe(422);
    expect(res.body.codigo).toBe('VALIDATION_ERROR');
    expect(prisma.$transaction).not.toHaveBeenCalled();
  });

  it('terms concedido=false → 422 e nenhum registro criado', async () => {
    await prepararDocs(['terms', 'privacy']);
    const res = await request(app)
      .post('/api/public/solicitar-assinatura')
      .send(baseBody({ consentimentos: [{ tipo: 'terms', concedido: false }, { tipo: 'privacy', concedido: true }] }));

    expect(res.status).toBe(422);
    expect(prisma.$transaction).not.toHaveBeenCalled();
  });

  it('privacy ausente → 422 e nenhum registro criado', async () => {
    await prepararDocs(['terms', 'privacy']);
    const res = await request(app)
      .post('/api/public/solicitar-assinatura')
      .send(baseBody({ consentimentos: [{ tipo: 'terms', concedido: true }] }));

    expect(res.status).toBe(422);
    expect(res.body.mensagem).toContain('Privacidade');
    expect(prisma.$transaction).not.toHaveBeenCalled();
  });

  it('tipo desconhecido → 422', async () => {
    await prepararDocs(['terms', 'privacy']);
    const res = await request(app)
      .post('/api/public/solicitar-assinatura')
      .send(baseBody({ consentimentos: [{ tipo: 'terms', concedido: true }, { tipo: 'privacy', concedido: true }, { tipo: 'hack', concedido: true }] }));

    expect(res.status).toBe(422);
    expect(res.body.mensagem).toContain('desconhecido');
  });

  it('entrada obrigatória duplicada → 422', async () => {
    await prepararDocs(['terms', 'privacy']);
    const res = await request(app)
      .post('/api/public/solicitar-assinatura')
      .send(baseBody({ consentimentos: [{ tipo: 'terms', concedido: true }, { tipo: 'terms', concedido: true }, { tipo: 'privacy', concedido: true }] }));

    expect(res.status).toBe(422);
    expect(res.body.mensagem).toContain('duplicado');
  });

  it('versão desatualizada enviada pelo cliente → 422 (servidor é autoridade)', async () => {
    await prepararDocs(['terms', 'privacy']);
    const res = await request(app)
      .post('/api/public/solicitar-assinatura')
      .send(baseBody({
        consentimentos: [
          { tipo: 'terms', concedido: true, versao: 99 },
          { tipo: 'privacy', concedido: true, versao: 1 },
        ],
      }));

    expect(res.status).toBe(422);
    expect(res.body.mensagem).toContain('desatualizada');
  });

  it('signup válido cria 2 concessões obrigatórias na mesma transação', async () => {
    await prepararDocs(['terms', 'privacy']);
    const txModels = {
      empresa: { create: jest.fn().mockResolvedValue({ id: 'emp-1', nome: 'X' }) },
      configuracaoEmpresa: { create: jest.fn().mockResolvedValue({}) },
      usuario: { create: jest.fn().mockResolvedValue({ id: 'u-1', email: 'novo@empresa.com.br' }) },
      assinatura: { create: jest.fn().mockResolvedValue({}) },
      consentimento: { create: jest.fn().mockResolvedValue({}) },
    };
    (prisma.$transaction as jest.Mock).mockImplementation(async (cb: (tx: typeof txModels) => unknown) => cb(txModels));

    const res = await request(app).post('/api/public/solicitar-assinatura').send(baseBody());

    expect(res.status).toBe(201);
    expect(res.body.sucesso).toBe(true);
    expect(txModels.usuario.create).toHaveBeenCalledWith({
      data: expect.objectContaining({ tipo: 'administrador', trocarSenha: false }),
    });
    expect(txModels.consentimento.create).toHaveBeenCalledTimes(2);
    const chamadas: Array<{ finalidade: string; origem: string; concedido: boolean; concedidoEm: Date; ipAddress?: string; userAgent?: string }> =
      txModels.consentimento.create.mock.calls.map((c: Array<{ data: typeof chamadas[number] }>) => c[0].data);
    expect(chamadas.map((c) => c.finalidade).sort()).toEqual(['service', 'service_privacy']);
    for (const c of chamadas) {
      expect(c.origem).toBe('signup');
      expect(c.concedido).toBe(true);
      expect(c.concedidoEm).toBeTruthy();
      expect(c.ipAddress).toBeUndefined();
      expect(c.userAgent).toBeUndefined();
    }
  });

  it('marketing opcional recusado não bloqueia o signup', async () => {
    await prepararDocs(['terms', 'privacy', 'cookies', 'marketing']);
    const txModels = {
      empresa: { create: jest.fn().mockResolvedValue({ id: 'emp-1', nome: 'X' }) },
      configuracaoEmpresa: { create: jest.fn().mockResolvedValue({}) },
      usuario: { create: jest.fn().mockResolvedValue({ id: 'u-1' }) },
      assinatura: { create: jest.fn().mockResolvedValue({}) },
      consentimento: { create: jest.fn().mockResolvedValue({}) },
    };
    (prisma.$transaction as jest.Mock).mockImplementation(async (cb: (tx: typeof txModels) => unknown) => cb(txModels));

    const res = await request(app)
      .post('/api/public/solicitar-assinatura')
      .send(baseBody({
        consentimentos: [
          { tipo: 'terms', concedido: true },
          { tipo: 'privacy', concedido: true },
          { tipo: 'marketing', concedido: false },
        ],
      }));

    expect(res.status).toBe(201);
    expect(txModels.consentimento.create).toHaveBeenCalledTimes(2); // só obrigatórios
  });

  it('opcionais recusados SEM documento ativo não bloqueiam o signup (cenário de produção: só terms/privacy/cookies publicados)', async () => {
    // Produção publica apenas terms/privacy/cookies; marketing e newsletter
    // não possuem documento ativo. Recusa de opcional não gera evento no
    // ledger de consentimento → não pode exigir documento publicado.
    await prepararDocs(['terms', 'privacy', 'cookies']);
    const txModels = {
      empresa: { create: jest.fn().mockResolvedValue({ id: 'emp-1', nome: 'X' }) },
      configuracaoEmpresa: { create: jest.fn().mockResolvedValue({}) },
      usuario: { create: jest.fn().mockResolvedValue({ id: 'u-1' }) },
      assinatura: { create: jest.fn().mockResolvedValue({}) },
      consentimento: { create: jest.fn().mockResolvedValue({}) },
    };
    (prisma.$transaction as jest.Mock).mockImplementation(async (cb: (tx: typeof txModels) => unknown) => cb(txModels));

    const res = await request(app)
      .post('/api/public/solicitar-assinatura')
      .send(baseBody({
        consentimentos: [
          { tipo: 'terms', concedido: true },
          { tipo: 'privacy', concedido: true },
          { tipo: 'cookies', concedido: false },
          { tipo: 'marketing', concedido: false },
          { tipo: 'newsletter', concedido: false },
        ],
      }));

    expect(res.status).toBe(201);
    expect(res.body.sucesso).toBe(true);
    // Apenas as concessões obrigatórias geram evento no ledger.
    expect(txModels.consentimento.create).toHaveBeenCalledTimes(2);
  });

  it('marketing opcional concedido SEM documento ativo → 422 (concessão exige base verificável)', async () => {
    await prepararDocs(['terms', 'privacy']); // marketing sem documento ativo
    const res = await request(app)
      .post('/api/public/solicitar-assinatura')
      .send(baseBody({
        consentimentos: [
          { tipo: 'terms', concedido: true },
          { tipo: 'privacy', concedido: true },
          { tipo: 'marketing', concedido: true },
        ],
      }));

    expect(res.status).toBe(422);
    expect(res.body.mensagem).toContain('não está disponível');
  });

  it('marketing opcional aceito cria evento próprio', async () => {
    await prepararDocs(['terms', 'privacy', 'marketing']);
    const txModels = {
      empresa: { create: jest.fn().mockResolvedValue({ id: 'emp-1', nome: 'X' }) },
      configuracaoEmpresa: { create: jest.fn().mockResolvedValue({}) },
      usuario: { create: jest.fn().mockResolvedValue({ id: 'u-1' }) },
      assinatura: { create: jest.fn().mockResolvedValue({}) },
      consentimento: { create: jest.fn().mockResolvedValue({}) },
    };
    (prisma.$transaction as jest.Mock).mockImplementation(async (cb: (tx: typeof txModels) => unknown) => cb(txModels));

    const res = await request(app)
      .post('/api/public/solicitar-assinatura')
      .send(baseBody({
        consentimentos: [
          { tipo: 'terms', concedido: true },
          { tipo: 'privacy', concedido: true },
          { tipo: 'marketing', concedido: true },
        ],
      }));

    expect(res.status).toBe(201);
    expect(txModels.consentimento.create).toHaveBeenCalledTimes(3);
    const finalidades = txModels.consentimento.create.mock.calls.map((c: { data: { finalidade: string } }[]) => c[0].data.finalidade);
    expect(finalidades).toContain('marketing');
  });

  it('falha na transação → erro 500 e nenhuma resposta de sucesso (rollback atômico)', async () => {
    await prepararDocs(['terms', 'privacy']);
    (prisma.$transaction as jest.Mock).mockRejectedValue(new Error('falha simulada'));

    const res = await request(app).post('/api/public/solicitar-assinatura').send(baseBody());

    expect(res.status).toBe(500);
    expect(res.body.sucesso).toBe(false);
  });

  it('mantém comportamento existente: e-mail duplicado → 409', async () => {
    (prisma.usuario.findFirst as jest.Mock).mockResolvedValue({ id: 'outro', email: 'novo@empresa.com.br' });
    const res = await request(app).post('/api/public/solicitar-assinatura').send(baseBody());
    expect(res.status).toBe(409);
    expect(res.body.codigo).toBe('CONFLICT');
  });
});
