import {
  documentosLegaisDev,
  documentosLegaisMvp,
  sha256,
  seedLegalDocs,
  seedLegalDocsMvp,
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
    const updateMany = jest.fn(async () => ({ count: 0 }));
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return { prisma: { documentoLegal: { findUnique, create, updateMany } } as any, findUnique, create, criados };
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

describe('documentosLegaisMvp (v2 — conteúdo MVP para teste de usuário)', () => {
  it('expõe os três documentos obrigatórios na versão 2, sem mutar a v1', () => {
    const docs = documentosLegaisMvp();
    expect(docs.map((d) => d.tipo).sort()).toEqual(['cookies', 'privacy', 'terms']);
    for (const doc of docs) {
      expect(doc.versao).toBe(2);
      expect(doc.titulo).toBeTruthy();
      expect(doc.conteudoMd.length).toBeGreaterThan(500);
    }
    // v1 continua imutável e separada
    expect(documentosLegaisDev().every((d) => d.versao === 1)).toBe(true);
  });

  it('traz dados reais do controlador e o canal único de contato', () => {
    const docs = documentosLegaisMvp();
    for (const doc of docs) {
      expect(doc.conteudoMd).toContain('StratAI Consulting');
      expect(doc.conteudoMd).toContain('59.686.098/0001-25');
      expect(doc.conteudoMd).toContain('stratai-consulting@outlook.com');
    }
    const privacidade = docs.find((d) => d.tipo === 'privacy')!;
    expect(privacidade.conteudoMd).toContain('Rua Bruno Fiedler 101');
    expect(privacidade.conteudoMd).toContain('(48) 99183-8582');
  });

  it('declara status de revisão pendente e não usa boilerplate de engenharia', () => {
    for (const doc of documentosLegaisMvp()) {
      expect(doc.conteudoMd).toContain('MVP — revisão jurídica pendente');
      expect(doc.conteudoMd).not.toContain('PLACEHOLDER DE DESENVOLVIMENTO');
      expect(doc.conteudoMd).not.toContain('[Redigir com o jurídico/DPO.]');
      // Aviso de pendência presente, sem CLAIM de conformidade/certificação
      expect(doc.conteudoMd).toContain('parecer jurídico');
      expect(doc.conteudoMd).not.toMatch(/100% conform|LGPD-proof|legalmente garantid/i);
    }
  });

  it('cobre os requisitos mínimos de MVP: retenção, bases legais, DPA, transferências, SLA e menores', () => {
    const termos = documentosLegaisMvp().find((d) => d.tipo === 'terms')!.conteudoMd;
    const privacidade = documentosLegaisMvp().find((d) => d.tipo === 'privacy')!.conteudoMd;
    expect(termos).toContain('melhores esforços');
    expect(termos).toContain('Não há SLA');
    expect(termos).toContain('menor de idade');
    expect(termos).toContain('Pomerode/SC');
    expect(termos).toContain('30 dias');
    expect(termos).toContain('R$ 450,00');
    expect(termos).toContain('R$ 5.100,00');
    expect(privacidade).toContain('aws-sa-east-1');
    expect(privacidade).toContain('Stripe');
    expect(privacidade).toContain('DPA');
    expect(privacidade).toContain('Art. 7º, V');
    expect(privacidade).toContain('Art. 7º, I');
  });

  it('hash SHA-256 determinístico de 64 chars para o conteúdo MVP', () => {
    for (const doc of documentosLegaisMvp()) {
      expect(sha256(doc.conteudoMd)).toMatch(/^[a-f0-9]{64}$/);
      expect(sha256(doc.conteudoMd)).toBe(sha256(doc.conteudoMd));
    }
  });
});

describe('seedLegalDocsMvp', () => {
  const documentos = documentosLegaisMvp();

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
    const updateMany = jest.fn(async () => ({ count: 0 }));
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return { prisma: { documentoLegal: { findUnique, create, updateMany } } as any, findUnique, create, criados };
  }

  it('primeira execução cria as versões v2 com hash correto', async () => {
    const { prisma, create, criados } = criarClienteFake();
    const res = await seedLegalDocsMvp(prisma);
    expect(res.criados).toBe(documentos.length);
    expect(res.existentes).toBe(0);
    expect(create).toHaveBeenCalledTimes(documentos.length);
    for (const data of criados as Array<{ tipo: string; versao: number; conteudoMd: string; hash: string }>) {
      expect(data.versao).toBe(2);
      expect(data.hash).toBe(sha256(data.conteudoMd));
    }
  });

  it('re-execução é idempotente e não duplica nem toca a v1', async () => {
    const existentes: Record<string, { hash: string }> = {};
    for (const doc of documentos) {
      existentes[`${doc.tipo}:${doc.versao}`] = { hash: sha256(doc.conteudoMd) };
    }
    const { prisma, create } = criarClienteFake(existentes);
    const res = await seedLegalDocsMvp(prisma);
    expect(res.criados).toBe(0);
    expect(res.existentes).toBe(documentos.length);
    expect(create).not.toHaveBeenCalled();
  });

  it('v2 com hash diferente da versão já seedada falha em vez de reescrever', async () => {
    const { prisma } = criarClienteFake({
      'privacy:2': { hash: 'b'.repeat(64) }, // hash divergente na v2
    });
    await expect(seedLegalDocsMvp(prisma)).rejects.toThrow(/nunca reescreva/i);
  });
});
