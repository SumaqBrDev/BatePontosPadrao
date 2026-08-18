import { useCallback, useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowRight, CheckCircle2, ExternalLink, Loader2, LogOut, ShieldCheck } from 'lucide-react';
import { useAuth } from '../contexts/useAuth';
import { btnOutline, btnPrimary } from '../components/ui';
import api from '../services/api';
import type { StatusConsentimento } from '../types/consent';

const ROTA_POR_TIPO: Record<string, string> = {
  terms: '/termos',
  privacy: '/privacidade',
  cookies: '/cookies',
};

/**
 * PER-18 (LGPD) — re-consentimento de usuários existentes.
 *
 * Acesso: qualquer usuário autenticado pendente (rota de RECUPERAÇÃO — nunca
 * fica preso: logout, páginas legais e esta rota permanecem acessíveis).
 *
 * Comportamento:
 * - Mostra os documentos obrigatórios pendentes (versão vigente do servidor).
 * - Aceite começa DESMARCADO; envio só com aceite explícito.
 * - POST /auth/consentimentos com origem 'reconsent' por documento pendente;
 *   o servidor resolve a versão e persiste a evidência.
 * - Após sucesso, volta para a rota original (se houver) ou o destino do papel.
 */
export default function ReconsentimentoPage() {
  const { usuario, logout, loadConsentStatus } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [status, setStatus] = useState<StatusConsentimento | null>(null);
  const [loading, setLoading] = useState(true);
  const [erro, setErro] = useState('');
  const [aceite, setAceite] = useState(false);
  const [erroAceite, setErroAceite] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [erroEnvio, setErroEnvio] = useState('');

  const carregarStatus = useCallback(async () => {
    setLoading(true);
    setErro('');
    try {
      const { data } = await api.get<{ sucesso: boolean; dados: StatusConsentimento }>(
        '/auth/consentimentos/status'
      );
      if (data.sucesso && data.dados) {
        setStatus(data.dados);
      } else {
        setStatus(null);
        setErro('Não foi possível verificar seu status de consentimento. Tente novamente.');
      }
    } catch {
      setStatus(null);
      setErro('Não foi possível verificar seu status de consentimento. Tente novamente.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void carregarStatus();
  }, [carregarStatus]);

  const destinoPadrao = () => {
    if (usuario?.tipo === 'administrador') return '/admin';
    if (usuario?.tipo === 'super_admin') return '/super';
    if (usuario?.tipo === 'professor') return '/professor';
    return '/dashboard';
  };

  const irParaSistema = () => {
    const from = (location.state as { from?: string } | null)?.from;
    navigate(from && from !== '/privacidade/reconsentimento' ? from : destinoPadrao(), {
      replace: true,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!aceite) {
      setErroAceite('Você precisa aceitar os documentos obrigatórios para continuar.');
      return;
    }
    if (!status || status.obrigatoriosPendentes.length === 0) return;

    setEnviando(true);
    setErroEnvio('');
    try {
      // Aceita cada documento pendente na versão vigente informada pelo servidor.
      for (const doc of status.obrigatoriosPendentes) {
        await api.post('/auth/consentimentos', {
          tipo: doc.tipo,
          concedido: true,
          versao: doc.versao,
          origem: 'reconsent',
          locale: 'pt-BR',
        });
      }
      // Atualiza o gate global e volta ao destino original.
      await loadConsentStatus();
      irParaSistema();
    } catch (err: unknown) {
      const error = err as { response?: { data?: { mensagem?: string; codigo?: string } } };
      const codigo = error.response?.data?.codigo;
      const mensagem =
        error.response?.data?.mensagem ||
        'Não foi possível registrar o consentimento. Tente novamente.';
      if (codigo === 'VALIDATION_ERROR') {
        // Versão desatualizada etc. — recarrega o status para refletir o servidor.
        setErroEnvio(`${mensagem} Recarregando o status...`);
        void carregarStatus();
      } else {
        setErroEnvio(mensagem);
      }
    } finally {
      setEnviando(false);
    }
  };

  const pendentes = status?.obrigatoriosPendentes ?? [];

  return (
    <div className="min-h-[100dvh] bg-[#f4f7fb] text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-16 w-full max-w-2xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
            <ShieldCheck size={18} className="text-primary" />
            BatePontos
          </div>
          <button
            onClick={() => void logout()}
            className={`${btnOutline} px-3 py-2 text-xs`}
          >
            <LogOut size={14} /> Sair
          </button>
        </div>
      </header>

      <main className="mx-auto w-full max-w-2xl px-4 py-8 sm:px-6 sm:py-10">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-[0_14px_40px_rgba(15,23,42,0.07)] sm:p-10">
          {loading && (
            <div className="flex items-center justify-center gap-3 py-20 text-slate-500">
              <Loader2 size={20} className="animate-spin text-primary" />
              Verificando consentimentos...
            </div>
          )}

          {!loading && erro && (
            <div className="py-10 text-center">
              <AlertCircle size={32} className="mx-auto mb-4 text-amber-500" />
              <h1 className="text-lg font-bold text-slate-900">Não foi possível continuar</h1>
              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-600">{erro}</p>
              <button onClick={() => void carregarStatus()} className={`${btnPrimary} mt-6`}>
                Tentar novamente
              </button>
            </div>
          )}

          {!loading && !erro && status && pendentes.length === 0 && (
            <div className="py-10 text-center">
              <CheckCircle2 size={40} className="mx-auto mb-4 text-emerald-500" />
              <h1 className="text-lg font-bold text-slate-900">Tudo certo!</h1>
              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-600">
                Você já aceitou a versão vigente dos documentos obrigatórios. Pode continuar
                usando o sistema normalmente.
              </p>
              <button onClick={irParaSistema} className={`${btnPrimary} mt-6`}>
                Ir para o sistema <ArrowRight size={16} />
              </button>
            </div>
          )}

          {!loading && !erro && status && pendentes.length > 0 && (
            <form onSubmit={handleSubmit} noValidate>
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-primary">
                <ShieldCheck size={12} className="mr-1 inline" />
                Consentimento necessário (LGPD)
              </p>
              <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900">
                Aceite a versão atual dos documentos
              </h1>
              <p className="mt-2 text-sm leading-6 text-slate-600">
                Novas versões dos documentos legais entraram em vigor. Para continuar usando o
                BatePontos, leia e aceite os documentos abaixo. Você pode abri-los em outra aba
                sem perder esta página.
              </p>

              <ul className="mt-6 space-y-3">
                {pendentes.map((doc) => {
                  const rota = ROTA_POR_TIPO[doc.tipo] ?? '/privacidade';
                  return (
                    <li
                      key={doc.tipo}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3"
                    >
                      <div>
                        <p className="text-sm font-semibold text-slate-900">{doc.titulo}</p>
                        <p className="text-xs text-slate-500">Versão {doc.versao} (vigente)</p>
                      </div>
                      <a
                        href={rota}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`${btnOutline} px-3 py-2 text-xs`}
                      >
                        Ler documento <ExternalLink size={13} />
                      </a>
                    </li>
                  );
                })}
              </ul>

              <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50 p-4">
                <label className="flex items-start gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={aceite}
                    onChange={(e) => {
                      setAceite(e.target.checked);
                      if (e.target.checked) setErroAceite('');
                    }}
                    disabled={enviando}
                    aria-describedby={erroAceite ? 'erro-aceite-reconsentimento' : undefined}
                    aria-invalid={!!erroAceite}
                    className="mt-0.5 size-4 rounded border-slate-300 text-primary focus:ring-primary/30"
                  />
                  <span className="text-sm leading-6 text-slate-700">
                    Li e aceito os documentos obrigatórios listados acima na versão vigente.
                    <strong> Obrigatório</strong> para continuar usando o serviço.
                  </span>
                </label>
                {erroAceite && (
                  <p
                    id="erro-aceite-reconsentimento"
                    role="alert"
                    className="mt-2 text-xs text-red-600 flex items-center gap-1"
                  >
                    <AlertCircle size={12} /> {erroAceite}
                  </p>
                )}
              </div>

              {erroEnvio && (
                <div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700 flex items-center gap-2">
                  <AlertCircle size={16} /> {erroEnvio}
                </div>
              )}

              <button type="submit" disabled={enviando || !aceite} className={`${btnPrimary} mt-6 w-full py-3`}>
                {enviando ? (
                  <span className="flex items-center justify-center gap-2">
                    <Loader2 size={18} className="animate-spin" /> Registrando consentimento...
                  </span>
                ) : (
                  'Aceitar e continuar'
                )}
              </button>

              <p className="mt-4 text-center text-xs leading-5 text-slate-400">
                Pode sair quando quiser — o botão <strong>Sair</strong> continua disponível e suas
                informações ficam guardadas. Dúvidas? Consulte a{' '}
                <a
                  href="/privacidade"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-primary underline decoration-primary/40 underline-offset-2"
                >
                  Política de Privacidade
                </a>
                .
              </p>
            </form>
          )}
        </div>
      </main>
    </div>
  );
}
