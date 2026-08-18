/**
 * PER-18 (LGPD) — tipos compartilhados de consentimento (frontend).
 * Espelham os contratos do backend (`backend/src/services/consent.service.ts`
 * e `backend/src/utils/legalDocs.ts`). O servidor continua sendo a fonte de
 * verdade: o cliente envia apenas intenção (`tipo` + `concedido`) e a versão
 * vigente é resolvida no backend.
 */

/** Evento do ledger de consentimento (concessão ou revogação — append-only). */
export interface ConsentimentoEvento {
  id: string;
  tipo: string;
  versao: number;
  titulo: string;
  hash: string;
  finalidade: string;
  baseLegal: string;
  concedido: boolean;
  concedidoEm: string | null;
  revogadoEm: string | null;
  origem: string;
  locale: string;
  criadoEm: string;
}

/** Resposta de GET /api/auth/consentimentos/status. */
export interface StatusConsentimento {
  consentimentoObrigatorioPendente: boolean;
  obrigatoriosPendentes: Array<{ tipo: string; versao: number; titulo: string }>;
  estadoPorFinalidade: Record<string, ConsentimentoEvento | null>;
}

/** Item enviado no signup / re-consentimento (intenção; servidor é autoritativo). */
export interface ItemConsentimento {
  tipo: string;
  concedido: boolean;
  /** Intenção opcional: se divergir da versão vigente, o backend rejeita (422). */
  versao?: number;
}

/** Finalidades opcionais/revogáveis conforme o backend. */
export const FINALIDADES_REVOGAVEIS = ['marketing', 'newsletter', 'analytics'] as const;

/** Tipos opcionais que podem ser concedidos/revogados no signup e nas configurações. */
export const TIPOS_OPCIONAIS = [
  { tipo: 'marketing', rotulo: 'Comunicações de marketing', descricao: 'Ofertas, novidades e comunicações comerciais sobre o serviço.' },
  { tipo: 'newsletter', rotulo: 'Newsletter', descricao: 'Informativos periódicos sobre o produto e boas práticas.' },
] as const;
