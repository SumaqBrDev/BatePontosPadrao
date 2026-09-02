import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  CheckCircle2,
  Download,

  History,
  Loader2,
  RefreshCw,
  ShieldCheck,
  ToggleLeft,
  ToggleRight,
  XCircle,
} from 'lucide-react';
import AppShell from '../components/AppShell';
import { CookieSettingsPanel } from '../components/CookieBanner';
import { useCookieConsent } from '../contexts/useCookieConsent';
import { StatusPill, btnOutlineSm, btnPrimary } from '../components/ui';
import api from '../services/api';
import type { ConsentimentoEvento, StatusConsentimento } from '../types/consent';
import { FINALIDADES_REVOGAVEIS } from '../types/consent';

const ROTULO_FINALIDADE: Record<string, string> = {
  service: 'Operação da conta (obrigatório)',
  service_privacy: 'Ciência da Política de Privacidade (obrigatório)',
  marketing: 'Comunicações de marketing',
  newsletter: 'Newsletter',
  analytics: 'Analytics / Política de Cookies',
};

const DPO_CONTACT_EMAIL = import.meta.env.VITE_DPO_CONTACT_EMAIL || 'stratai-consulting@outlook.com';

function formatarData(iso: string | null): string {
  if (!iso) return '—';
  const d = new Date(iso);
  return d.toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' });
}

/**
 * PER-18 (LGPD) — Central de Privacidade: histórico de consentimentos,
 * revogação de opcionais, exportação de dados e preferências de cookies.
 */
