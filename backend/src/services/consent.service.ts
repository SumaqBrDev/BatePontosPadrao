import prisma from '../utils/prisma';
import { ValidationError } from '../utils/errors';
import {
  TIPOS_OBRIGATORIOS,
  FINALIDADE_POR_TIPO,
  BASE_LEGAL_POR_FINALIDADE,
  FINALIDADES_REVOGAVEIS,
  isTipoDocumento,
  ROTULO_POR_TIPO,
} from '../utils/legalDocs';

/**
 * PER-18 (LGPD) — serviço de consentimento.
 *
 * Regras centrais (plano, seções 5.1/6.2):
 * - O servidor é a única fonte de verdade da versão vigente do documento
 *   (`tb_documentos_legais`). O cliente envia apenas intenção (tipo).
 * - Concessão e revogação são eventos SEPARADOS e IMUTÁVEIS: sempre `create`,
 *   nunca `update`/`delete` de histórico.
 * - Estado atual = último evento por (usuarioId, finalidade).
 * - Concessão idempotente: mesmo documento ativo já concedido → nenhum evento
 *   duplicado é criado.
 * - Revogação de finalidade obrigatória (service/service_privacy) é bloqueada
 *   até aprovação legal de fluxo de encerramento de conta.
 * - ipAddress/userAgent NÃO são populados (decisão Fase 0: aguarda DPO).
 */

export interface EventoConsentimento {
  id: string;
  tipo: string;
  versao: number;
  titulo: string;
  hash: string;
  finalidade: string;
  baseLegal: string;
  concedido: boolean;
  concedidoEm: Date | null;
  revogadoEm: Date | null;
  origem: string;
  locale: string;
  criadoEm: Date;
}

/** Resolve a versão ATIVA de um tipo no servidor. Lança 422 se indisponível. */
export async function resolverDocumentoAtivo(tipo: string): Promise<{ id: string; versao: number; titulo: string; hash: string }> {
  if (!isTipoDocumento(tipo)) {
    throw new ValidationError(`Tipo de consentimento desconhecido: ${tipo}.`);
  }
  const doc = await prisma.documentoLegal.findFirst({
    where: { tipo, ativo: true },
    orderBy: { versao: 'desc' },
    select: { id: true, versao: true, titulo: true, hash: true },
  });
  if (!doc) {
    throw new ValidationError(
      `Documento "${tipo}" não está disponível no momento. Tente novamente mais tarde.`
    );
  }
  return doc;
}

/** Último evento por finalidade (estado atual derivado). */
export async function obterUltimosEventos(usuarioId: string): Promise<Map<string, EventoConsentimento>> {
  const eventos = await prisma.consentimento.findMany({
    where: { usuarioId },
    include: {
      documento: { select: { tipo: true, versao: true, titulo: true, hash: true } },
    },
    orderBy: { criadoEm: 'desc' },
  });

  const porFinalidade = new Map<string, EventoConsentimento>();
  for (const e of eventos) {
    if (porFinalidade.has(e.finalidade)) continue; // primeiro = mais recente
    porFinalidade.set(e.finalidade, {
      id: e.id,
      tipo: e.documento.tipo,
      versao: e.documento.versao,
      titulo: e.documento.titulo,
      hash: e.documento.hash,
      finalidade: e.finalidade,
      baseLegal: e.baseLegal,
      concedido: e.concedido,
      concedidoEm: e.concedidoEm,
      revogadoEm: e.revogadoEm,
      origem: e.origem,
      locale: e.locale,
      criadoEm: e.criadoEm,
    });
  }
  return porFinalidade;
}

export interface StatusConsentimento {
  consentimentoObrigatorioPendente: boolean;
  obrigatoriosPendentes: Array<{ tipo: string; versao: number; titulo: string }>;
  estadoPorFinalidade: Record<string, EventoConsentimento | null>;
}

/**
 * Status atual para o gate de re-consentimento. Um usuário está pendente
 * quando existe uma versão ATIVA de documento obrigatório sem evento de
 * concessão vigente para AQUELA versão (mesma finalidade + mesmo documento).
 */
export async function obterStatusConsentimento(usuarioId: string): Promise<StatusConsentimento> {
  const [ativos, ultimos] = await Promise.all([
    prisma.documentoLegal.findMany({
      where: { tipo: { in: [...TIPOS_OBRIGATORIOS] }, ativo: true },
      orderBy: { versao: 'desc' },
    }),
    obterUltimosEventos(usuarioId),
  ]);

  const pendentes: Array<{ tipo: string; versao: number; titulo: string }> = [];
  for (const doc of ativos) {
    const finalidade = FINALIDADE_POR_TIPO[doc.tipo as keyof typeof FINALIDADE_POR_TIPO];
    const ultimo = ultimos.get(finalidade);
    const vigente = ultimo && ultimo.concedido === true && ultimo.versao === doc.versao;
    if (!vigente) {
      pendentes.push({ tipo: doc.tipo, versao: doc.versao, titulo: doc.titulo });
    }
  }

  const estadoPorFinalidade: Record<string, EventoConsentimento | null> = {};
  for (const finalidade of Array.from(ultimos.keys())) {
    estadoPorFinalidade[finalidade] = ultimos.get(finalidade) ?? null;
  }

  return {
    consentimentoObrigatorioPendente: pendentes.length > 0,
    obrigatoriosPendentes: pendentes,
    estadoPorFinalidade,
  };
}

