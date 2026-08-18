import request from 'supertest';
import app from '../server';
import prisma from '../utils/prisma';

jest.mock('../utils/prisma', () => ({
  __esModule: true,
  default: {
    documentoLegal: {
      findMany: jest.fn(),
      findFirst: jest.fn(),
    },
    $disconnect: jest.fn(),
  },
}));

/** Simula o comportamento do Prisma: aplica `select` na resposta. */
function aplicarSelect<T extends Record<string, unknown>>(linha: T, args: { select?: Record<string, boolean> }): T {
  if (!args.select) return linha;
  const out: Record<string, unknown> = {};
  for (const campo of Object.keys(args.select)) {
    if (campo in linha) out[campo] = linha[campo];
  }
  return out as T;
}

const docAtivo = {
  id: 'doc-1',
  tipo: 'terms',
  slug: 'termos',
  versao: 1,
  titulo: 'Termos de Serviço',
  conteudoMd: '# Termos placeholder',
  hash: 'a'.repeat(64),
  vigenteDesde: new Date('2026-08-17T00:00:00.000Z'),
  ativo: true,
  criadoEm: new Date('2026-08-17T00:00:00.000Z'),
};

describe('GET /api/public/legal-docs (PER-18)', () => {
  beforeEach(() => jest.clearAllMocks());

  it('retorna apenas as versões ativas com tipo, versão e hash', async () => {
    (prisma.documentoLegal.findMany as jest.Mock).mockImplementation(async (args: { select?: Record<string, boolean> }) =>
      [aplicarSelect(docAtivo, args)]
    );

    const res = await request(app).get('/api/public/legal-docs');

    expect(res.status).toBe(200);
    expect(res.body.sucesso).toBe(true);
    expect(res.body.dados).toHaveLength(1);
    expect(res.body.dados[0]).toMatchObject({
      tipo: 'terms',
      slug: 'termos',
      versao: 1,
      titulo: 'Termos de Serviço',
      hash: 'a'.repeat(64),
    });
    expect(res.body.dados[0]).not.toHaveProperty('id');
    expect(res.body.dados[0]).not.toHaveProperty('criadoEm');
    expect(prisma.documentoLegal.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ where: expect.objectContaining({ ativo: true }) })
    );
  });

  it('não exige autenticação (rota pública)', async () => {
    (prisma.documentoLegal.findMany as jest.Mock).mockResolvedValue([docAtivo]);
    const res = await request(app).get('/api/public/legal-docs');
    expect(res.status).toBe(200);
  });

  it('GET /api/public/legal-docs/:tipo retorna o documento vigente', async () => {
    (prisma.documentoLegal.findFirst as jest.Mock).mockResolvedValue(docAtivo);

    const res = await request(app).get('/api/public/legal-docs/terms');

    expect(res.status).toBe(200);
    expect(res.body.sucesso).toBe(true);
    expect(res.body.dados).toMatchObject({
      tipo: 'terms',
      versao: 1,
      conteudoMd: '# Termos placeholder',
      hash: 'a'.repeat(64),
    });
    expect(prisma.documentoLegal.findFirst).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({ tipo: 'terms', ativo: true }),
      })
    );
  });

  it('tipo desconhecido retorna 404 com envelope padrão', async () => {
    (prisma.documentoLegal.findFirst as jest.Mock).mockResolvedValue(null);

    const res = await request(app).get('/api/public/legal-docs/nao-existe');

    expect(res.status).toBe(404);
    expect(res.body.sucesso).toBe(false);
    expect(res.body.codigo).toBe('NOT_FOUND');
    expect(prisma.documentoLegal.findFirst).not.toHaveBeenCalled();
  });

  it('tipo conhecido sem versão ativa retorna 404', async () => {
    (prisma.documentoLegal.findFirst as jest.Mock).mockResolvedValue(null);

    const res = await request(app).get('/api/public/legal-docs/cookies');

    expect(res.status).toBe(404);
    expect(res.body.codigo).toBe('NOT_FOUND');
  });

  it('nunca retorna versão inativa como corrente', async () => {
    (prisma.documentoLegal.findFirst as jest.Mock).mockResolvedValue(null); // sem ativa

    const res = await request(app).get('/api/public/legal-docs/terms');
    expect(res.status).toBe(404);
  });
});