export default function ConsentimentosPage() {
  const { preferencias: cookiePrefs } = useCookieConsent();
  const [eventos, setEventos] = useState<ConsentimentoEvento[] | null>(null);
  const [status, setStatus] = useState<StatusConsentimento | null>(null);
  const [loading, setLoading] = useState(true);
  const [erro, setErro] = useState('');
  const [acaoTipo, setAcaoTipo] = useState<string | null>(null);
  const [confirmarTipo, setConfirmarTipo] = useState<string | null>(null);
  const [acaoErro, setAcaoErro] = useState('');
  const [cookieSaveMessage, setCookieSaveMessage] = useState('');
  const [exportando, setExportando] = useState(false);

  const carregar = useCallback(async () => {
    setLoading(true);
    setErro('');
    try {
      const [hist, st] = await Promise.all([
        api.get<{ sucesso: boolean; dados: ConsentimentoEvento[] }>('/auth/consentimentos'),
        api.get<{ sucesso: boolean; dados: StatusConsentimento }>('/auth/consentimentos/status'),
      ]);
      setEventos(hist.data.dados ?? []);
      setStatus(st.data.dados ?? null);
    } catch {
      setErro('Não foi possível carregar seus consentimentos. Tente novamente.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void carregar();
  }, [carregar]);

  const revogar = async (tipo: string) => {
    setAcaoTipo(tipo);
    setAcaoErro('');
    try {
      await api.post(`/auth/consentimentos/${tipo}/revogar`, { locale: 'pt-BR' });
      setConfirmarTipo(null);
      await carregar();
    } catch (err: unknown) {
      const error = err as { response?: { data?: { mensagem?: string } } };
      setAcaoErro(error.response?.data?.mensagem || 'Não foi possível revogar. Tente novamente.');
    } finally {
      setAcaoTipo(null);
    }
  };

  const conceder = async (tipo: string) => {
    setAcaoTipo(tipo);
    setAcaoErro('');
    try {
      await api.post('/auth/consentimentos', {
        tipo,
        concedido: true,
        origem: 'settings',
        locale: 'pt-BR',
      });
      await carregar();
    } catch (err: unknown) {
      const error = err as { response?: { data?: { mensagem?: string } } };
      setAcaoErro(error.response?.data?.mensagem || 'Não foi possível registrar. Tente novamente.');
    } finally {
      setAcaoTipo(null);
    }
  };

  const exportarDados = async () => {
    setExportando(true);
    setAcaoErro('');
    try {
      const res = await api.get('/auth/consentimentos/export', { responseType: 'blob' });
      const url = URL.createObjectURL(res.data as Blob);
      const a = document.createElement('a');
      const data = new Date().toISOString().slice(0, 10);
      a.href = url;
      a.download = `meus-dados-lgpd-${data}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch {
      setAcaoErro('Não foi possível gerar a exportação. Tente novamente.');
    } finally {
      setExportando(false);
    }
  };

  const estadoAtual = status
    ? Object.values(status.estadoPorFinalidade).filter((e): e is ConsentimentoEvento => e != null)
    : [];

  const ehRevogavel = (tipo: string): boolean => {
    const finalidade = tipo === 'cookies' ? 'analytics' : tipo;
    return (FINALIDADES_REVOGAVEIS as readonly string[]).includes(finalidade);
  };

  return (
    <AppShell
      title="Privacidade e Consentimentos"
      subtitle="Histórico, revogação de opcionais e exportação (LGPD)"
    >
      <div className="mx-auto max-w-4xl space-y-6">
        {erro && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 flex items-center justify-between gap-3">
            <span className="flex items-center gap-2">
              <AlertCircle size={16} /> {erro}
            </span>
            <button onClick={() => void carregar()} className={`${btnOutlineSm}`}>
              <RefreshCw size={13} /> Tentar novamente
            </button>
          </div>
        )}

        {acaoErro && (
          <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900 flex items-center gap-2">
            <AlertCircle size={16} /> {acaoErro}
          </div>
        )}

        {status?.consentimentoObrigatorioPendente && (
          <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900 flex items-center justify-between gap-3">
            <span className="flex items-center gap-2">
              <AlertCircle size={16} /> Há documentos obrigatórios com nova versão aguardando
              aceite.
            </span>
            <Link to="/privacidade/reconsentimento" className={`${btnPrimary} px-3 py-1.5 text-xs`}>
              Revisar agora
            </Link>
          </div>
        )}

        {/* Estado atual */}
        <section aria-labelledby="estado-atual-titulo" className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2 id="estado-atual-titulo" className="flex items-center gap-2 text-sm font-bold text-slate-900">
              <ShieldCheck size={16} className="text-primary" /> Estado atual dos consentimentos
            </h2>
            <button onClick={() => void carregar()} className={`${btnOutlineSm}`} aria-label="Atualizar consentimentos">
              <RefreshCw size={13} />
            </button>
          </div>

          {loading ? (
            <div className="flex items-center justify-center gap-3 py-10 text-slate-500">
              <Loader2 size={18} className="animate-spin text-primary" /> Carregando...
            </div>
          ) : estadoAtual.length === 0 ? (
            <p className="py-6 text-center text-sm text-slate-500">
              Nenhum consentimento registrado até o momento.
            </p>
          ) : (
            <ul className="space-y-3">
              {estadoAtual.map((e) => (
                <li
                  key={`${e.finalidade}-${e.id}`}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3"
                >
                  <div className="min-w-0">
                    <p className="flex flex-wrap items-center gap-2 text-sm font-semibold text-slate-900">
                      {ROTULO_FINALIDADE[e.finalidade] ?? e.finalidade}
                      {e.concedido ? (
                        <StatusPill tone="green" dot>Ativo</StatusPill>
                      ) : (
                        <StatusPill tone="neutral" dot>Revogado</StatusPill>
                      )}
                    </p>
                    <p className="text-xs text-slate-500">
                      {e.titulo} · v{e.versao} ·{' '}
                      {e.concedido
                        ? `concedido em ${formatarData(e.concedidoEm)}`
                        : `revogado em ${formatarData(e.revogadoEm)}`}
                    </p>
                  </div>

                  {ehRevogavel(e.tipo) && (
                    <div className="shrink-0">
                      {e.concedido ? (
                        confirmarTipo === e.tipo ? (
                          <span className="inline-flex items-center gap-2">
                            <span className="text-xs text-slate-500">Confirmar?</span>
                            <button
                              onClick={() => void revogar(e.tipo)}
                              disabled={acaoTipo === e.tipo}
                              className="inline-flex items-center gap-1 rounded-lg bg-red-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-red-700 disabled:opacity-60"
                            >
                              {acaoTipo === e.tipo ? <Loader2 size={12} className="animate-spin" /> : <XCircle size={12} />}
                              Sim, revogar
                            </button>
                            <button
                              onClick={() => setConfirmarTipo(null)}
                              className={`${btnOutlineSm}`}
                            >
                              Não
                            </button>
                          </span>
                        ) : (
                          <button
                            onClick={() => {
                              setConfirmarTipo(e.tipo);
                              setAcaoErro('');
                            }}
                            className={`${btnOutlineSm} text-red-700`}
                            title={`Revogar consentimento de ${ROTULO_FINALIDADE[e.finalidade] ?? e.finalidade}`}
                          >
                            <ToggleLeft size={14} /> Revogar
                          </button>
                        )
                      ) : (
                        <button
                          onClick={() => void conceder(e.tipo)}
                          disabled={acaoTipo === e.tipo}
                          className={`${btnOutlineSm} text-emerald-700`}
                        >
                          {acaoTipo === e.tipo ? <Loader2 size={13} className="animate-spin" /> : <ToggleRight size={14} />}
                          Conceder novamente
                        </button>
                      )}
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}

          <p className="mt-4 text-xs leading-5 text-slate-400">
            Documentos <strong>obrigatórios</strong> (Termos e Política de Privacidade) não podem
            ser revogados por aqui: eles são necessários para operar a conta. Para encerrar sua
            conta, contate o suporte.
          </p>
        </section>

        {/* Histórico */}
        <section aria-labelledby="historico-titulo" className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <h2 id="historico-titulo" className="mb-4 flex items-center gap-2 text-sm font-bold text-slate-900">
            <History size={16} className="text-primary" /> Histórico de eventos
          </h2>
          {loading ? (
            <div className="flex items-center justify-center gap-3 py-8 text-slate-500">
              <Loader2 size={18} className="animate-spin text-primary" /> Carregando...
            </div>
          ) : !eventos || eventos.length === 0 ? (
            <p className="py-4 text-center text-sm text-slate-500">Nenhum evento registrado.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50/70">
                  <tr>
                    <th scope="col" className="px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-slate-500">Documento</th>
                    <th scope="col" className="px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-slate-500">Versão</th>
                    <th scope="col" className="px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-slate-500">Evento</th>
                    <th scope="col" className="px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-slate-500">Origem</th>
                    <th scope="col" className="px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-slate-500">Data</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {eventos.map((e) => (
                    <tr key={e.id} className="hover:bg-slate-50/60">
                      <td className="px-4 py-3">
                        <span className="font-medium text-slate-800">{e.titulo}</span>
                        <span className="block text-[11px] text-slate-400">{e.finalidade}</span>
                      </td>
                      <td className="px-4 py-3 text-slate-600">v{e.versao}</td>
                      <td className="px-4 py-3">
                        {e.concedido ? (
                          <span className="inline-flex items-center gap-1 text-emerald-700">
                            <CheckCircle2 size={13} /> Concessão
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-slate-500">
                            <XCircle size={13} /> Revogação
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 capitalize text-slate-600">{e.origem}</td>
                      <td className="px-4 py-3 text-slate-600">{formatarData(e.criadoEm)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* Exportação */}
        <section aria-labelledby="exportar-titulo" className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <h2 id="exportar-titulo" className="text-sm font-bold text-slate-900">Exportar meus dados (LGPD)</h2>
          <p className="mt-1 text-xs leading-5 text-slate-500">
            Baixe um arquivo JSON com seus dados pessoais e o histórico de consentimentos. Senhas e
            tokens nunca são incluídos.
          </p>
          <button
            onClick={() => void exportarDados()}
            disabled={exportando}
            className={`${btnPrimary} mt-4`}
          >
            {exportando ? <Loader2 size={16} className="animate-spin" /> : <Download size={16} />}
            {exportando ? 'Gerando exportação...' : 'Exportar meus dados'}
          </button>
        </section>

        {/* Preferências de cookies */}
        <section aria-labelledby="cookies-titulo" className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <h2 id="cookies-titulo" className="flex items-center gap-2 text-sm font-bold text-slate-900">
            Preferências de cookies e scripts opcionais
            <a
              href="/cookies"
              className="inline-flex items-center gap-1 text-xs font-semibold text-primary underline decoration-primary/40 underline-offset-2"
            >
              Política de Cookies
            </a>
          </h2>
          <div className="mt-4">
            {cookieSaveMessage && (
              <div
                role="status"
                className="mb-4 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm font-medium text-emerald-800"
              >
                <CheckCircle2 size={16} /> {cookieSaveMessage}
              </div>
            )}
            {/* key: remonta o painel quando a decisão muda (evita rascunho obsoleto) */}
            <CookieSettingsPanel
              key={cookiePrefs.decidedAt ?? 'indecidido'}
              onSaved={() => setCookieSaveMessage('Preferências de cookies salvas com sucesso.')}
            />
          </div>
        </section>

        {/* Contato */}
        <p className="text-center text-xs leading-5 text-slate-400">
          Dúvidas sobre seus dados ou consentimentos? Fale com o encarregado de privacidade:{' '}
          <a
            href={`mailto:${DPO_CONTACT_EMAIL}`}
            className="font-semibold text-primary underline decoration-primary/40 underline-offset-2"
          >
            {DPO_CONTACT_EMAIL}
          </a>{' '}
        </p>
      </div>
    </AppShell>
  );
}
