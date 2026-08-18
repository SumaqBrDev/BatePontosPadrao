import { useCallback, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import {
  CookieConsentContext,
  PREFERENCIAS_INICIAIS,
  carregarDoStorage,
  salvarDoStorage,
} from './cookieConsentStore';
import type { CookiePreferences } from './cookieConsentStore';

/**
 * PER-18 (LGPD) — provider de preferências de cookies/scripts opcionais.
 *
 * Fronteira técnica única para scripts não essenciais:
 * - Hoje NENHUM provedor opcional (analytics, marketing, anúncios, chat etc.)
 *   está integrado. `carregarScriptOpcional` é o ÚNICO ponto de carregamento
 *   futuro: qualquer integração nova DEVE passar por ele e ser registrada com
 *   uma categoria de consentimento + teste de rede (ver qa/functional-test-plan.md).
 * - As preferências começam INDECIDIDAS (não aceitas). Nada opcional é
 *   carregado antes da escolha.
 * - Persistência em localStorage com versão de política: mudou a versão →
 *   decisão antiga deixa de valer.
 */
export function CookieConsentProvider({ children }: { children: ReactNode }) {
  const [preferencias, setPreferencias] = useState<CookiePreferences>(carregarDoStorage);

  useEffect(() => {
    salvarDoStorage(preferencias);
  }, [preferencias]);

  const registrarDecisao = useCallback((patch: Partial<CookiePreferences>) => {
    setPreferencias((prev) => ({
      ...prev,
      ...patch,
      necessary: true,
      policyVersion: PREFERENCIAS_INICIAIS.policyVersion,
      decidedAt: new Date().toISOString(),
    }));
  }, []);

  const aceitarTodos = useCallback(() => {
    registrarDecisao({ analytics: true, marketing: true, advertising: true });
  }, [registrarDecisao]);

  const apenasNecessarios = useCallback(() => {
    registrarDecisao({ analytics: false, marketing: false, advertising: false });
  }, [registrarDecisao]);

  const atualizarPreferencias = useCallback(
    (patch: Partial<Pick<CookiePreferences, 'analytics' | 'marketing' | 'advertising'>>) => {
      registrarDecisao(patch);
    },
    [registrarDecisao]
  );

  /**
   * ÚNICO ponto de carregamento de scripts opcionais no futuro. Hoje nenhum
   * provedor está registrado: qualquer chamada cai em console.warn e NADA é
   * carregado (regra do plano: nenhuma requisição opcional antes da escolha).
   */
  const carregarScriptOpcional = useCallback(
    (categoria: 'analytics' | 'marketing' | 'advertising', url: string) => {
      if (preferencias[categoria] !== true) {
        console.warn(
          `[cookie-consent] Script opcional "${categoria}" bloqueado: sem consentimento. (${url})`
        );
        return;
      }
      // Nenhum provedor registrado ainda (2026-08-17). Ao integrar um provedor,
      // registre-o aqui com teste de rede que prove que ele só carrega pós-escolha.
      console.warn(
        `[cookie-consent] Nenhum provedor registrado para "${categoria}" ainda. (${url})`
      );
    },
    [preferencias]
  );

  const value = useMemo(
    () => ({
      preferencias,
      decidido: preferencias.decidedAt != null,
      aceitarTodos,
      apenasNecessarios,
      atualizarPreferencias,
      carregarScriptOpcional,
    }),
    [preferencias, aceitarTodos, apenasNecessarios, atualizarPreferencias, carregarScriptOpcional]
  );

  return <CookieConsentContext.Provider value={value}>{children}</CookieConsentContext.Provider>;
}
