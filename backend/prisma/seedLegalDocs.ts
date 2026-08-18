/**
 * Registro versionado de documentos legais — LGPD (PER-18)
 * ─────────────────────────────────────────────────────────
 * Fonte de verdade: tabela `tb_documentos_legais` (modelo `DocumentoLegal`).
 *
 * ESTADO ATUAL: DESENVOLVIMENTO BLOQUEADO POR APROVAÇÃO LEGAL/DPO.
 * Os conteúdos abaixo são PLACEHOLDERS de desenvolvimento, explicitamente
 * marcados, e NÃO são texto legal definitivo. Nenhuma liberação em produção
 * pode ocorrer com estes conteúdos (ver `docs/legal-approval-record.md`).
 *
 * Regras de integridade:
 * - O hash é SHA-256 do conteúdo EXATO armazenado em `conteudoMd`.
 * - Idempotente: chave (tipo, versao). Re-execução não duplica.
 * - Conteúdo alterado para a MESMA (tipo, versao) → erro fatal (nunca
 *   sobrescrever histórico). Alteração real exige nova versão.
 */
import * as crypto from 'crypto';
import type { PrismaClient } from '@prisma/client';

const BANNER = `> **⚠️ PLACEHOLDER DE DESENVOLVIMENTO — AGUARDANDO APROVAÇÃO LEGAL/DPO.**
> Este texto NÃO é um documento legal definitivo. Ele existe apenas para que a
> engenharia possa validar o fluxo (PER-18). O conteúdo aprovado substituirá
> esta versão por uma NOVA versão do documento (nunca por edição desta).
> Contato de privacidade (placeholder): privacidade@batepontos.com.br
`;

function placeholder(titulo: string, secoes: { titulo: string; nota: string }[]): string {
  const secoesMd = secoes
    .map(
      (s) => `## ${s.titulo}\n\n${s.nota}\n\n_[Redigir com o jurídico/DPO.]_\n`
    )
    .join('\n');
  return `${BANNER}\n# ${titulo}\n\n${secoesMd}`;
}

export interface DocumentoLegalSeed {
  tipo: string;
  slug: string;
  versao: number;
  titulo: string;
  conteudoMd: string;
  vigenteDesde: Date;
}

/** SHA-256 do conteúdo EXATO (hex, 64 chars). */
export function sha256(conteudo: string): string {
  return crypto.createHash('sha256').update(conteudo, 'utf8').digest('hex');
}

