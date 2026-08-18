import { createContext } from 'react';

/**
 * PER-18 (LGPD) — store do contexto de preferências de cookies/scripts
 * opcionais. Separado do provider e do hook para manter cada arquivo com um
 * único tipo de exportação (regra react-refresh/only-export-components).
 *
 * Regra do plano: o estado inicial é INDECIDIDO (nada opcional aceito) e
 * nenhum script opcional é carregado antes da escolha do usuário.
 */

export interface CookiePreferences {
  necessary: boolean;
  analytics: boolean;
  marketing: boolean;
  advertising: boolean;
  policyVersion: number;
  decidedAt: string | null;
}

export const COOKIE_POLICY_VERSION = 1;
const STORAGE_KEY = 'batepontos:cookie-preferences:v1';

export const PREFERENCIAS_INICIAIS: CookiePreferences = {
  necessary: true, // armazenamento necessário SEMPRE disponível
  analytics: false,
  marketing: false,
  advertising: false,
  policyVersion: COOKIE_POLICY_VERSION,
  decidedAt: null,
};

export interface CookieConsentContextType {
  preferencias: CookiePreferences;
  decidido: boolean;
  aceitarTodos: () => void;
  apenasNecessarios: () => void;
  atualizarPreferencias: (patch: Partial<Pick<CookiePreferences, 'analytics' | 'marketing' | 'advertising'>>) => void;
  /** Fronteira única de carregamento de scripts opcionais (nenhum ativo hoje). */
  carregarScriptOpcional: (categoria: 'analytics' | 'marketing' | 'advertising', url: string) => void;
}

export const CookieConsentContext = createContext<CookieConsentContextType | undefined>(undefined);

export function carregarDoStorage(): CookiePreferences {
  try {
    const bruto = localStorage.getItem(STORAGE_KEY);
    if (!bruto) return PREFERENCIAS_INICIAIS;
    const salvo = JSON.parse(bruto) as Partial<CookiePreferences>;
    // Política nova (policyVersion maior) invalida decisões antigas.
    if ((salvo.policyVersion ?? 0) < COOKIE_POLICY_VERSION || salvo.decidedAt == null) {
      return PREFERENCIAS_INICIAIS;
    }
    return {
      necessary: true,
      analytics: salvo.analytics === true,
      marketing: salvo.marketing === true,
      advertising: salvo.advertising === true,
      policyVersion: COOKIE_POLICY_VERSION,
      decidedAt: salvo.decidedAt ?? null,
    };
  } catch {
    return PREFERENCIAS_INICIAIS;
  }
}

export function salvarDoStorage(preferencias: CookiePreferences): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(preferencias));
  } catch {
    // Armazenamento indisponível (modo privado etc.) — decisão vale só na sessão.
  }
}
