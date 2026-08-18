/**
 * PER-18 (LGPD) — constantes compartilhadas do domínio de documentos legais
 * e consentimento. O servidor é a única fonte de verdade: o cliente envia
 * apenas `tipo` (e, opcionalmente, `versao` como intenção); a resolução da
 * versão vigente acontece no backend.
 *
 * ⚠️ `baseLegal` por finalidade é PROPOSTA TÉCNICA — aguarda aprovação do
 * DPO. Ver `docs/privacy-data-inventory.md` (matriz de finalidades).
 */

export const TIPOS_DOCUMENTO = ['terms', 'privacy', 'cookies', 'marketing', 'newsletter'] as const;
export type TipoDocumento = (typeof TIPOS_DOCUMENTO)[number];

/** Documentos obrigatórios para operar a conta (signup e re-consentimento). */
export const TIPOS_OBRIGATORIOS: readonly TipoDocumento[] = ['terms', 'privacy'];

/** Finalidades que podem ser revogadas pelo próprio usuário. */
export const FINALIDADES_REVOGAVEIS = new Set(['marketing', 'newsletter', 'analytics']);

/** Mapeia tipo de documento → finalidade registrada no ledger de consentimento. */
export const FINALIDADE_POR_TIPO: Record<TipoDocumento, string> = {
  terms: 'service',
  privacy: 'service_privacy',
  cookies: 'analytics', // política de cookies referencia a finalidade analytics
  marketing: 'marketing',
  newsletter: 'newsletter',
};

/** Identificador público de rota (slug) por tipo. */
export const SLUG_POR_TIPO: Record<TipoDocumento, string> = {
  terms: 'termos',
  privacy: 'privacidade',
  cookies: 'cookies',
  marketing: 'marketing',
  newsletter: 'newsletter',
};

/** Rótulo exibível (pt-BR) por tipo. */
export const ROTULO_POR_TIPO: Record<TipoDocumento, string> = {
  terms: 'Termos de Serviço',
  privacy: 'Política de Privacidade',
  cookies: 'Política de Cookies',
  marketing: 'Comunicações de marketing',
  newsletter: 'Newsletter',
};

/**
 * Base legal por finalidade — PROPOSTA TÉCNICA DE DESENVOLVIMENTO.
 * Nenhum valor é definitivo sem aprovação do DPO. Identificadores curtos são
 * armazenados no ledger; a descrição legal completa vive no inventário.
 */
export const BASE_LEGAL_POR_FINALIDADE: Record<string, string> = {
  service: 'execucao_contrato', // [DEV] Art. 7º V LGPD — aguarda DPO
  service_privacy: 'legitimo_interesse', // [DEV] Arts. 6º/7º LGPD — aguarda DPO
  marketing: 'consentimento', // [DEV] Art. 7º I LGPD — aguarda DPO
  newsletter: 'consentimento', // [DEV] Art. 7º I LGPD — aguarda DPO
  analytics: 'consentimento', // [DEV] Art. 7º I LGPD — aguarda DPO
};

export function isTipoDocumento(valor: string): valor is TipoDocumento {
  return (TIPOS_DOCUMENTO as readonly string[]).includes(valor);
}