/** Conteúdos placeholder de desenvolvimento — substituir por versões aprovadas. */
export function documentosLegaisDev(): DocumentoLegalSeed[] {
  const vigenteDesde = new Date('2026-08-17T00:00:00.000Z');
  return [
    {
      tipo: 'terms',
      slug: 'termos',
      versao: 1,
      titulo: 'Termos de Serviço',
      conteudoMd: placeholder('Termos de Serviço — BatePontos', [
        { titulo: '1. Objeto e aceitação', nota: '[PENDENTE APROVAÇÃO LEGAL/DPO] Descrever o serviço de controle de ponto e a aceitação dos termos.' },
        { titulo: '2. Cadastro e conta', nota: '[PENDENTE APROVAÇÃO LEGAL/DPO] Descrever responsabilidades do titular da conta e do empregador.' },
        { titulo: '3. Obrigações das partes', nota: '[PENDENTE APROVAÇÃO LEGAL/DPO] Obrigações do cliente e do fornecedor.' },
        { titulo: '4. Uso aceitável e restrições', nota: '[PENDENTE APROVAÇÃO LEGAL/DPO] Usos permitidos e proibidos do serviço.' },
        { titulo: '5. Contratos de trabalho e dados de empregados', nota: '[PENDENTE APROVAÇÃO LEGAL/DPO] Papel do cliente como controlador dos dados de seus empregados.' },
        { titulo: '6. Propriedade intelectual', nota: '[PENDENTE APROVAÇÃO LEGAL/DPO] Direitos sobre o software e conteúdos.' },
        { titulo: '7. Limitação de responsabilidade', nota: '[PENDENTE APROVAÇÃO LEGAL/DPO] Limites e exclusões de responsabilidade.' },
        { titulo: '8. Rescisão', nota: '[PENDENTE APROVAÇÃO LEGAL/DPO] Condições de encerramento da conta e efeitos.' },
        { titulo: '9. Foro e legislação aplicável', nota: '[PENDENTE APROVAÇÃO LEGAL/DPO] Foro e lei aplicável.' },
      ]),
      vigenteDesde,
    },
    {
      tipo: 'privacy',
      slug: 'privacidade',
      versao: 1,
      titulo: 'Política de Privacidade',
      conteudoMd: placeholder('Política de Privacidade — BatePontos', [
        { titulo: '1. Controlador', nota: '[PENDENTE APROVAÇÃO LEGAL/DPO] Identificar o controlador (nome legal).' },
        { titulo: '2. Dados coletados', nota: '[PENDENTE APROVAÇÃO LEGAL/DPO] Listar as categorias de dados do inventário (docs/privacy-data-inventory.md).' },
        { titulo: '3. Finalidades e bases legais', nota: '[PENDENTE APROVAÇÃO LEGAL/DPO] Reproduzir a matriz de finalidades/bases aprovada.' },
        { titulo: '4. Compartilhamento', nota: '[PENDENTE APROVAÇÃO LEGAL/DPO] Provedores (hospedagem, pagamento, banco) e transferências.' },
        { titulo: '5. Retenção e eliminação', nota: '[PENDENTE APROVAÇÃO LEGAL/DPO] Prazos de retenção e procedimento de eliminação/anonimização.' },
        { titulo: '6. Direitos do titular', nota: '[PENDENTE APROVAÇÃO LEGAL/DPO] Acesso, correção, portabilidade, revogação de consentimento, oposição.' },
        { titulo: '7. Segurança', nota: '[PENDENTE APROVAÇÃO LEGAL/DPO] Medidas técnicas e organizacionais.' },
        { titulo: '8. Contato do DPO', nota: '[PENDENTE APROVAÇÃO LEGAL/DPO] Caminho de contato e escalada.' },
      ]),
      vigenteDesde,
    },
    {
      tipo: 'cookies',
      slug: 'cookies',
      versao: 1,
      titulo: 'Política de Cookies',
      conteudoMd: placeholder('Política de Cookies — BatePontos', [
        { titulo: '1. O que são cookies', nota: '[PENDENTE APROVAÇÃO LEGAL/DPO] Explicação geral sobre cookies e armazenamento local.' },
        { titulo: '2. Cookies utilizados', nota: 'Estado atual (2026-08-17): o sistema NÃO utiliza cookies não essenciais nem scripts de terceiros. O mecanismo de preferências existe, mas nenhum provedor opcional está integrado.' },
        { titulo: '3. Gerenciamento de preferências', nota: '[PENDENTE APROVAÇÃO LEGAL/DPO] Como o usuário altera as preferências (Central de Privacidade).' },
      ]),
      vigenteDesde,
    },
  ];
}

export interface SeedLegalDocsResult {
  criados: number;
  existentes: number;
}

/**
 * Seed idempotente dos documentos legais.
 * - Chave de lookup: (tipo, versao).
 * - Mesma chave + mesmo hash → skip (existentes++).
 * - Mesma chave + hash DIFERENTE → erro fatal (histórico nunca é reescrito).
 */
export async function seedLegalDocs(
  prisma: Pick<PrismaClient, 'documentoLegal'>
): Promise<SeedLegalDocsResult> {
  const documentos = documentosLegaisDev();
  let criados = 0;
  let existentes = 0;

  for (const doc of documentos) {
    const hash = sha256(doc.conteudoMd);

    const existente = await prisma.documentoLegal.findUnique({
      where: { tipo_versao: { tipo: doc.tipo, versao: doc.versao } },
    });

    if (existente) {
      if (existente.hash !== hash) {
        throw new Error(
          `[seedLegalDocs] CONFLITO: (tipo=${doc.tipo}, versao=${doc.versao}) já existe ` +
            `com hash diferente. Nunca reescreva um documento publicado — crie uma nova versão.`
        );
      }
      existentes += 1;
      continue;
    }

    await prisma.documentoLegal.create({
      data: {
        tipo: doc.tipo,
        slug: doc.slug,
        versao: doc.versao,
        titulo: doc.titulo,
        conteudoMd: doc.conteudoMd,
        hash,
        vigenteDesde: doc.vigenteDesde,
        ativo: true,
      },
    });
    criados += 1;
  }

  return { criados, existentes };
}
