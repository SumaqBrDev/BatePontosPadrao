import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import api from '../services/api';
import { LogOut, Fingerprint, Coffee, CornerDownLeft, Timer, CalendarDays, Settings } from 'lucide-react';


type TipoMarcacao = 'hora_entrada' | 'saida_almoco' | 'retorno_almoco' | 'hora_saida';

const BOTOES: { tipo: TipoMarcacao; label: string; icone: React.ReactNode }[] = [
  { tipo: 'hora_entrada',   label: 'Entrada',        icone: <Fingerprint size={28} /> },
  { tipo: 'saida_almoco',   label: 'Saída Almoço',   icone: <Coffee size={28} /> },
  { tipo: 'retorno_almoco', label: 'Retorno Almoço', icone: <CornerDownLeft size={28} /> },
  { tipo: 'hora_saida',     label: 'Saída',          icone: <Timer size={28} /> },
];

const STATUS_COLOR: Record<string, string> = {
  verde:      'text-primary',
  amarelo:    'text-amber-400',
  vermelho:   'text-red-400',
  incompleto: 'text-slate-500',
};

const STATUS_LABEL: Record<string, string> = {
  verde:      'Completo',
  amarelo:    'Incompleto',
  vermelho:   'Horas Extra / Irregular',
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
  const { usuario, logout } = useAuth();
  const navigate = useNavigate();
  const [hora, setHora] = useState('');
  const [registro, setRegistro] = useState<RegistroHoje | null>(null);
  const [toast, setToast] = useState<{ msg: string; cor: string } | null>(null);
  const [loading, setLoading] = useState<TipoMarcacao | null>(null);

  // Relógio em tempo real
  useEffect(() => {
    const tick = () => setHora(new Date().toLocaleTimeString('pt-BR', { timeZone: 'America/Sao_Paulo' }));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  const buscarHoje = useCallback(async () => {
    try {
      const { data } = await api.get('/ponto/hoje');
      setRegistro(data.dados);
    } catch {
      /* sem registro hoje ainda, normal */
    }
  }, []);

  useEffect(() => { buscarHoje(); }, [buscarHoje]);

  const showToast = (msg: string, cor = 'primary') => {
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
      showToast(msg, 'red-400');
    } finally {
      setLoading(null);
    }
  }, [buscarHoje]);

  // Detecta se hoje é sábado em America/Sao_Paulo
  const ehSabado = new Date().toLocaleDateString('pt-BR', {
    timeZone: 'America/Sao_Paulo', weekday: 'short'
  }).toLowerCase().includes('sáb');

  const botoesExibidos = ehSabado 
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
    weekday: 'long', day: 'numeric', month: 'long', timeZone: 'America/Sao_Paulo',
  });

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white pb-8">
      {/* Toast */}
      {toast && (
        <div className={`fixed top-4 left-1/2 -translate-x-1/2 z-50 px-6 py-3 rounded-xl border text-sm font-bold bg-[#161616] border-primary text-primary shadow-xl`}
          style={{ borderColor: 'var(--color-primary-border)', color: 'var(--color-primary)' }}>
          {toast.msg}
        </div>
      )}

      {/* Header */}
      <header className="sticky top-0 z-40 bg-[#161616]/95 backdrop-blur border-b border-white/5 px-4 py-3">
        <div className="max-w-md mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="size-9 rounded-lg flex items-center justify-center font-black text-sm"
              style={{ backgroundColor: 'var(--color-primary-bg)', color: 'var(--color-primary)' }}>
              {usuario?.nome.slice(0, 2).toUpperCase()}
            </div>
            <div>
              <p className="text-sm font-bold leading-none">{usuario?.nome}</p>
              <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Colaborador</p>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <button onClick={() => navigate('/trocar-senha')} className="size-9 flex items-center justify-center rounded-full hover:bg-white/5 text-slate-400 hover:text-primary transition-colors">
              <Settings size={18} />
            </button>
            <button onClick={logout} className="size-9 flex items-center justify-center rounded-full hover:bg-white/5 text-slate-400 hover:text-red-400 transition-colors">
              <LogOut size={18} />
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-md mx-auto p-4 space-y-5 pt-6">
        {/* Clock Card */}
        <div className="bg-[#161616] rounded-2xl p-8 border border-white/5 flex flex-col items-center text-center">
          <p className="text-slate-500 text-[10px] font-black uppercase tracking-[0.3em] mb-3 capitalize">{hoje}</p>
          <p className="text-6xl font-black tracking-tighter mb-5">{hora}</p>
          <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest px-4 py-2 rounded-full"
            style={{ backgroundColor: 'var(--color-primary-bg)', color: 'var(--color-primary)' }}>
            <span className="size-1.5 rounded-full animate-pulse"
              style={{ backgroundColor: 'var(--color-primary)' }} /> Servidor: São Paulo
          </div>
        </div>

        {/* Punch Buttons */}
        <div className={`grid gap-3 ${ehSabado ? 'grid-cols-1' : 'grid-cols-2'}`}>
          {botoesExibidos.map(({ tipo, label, icone }) => {
            const marcado = isMarcado(tipo);
            const eProximo = proximoTipo() === tipo;
            const isLoading_ = loading === tipo;

            return (
              <button
                key={tipo}
                onClick={() => marcar(tipo)}
                disabled={marcado || !eProximo || !!loading}
                className={`flex flex-col items-center gap-3 p-6 rounded-2xl transition-all active:scale-95 font-black text-[10px] uppercase tracking-widest
                  ${marcado
                    ? 'border cursor-default'
                    : eProximo
                      ? 'text-black shadow-xl hover:brightness-110 border-0'
                      : 'bg-white/5 text-slate-700 cursor-not-allowed hidden'
                  } ${!eProximo && !marcado ? 'opacity-30' : ''}`}
                style={marcado ? {
                  backgroundColor: 'var(--color-primary-bg)',
                  borderColor: 'var(--color-primary-border)',
                  color: 'var(--color-primary)',
                } : eProximo ? {
                  backgroundColor: 'var(--color-primary)',
                  boxShadow: '0 10px 15px -3px color-mix(in srgb, var(--color-primary) 20%, transparent)',
                } : {}}
              >
                {isLoading_
                  ? <div className="w-7 h-7 border-2 border-current border-t-transparent rounded-full animate-spin" />
                  : icone
                }
                {label}
                {marcado && <span className="text-[8px] opacity-70">✓ Registrado</span>}
              </button>
            );
          })}
        </div>

        {/* Daily Summary */}
        {registro && (
          <div className="bg-[#161616] rounded-2xl border border-white/5 overflow-hidden">
            <div className="px-5 py-4 border-b border-white/5 flex items-center justify-between">
              <p className="text-[10px] font-black uppercase tracking-widest text-slate-500">Resumo de Hoje</p>
              <span className={`text-[10px] font-black ${STATUS_COLOR[registro.status] || 'text-slate-500'}`}>
                ● {STATUS_LABEL[registro.status] || registro.status}
              </span>
            </div>
            {[
              { campo: registro.horaEntrada,   label: 'Entrada' },
              { campo: registro.saidaAlmoco,   label: 'Saída Almoço' },
              { campo: registro.retornoAlmoco, label: 'Retorno Almoço' },
              { campo: registro.horaSaida,     label: 'Saída' },
            ].map(({ campo, label }) => (
              <div key={label} className="flex justify-between px-5 py-3 border-b border-white/5 last:border-0 text-sm font-medium">
                <span className="text-slate-500">{label}</span>
                <span className={campo ? 'text-white' : 'text-slate-700'}>
                  {campo 
                    ? (String(campo).includes('T') ? new Date(campo as string).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', timeZone: 'America/Sao_Paulo' }) : String(campo).slice(0,5))
                    : '--:--'}
                </span>
              </div>
            ))}
            {registro.totalTrabalhado && (
              <div className="flex justify-between px-5 py-3 border-t text-sm font-black"
                style={{ backgroundColor: 'var(--color-primary-bg)', borderColor: 'var(--color-primary-border)' }}>
                <span style={{ color: 'var(--color-primary)' }}>Total Trabalhado</span>
                <span style={{ color: 'var(--color-primary)' }}>{registro.totalTrabalhado}</span>
              </div>
            )}
          </div>
        )}
      </main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 bg-[#161616]/95 backdrop-blur border-t border-white/5 pb-6 pt-3 z-40">
        <div className="max-w-md mx-auto flex items-center justify-around px-8">
          <button onClick={() => navigate('/dashboard')} className="flex flex-col items-center gap-1"
            style={{ color: 'var(--color-primary)' }}>
            <Fingerprint size={20} />
            <span className="text-[9px] font-black uppercase tracking-widest">Ponto</span>
          </button>
          <button onClick={() => navigate('/espelho')} className="flex flex-col items-center gap-1 text-slate-500 hover:text-primary transition-colors">
            <CalendarDays size={20} />
            <span className="text-[9px] font-black uppercase tracking-widest">Espelho</span>
          </button>
          <button onClick={() => navigate('/trocar-senha')} className="flex flex-col items-center gap-1 text-slate-500 hover:text-primary transition-colors">
            <Settings size={20} />
            <span className="text-[9px] font-black uppercase tracking-widest">Conta</span>
          </button>
        </div>
      </nav>
    </div>
  );
}
