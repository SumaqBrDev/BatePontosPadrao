import { useEffect, useState } from 'react';
import { Cookie, Settings2, X } from 'lucide-react';
import { useCookieConsent } from '../contexts/useCookieConsent';
import { btnOutline, btnPrimary } from './ui';

/**
 * PER-18 (LGPD) — banner de preferências de cookies/scripts opcionais.
 *
 * - Aparece enquanto a decisão não foi registrada (estado inicial: indecidido).
 * - "Aceitar todos" / "Apenas necessários" registram decisão imediata.
 * - "Personalizar" abre o painel com as categorias opcionais.
 * - NENHUM script opcional é carregado hoje (ver CookieConsentContext).
 */

interface Categoria {
  chave: 'analytics' | 'marketing' | 'advertising';
  rotulo: string;
  descricao: string;
}

const CATEGORIAS: Categoria[] = [
  {
    chave: 'analytics',
    rotulo: 'Analytics',
    descricao: 'Métricas de uso para melhorar o produto.',
  },
  {
    chave: 'marketing',
    rotulo: 'Marketing',
    descricao: 'Comunicações e ofertas personalizadas.',
  },
  {
    chave: 'advertising',
    rotulo: 'Publicidade',
    descricao: 'Anúncios e personalização de campanhas.',
  },
];

/**
 * Painel de configuração reutilizável (banner e Central de Privacidade).
 * Estado inicial derivado das preferências atuais; para re-sincronizar após
 * mudança externa, remonte o componente com uma `key` nova (ver uso na
 * ConsentimentosPage) — evita setState direto em effect.
 */
export function CookieSettingsPanel({ onClose }: { onClose?: () => void }) {
  const { preferencias, aceitarTodos, apenasNecessarios, atualizarPreferencias } = useCookieConsent();
  const [rascunho, setRascunho] = useState({
    analytics: preferencias.analytics,
    marketing: preferencias.marketing,
    advertising: preferencias.advertising,
  });

  const salvar = () => {
    atualizarPreferencias(rascunho);
    onClose?.();
  };

  return (
    <div className="space-y-4">
      <p className="text-xs leading-5 text-slate-500">
        Armazenamento <strong>necessário</strong> (sessão, autenticação e segurança) está sempre
        ativo. As categorias abaixo são <strong>opcionais</strong> e começam desativadas. Hoje
        nenhuma ferramenta opcional está integrada; se forem adicionadas, só serão carregadas
        conforme esta escolha.
      </p>

      <div className="space-y-3">
        {CATEGORIAS.map((c) => (
          <label key={c.chave} className="flex items-start gap-3 cursor-pointer rounded-lg border border-slate-200 bg-slate-50 p-3">
            <input
              type="checkbox"
              checked={rascunho[c.chave]}
              onChange={(e) => setRascunho((prev) => ({ ...prev, [c.chave]: e.target.checked }))}
              className="mt-0.5 size-4 rounded border-slate-300 text-primary focus:ring-primary/30"
            />
            <span className="text-sm leading-6 text-slate-700">
              <span className="font-medium">{c.rotulo}</span>
              <span className="block text-xs text-slate-500">{c.descricao}</span>
            </span>
          </label>
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <button type="button" onClick={apenasNecessarios} className={`${btnOutline} px-3 py-2 text-xs`}>
          Apenas necessários
        </button>
        <button type="button" onClick={aceitarTodos} className={`${btnOutline} px-3 py-2 text-xs`}>
          Aceitar todos
        </button>
        <button type="button" onClick={salvar} className={`${btnPrimary} px-4 py-2 text-xs`}>
          Salvar preferências
        </button>
      </div>
    </div>
  );
}

export default function CookieBanner() {
  const { decidido, aceitarTodos, apenasNecessarios } = useCookieConsent();
  const [personalizarAberto, setPersonalizarAberto] = useState(false);

  // Fecha o painel com Escape (acessibilidade de teclado).
  useEffect(() => {
    if (!personalizarAberto) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPersonalizarAberto(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [personalizarAberto]);

  if (decidido) return null;

  return (
    <div
      role="region"
      aria-label="Preferências de cookies"
      className="fixed inset-x-0 bottom-0 z-[60] p-3 sm:p-4"
    >
      <div className="mx-auto w-full max-w-3xl rounded-2xl border border-slate-200 bg-white p-4 shadow-[0_20px_60px_rgba(15,23,42,0.22)] sm:p-5">
        {personalizarAberto ? (
          <div>
            <div className="mb-3 flex items-center justify-between gap-3">
              <h2 className="flex items-center gap-2 text-sm font-bold text-slate-900">
                <Settings2 size={16} className="text-primary" />
                Personalizar preferências
              </h2>
              <button
                onClick={() => setPersonalizarAberto(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
                aria-label="Fechar painel de preferências"
              >
                <X size={16} />
              </button>
            </div>
            <CookieSettingsPanel onClose={() => setPersonalizarAberto(false)} />
          </div>
        ) : (
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <Cookie size={20} className="mt-0.5 shrink-0 text-primary" aria-hidden="true" />
              <div className="text-sm leading-6 text-slate-700">
                <p className="font-semibold text-slate-900">Sua privacidade</p>
                <p className="text-xs text-slate-500">
                  Usamos apenas armazenamento necessário para o funcionamento. Nenhuma ferramenta
                  opcional (analytics, marketing, anúncios) está ativa hoje.{' '}
                  <a
                    href="/cookies"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold text-primary underline decoration-primary/40 underline-offset-2"
                  >
                    Política de Cookies
                  </a>
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button onClick={() => setPersonalizarAberto(true)} className={`${btnOutline} px-3 py-2 text-xs`}>
                Personalizar
              </button>
              <button
                onClick={apenasNecessarios}
                className={`${btnOutline} px-3 py-2 text-xs`}
              >
                Apenas necessários
              </button>
              <button
                onClick={aceitarTodos}
                className={`${btnPrimary} px-4 py-2 text-xs`}
              >
                Aceitar todos
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
