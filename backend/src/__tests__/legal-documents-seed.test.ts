import {
  documentosLegaisDev,
  sha256,
  seedLegalDocs,
} from '../../prisma/seedLegalDocs';

/**
 * PER-18 (LGPD) — contrato do registro versionado de documentos legais.
 * Testa o módulo de seed com um cliente Prisma fake (sem banco).
 */
describe('documentosLegaisDev', () => {
  it('expõe os três documentos obrigatórios na primeira versão', () => {
    const docs = documentosLegaisDev();
    expect(docs.map((d) => d.tipo).sort()).toEqual(['cookies', 'privacy', 'terms']);
    for (const doc of docs) {
      expect(doc.versao).toBe(1);
      expect(doc.titulo).toBeTruthy();
      expect(doc.conteudoMd.length).toBeGreaterThan(50);
    }
  });

  it('todo conteúdo placeholder declara o status de desenvolvimento', () => {
    for (const doc of documentosLegaisDev()) {
      expect(doc.conteudoMd).toContain('PLACEHOLDER DE DESENVOLVIMENTO');
      expect(doc.conteudoMd).toContain('AGUARDANDO APROVAÇÃO LEGAL/DPO');
    }
  });

  it('hash SHA-256 é determinístico e de 64 chars', () => {
    const doc = documentosLegaisDev()[0];
    expect(sha256(doc.conteudoMd)).toMatch(/^[a-f0-9]{64}$/);
    expect(sha256(doc.conteudoMd)).toBe(sha256(doc.conteudoMd));
    expect(sha256(doc.conteudoMd)).not.toBe(sha256(doc.conteudoMd + 'x'));
  });
});

describe('seedLegalDocs', () => {
  const documentos = documentosLegaisDev();

  function criarClienteFake(existentes: Record<string, { hash: string }> = {}) {
    const criados: unknown[] = [];
    const create = jest.fn(async (args: { data: { tipo: string; versao: number; hash: string } }) => {
      criados.push(args.data);
      return args.data;
    });
    const findUnique = jest.fn(async ({ where }: { where: { tipo_versao: { tipo: string; versao: number } } }) => {
      const key = `${where.tipo_versao.tipo}:${where.tipo_versao.versao}`;
      return existentes[key] ?? null;
    });
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return { prisma: { documentoLegal: { findUnique, create } } as any, findUnique, create, criados };
  }

  it('primeira execução cria todos os documentos com hash correto', async () => {
    const { prisma, create, criados } = criarClienteFake();
    const res = await seedLegalDocs(prisma);
    expect(res.criados).toBe(documentos.length);
    expect(res.existentes).toBe(0);
    expect(create).toHaveBeenCalledTimes(documentos.length);
    for (const data of criados as Array<{ tipo: string; conteudoMd: string; hash: string }>) {
      expect(data.hash).toBe(sha256(data.conteudoMd));
    }
  });

  it('re-execução é idempotente: nenhum insert duplicado', async () => {
    const existentes: Record<string, { hash: string }> = {};
    for (const doc of documentos) {
      existentes[`${doc.tipo}:${doc.versao}`] = { hash: sha256(doc.conteudoMd) };
    }
    const { prisma, create } = criarClienteFake(existentes);
    const res = await seedLegalDocs(prisma);
    expect(res.criados).toBe(0);
    expect(res.existentes).toBe(documentos.length);
    expect(create).not.toHaveBeenCalled();
  });

  it('mesma (tipo, versao) com hash diferente falha em vez de reescrever histórico', async () => {
    const { prisma } = criarClienteFake({
      'terms:1': { hash: 'a'.repeat(64) }, // hash divergente
    });
    await expect(seedLegalDocs(prisma)).rejects.toThrow(/nunca reescreva/i);
  });
});