export interface ResultadoConcessao {
  evento: EventoConsentimento;
  criado: boolean;
}

/**
 * Concessão de consentimento (signup já cria na própria transação; aqui é o
 * fluxo autenticado: settings/re-consentimento).
 * - `versao` enviada pelo cliente é intenção: se divergir da vigente → 422.
 * - Idempotente: já concedido para o MESMO documento ativo → retorna estado,
 *   sem criar evento duplicado.
 */
export async function concederConsentimento(
  usuarioId: string,
  tipo: string,
  versaoIntencao: number | undefined,
  origem: string,
  locale: string
): Promise<ResultadoConcessao> {
  const doc = await resolverDocumentoAtivo(tipo);
  if (versaoIntencao !== undefined && versaoIntencao !== doc.versao) {
    throw new ValidationError(
      `Versão desatualizada para "${tipo}". Recarregue a página e tente novamente.`
    );
  }

  const finalidade = FINALIDADE_POR_TIPO[tipo as keyof typeof FINALIDADE_POR_TIPO];
  const ultimo = (await obterUltimosEventos(usuarioId)).get(finalidade);

  if (ultimo && ultimo.concedido === true && ultimo.versao === doc.versao) {
    return { evento: ultimo, criado: false }; // idempotente — sem evento duplicado
  }

  const criado = await prisma.consentimento.create({
    data: {
      usuarioId,
      documentoId: doc.id,
      finalidade,
      baseLegal: BASE_LEGAL_POR_FINALIDADE[finalidade] ?? 'aguardando_dpo',
      concedido: true,
      concedidoEm: new Date(),
      origem,
      locale,
      // ipAddress / userAgent: NULL até aprovação legal explícita (Fase 0)
    },
    include: {
      documento: { select: { tipo: true, versao: true, titulo: true, hash: true } },
    },
  });

  return {
    evento: {
      id: criado.id,
      tipo: criado.documento.tipo,
      versao: criado.documento.versao,
      titulo: criado.documento.titulo,
      hash: criado.documento.hash,
      finalidade: criado.finalidade,
      baseLegal: criado.baseLegal,
      concedido: criado.concedido,
      concedidoEm: criado.concedidoEm,
      revogadoEm: criado.revogadoEm,
      origem: criado.origem,
      locale: criado.locale,
      criadoEm: criado.criadoEm,
    },
    criado: true,
  };
}

export interface ResultadoRevogacao {
  evento: EventoConsentimento;
  criado: boolean;
}

/**
 * Revogação — NOVO evento com concedido = false. NUNCA altera a concessão
 * anterior. Somente finalidades opcionais (marketing, newsletter, analytics).
 */
export async function revogarConsentimento(
  usuarioId: string,
  tipo: string,
  origem: string,
  locale: string
): Promise<ResultadoRevogacao> {
  if (!isTipoDocumento(tipo)) {
    throw new ValidationError(`Tipo de consentimento desconhecido: ${tipo}.`);
  }

  const finalidade = FINALIDADE_POR_TIPO[tipo];
  if (!FINALIDADES_REVOGAVEIS.has(finalidade)) {
    throw new ValidationError(
      `O documento "${ROTULO_POR_TIPO[tipo]}" é necessário para operar a conta e não pode ser revogado por aqui. ` +
        'Para encerrar sua conta, contate o suporte.'
    );
  }

  const doc = await resolverDocumentoAtivo(tipo);
  const ultimo = (await obterUltimosEventos(usuarioId)).get(finalidade);

  // Idempotente: já revogado (último evento com concedido=false) → sem duplicata.
  if (ultimo && ultimo.concedido === false) {
    return { evento: ultimo, criado: false };
  }

  const criado = await prisma.consentimento.create({
    data: {
      usuarioId,
      documentoId: doc.id,
      finalidade,
      baseLegal: BASE_LEGAL_POR_FINALIDADE[finalidade] ?? 'aguardando_dpo',
      concedido: false,
      revogadoEm: new Date(),
      origem,
      locale,
      // ipAddress / userAgent: NULL até aprovação legal explícita (Fase 0)
    },
    include: {
      documento: { select: { tipo: true, versao: true, titulo: true, hash: true } },
    },
  });

  return {
    evento: {
      id: criado.id,
      tipo: criado.documento.tipo,
      versao: criado.documento.versao,
      titulo: criado.documento.titulo,
      hash: criado.documento.hash,
      finalidade: criado.finalidade,
      baseLegal: criado.baseLegal,
      concedido: criado.concedido,
      concedidoEm: criado.concedidoEm,
      revogadoEm: criado.revogadoEm,
      origem: criado.origem,
      locale: criado.locale,
      criadoEm: criado.criadoEm,
    },
    criado: true,
  };
}
