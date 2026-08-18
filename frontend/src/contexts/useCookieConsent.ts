import { useContext } from 'react';
import { CookieConsentContext } from './cookieConsentStore';

/**
 * PER-18 (LGPD) — hook de acesso às preferências de cookies/scripts opcionais.
 * Arquivo separado do provider para manter exportações de um único tipo
 * (regra react-refresh/only-export-components).
 */
export function useCookieConsent() {
  const ctx = useContext(CookieConsentContext);
  if (!ctx) throw new Error('useCookieConsent deve ser usado dentro de <CookieConsentProvider>');
  return ctx;
}
