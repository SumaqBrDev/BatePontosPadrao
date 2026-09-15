import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../contexts/useAuth';
import api from '../services/api';
import AppShell from '../components/AppShell';
import { PageHeader } from '../components/ui';
import { Card } from '../components/ui';
import { Fingerprint, Coffee, CornerDownLeft, Timer, AlertTriangle } from 'lucide-react';


type TipoMarcacao = 'hora_entrada' | 'saida_almoco' | 'retorno_almoco' | 'hora_saida';

const BOTOES: { tipo: TipoMarcacao; label: string; icone: React.ReactNode }[] = [
  { tipo: 'hora_entrada',   label: 'Entrada',        icone: <Fingerprint size={26} /> },
  { tipo: 'saida_almoco',   label: 'Saída Almoço',   icone: <Coffee size={26} /> },
  { tipo: 'retorno_almoco', label: 'Retorno Almoço', icone: <CornerDownLeft size={26} /> },
  { tipo: 'hora_saida',     label: 'Saída',          icone: <Timer size={26} /> },
];

const STATUS_COLOR: Record<string, string> = {
  verde:      'text-primary',
  amarelo:    'text-amber-600',
  vermelho:   'text-red-600',
  incompleto: 'text-slate-400',
};

const STATUS_LABEL: Record<string, string> = {
  verde:      'Completo',
  amarelo:    'Irregular',
  vermelho:   'Parcial',
  incompleto: 'Em andamento',
};

interface RegistroHoje {
  horaEntrada:    string | null;
  saidaAlmoco:    string | null;
  retornoAlmoco:  string | null;
  horaSaida:      string | null;
  totalTrabalhado: string | null;
  status:         string;
}

export default function DashboardColaborador() {
  const { usuario } = useAuth();
  const [hora, setHora] = useState('');
  const [registro, setRegistro] = useState<RegistroHoje | null>(null);
  const [toast, setToast] = useState<{ msg: string; cor: 'ok' | 'erro' } | null>(null);
  const [loading, setLoading] = useState<TipoMarcacao | null>(null);
  const [sabadoSimplificado, setSabadoSimplificado] = useState(true);
  const [fusoHorario, setFusoHorario] = useState('America/Sao_Paulo');

  // D5 — inabilitado é somente leitura/exportação: esconde as marcações.
  const ehInabilitado = usuario?.inhabilitado === true;

  // Relógio em tempo real
  useEffect(() => {
    const tick = () => setHora(new Date().toLocaleTimeString('pt-BR', { timeZone: fusoHorario }));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [fusoHorario]);

  const buscarHoje = useCallback(async () => {
    try {
      const { data } = await api.get('/ponto/hoje');
      setRegistro(data.dados);
      setSabadoSimplificado(data.metadata?.sabadoSimplificado ?? true);
      setFusoHorario(data.metadata?.fusoHorario ?? 'America/Sao_Paulo');
    } catch {
      /* sem registro hoje ainda, normal */
    }
  }, []);

  useEffect(() => { buscarHoje(); }, [buscarHoje]);

  const showToast = (msg: string, cor: 'ok' | 'erro' = 'ok') => {
    setToast({ msg, cor });
    setTimeout(() => setToast(null), 3500);
  };

  const marcar = useCallback(async (tipo: TipoMarcacao) => {
    try {
      setLoading(tipo);
      await api.post('/ponto/marcar');
      await buscarHoje();
      showToast('Marcação registrada com sucesso!');
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { mensagem?: string } } })?.response?.data?.mensagem || 'Erro ao registrar ponto.';
      showToast(msg, 'erro');
    } finally {
      setLoading(null);
    }
  }, [buscarHoje]);

  // Detecta sábado no fuso da empresa retornado pelo backend.
  const ehSabado = new Date().toLocaleDateString('pt-BR', {
    timeZone: fusoHorario, weekday: 'short'
  }).toLowerCase().includes('sáb');

  const usarSabadoSimplificado = ehSabado && sabadoSimplificado;
  const botoesExibidos = usarSabadoSimplificado
    ? BOTOES.filter(b => b.tipo === 'hora_entrada' || b.tipo === 'hora_saida')
    : BOTOES;

  const isMarcado = (tipo: TipoMarcacao): boolean => {
    if (!registro) return false;
    const mapa: Record<TipoMarcacao, string | null> = {
      hora_entrada:   registro.horaEntrada,
      saida_almoco:   registro.saidaAlmoco,
      retorno_almoco: registro.retornoAlmoco,
      hora_saida:     registro.horaSaida,
    };
    return !!mapa[tipo];
  };

  const proximoTipo = (): TipoMarcacao | null => {
    for (const b of botoesExibidos) {
      if (!isMarcado(b.tipo)) return b.tipo;
    }
    return null;
  };

  const hoje = new Date().toLocaleDateString('pt-BR', {
    weekday: 'long', day: 'numeric', month: 'long', timeZone: fusoHorario,
  });

  return (
    <AppShell title={usuario?.nome || 'Meu Ponto'} subtitle="Registro de ponto">
      {/* Toast */}
      {toast && (
        <div
          className={`fixed top-16 left-1/2 -translate-x-1/2 z-50 px-5 py-3 rounded-xl border shadow-lg text-sm font-medium bg-white ${
            toast.cor === 'ok' ? 'border-emerald-200 text-emerald-700' : 'border-red-200 text-red-600'
          }`}
          role={toast.cor === 'ok' ? 'status' : 'alert'}
          aria-live={toast.cor === 'ok' ? 'polite' : 'assertive'}
          aria-atomic="true"
        >
          {toast.msg}
        </div>
      )}

      <div className="max-w-md mx-auto space-y-5">
        <PageHeader title="Meu Ponto" description="Registro de ponto." />
        {usuario?.alerta?.tipo === 'grace_period_colaborador' && (
          <div className="bg-amber-50 border border-amber-300 rounded-xl p-4 flex items-start gap-3" role="status">
            <AlertTriangle size={22} className="text-amber-600 shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-amber-800">Informação importante</p>
              <p className="text-xs text-amber-700 mt-1">
                As condições de uso desta empresa foram atualizadas. Por favor, notifique o seu administrador
                para que regularize a situação em até{' '}
                <strong>{usuario.alerta.diasRestantes} dia{usuario.alerta.diasRestantes !== 1 ? 's' : ''}</strong>.
              </p>
            </div>
          </div>
        )}

        {/* Clock Card */}
        <Card className="p-8 flex flex-col items-center text-center">
          <p className="text-slate-500 text-xs font-semibold uppercase tracking-[0.2em] mb-3 capitalize">{hoje}</p>
          <p className="text-6xl font-bold tracking-tighter text-slate-900 mb-5 tabular-nums">{hora}</p>
          <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider px-4 py-2 rounded-full bg-primary/10 text-primary">
            <span className="size-1.5 rounded-full bg-primary animate-pulse" /> Fuso da empresa
          </div>
        </Card>

        {/* Punch Buttons — ocultos para inabilitado (D5) */}
        {ehInabilitado ? (
          <Card className="p-6 text-center">
            <p className="text-sm font-semibold text-slate-700">Acesso somente leitura</p>
            <p className="text-xs text-slate-500 mt-1">
              Marcações de ponto desabilitadas. Consulte seu espelho e exporte o Excel normalmente.
            </p>
          </Card>
        ) : (
          <div className={`grid gap-3 ${usarSabadoSimplificado ? 'grid-cols-1' : 'grid-cols-2'}`}>
            {botoesExibidos.map(({ tipo, label, icone }) => {
              const marcado = isMarcado(tipo);
              const eProximo = proximoTipo() === tipo;
              const isLoading_ = loading === tipo;

              return (
                <button
                  key={tipo}
                  onClick={() => marcar(tipo)}
                  disabled={marcado || !eProximo || !!loading}
                  className={`flex flex-col items-center gap-3 p-6 rounded-xl transition-all active:scale-[0.98] text-xs font-semibold uppercase tracking-wider
                    ${marcado
                      ? 'border border-primary/25 bg-primary/10 text-primary cursor-default'
                      : eProximo
                        ? 'bg-primary text-primary-text hover:bg-primary-hover shadow-sm'
                        : 'hidden'
                    }`}
                >
                  {isLoading_
                    ? <div className="size-7 border-2 border-current border-t-transparent rounded-full animate-spin" />
                    : icone
                  }
                  {label}
                  {marcado && <span className="text-[10px] opacity-70 font-medium normal-case">✓ Registrado</span>}
                </button>
              );
            })}
          </div>
        )}

        {/* Daily Summary */}
        {registro && (
          <Card className="overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Resumo de Hoje</p>
              <span className={`text-xs font-semibold ${STATUS_COLOR[registro.status] || 'text-slate-400'}`}>
                ● {STATUS_LABEL[registro.status] || registro.status}
              </span>
            </div>
            {[
              { campo: registro.horaEntrada,   label: 'Entrada' },
              { campo: registro.saidaAlmoco,   label: 'Saída Almoço' },
              { campo: registro.retornoAlmoco, label: 'Retorno Almoço' },
              { campo: registro.horaSaida,     label: 'Saída' },
            ].map(({ campo, label }) => (
              <div key={label} className="flex justify-between px-5 py-3 border-b border-slate-100 last:border-0 text-sm">
                <span className="text-slate-500">{label}</span>
                <span className={campo ? 'font-medium text-slate-900' : 'text-slate-300'}>
                  {campo
                    ? (String(campo).includes('T') ? new Date(campo as string).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', timeZone: fusoHorario }) : String(campo).slice(0,5))
                    : '--:--'}
                </span>
              </div>
            ))}
            {registro.totalTrabalhado && (
              <div className="flex justify-between px-5 py-3 border-t border-slate-200 text-sm font-semibold bg-primary/5">
                <span className="text-primary">Total Trabalhado</span>
                <span className="text-primary">{registro.totalTrabalhado}</span>
              </div>
            )}
          </Card>
        )}
      </div>
    </AppShell>
  );
}
