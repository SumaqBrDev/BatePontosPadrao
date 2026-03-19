import { useState, useEffect, useCallback } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import api from '../services/api';
import { ArrowLeft, Download, ChevronLeft, ChevronRight, CalendarPlus } from 'lucide-react';

const MESES = [
  'Janeiro','Fevereiro','Março','Abril','Maio','Junho',
  'Julho','Agosto','Setembro','Outubro','Novembro','Dezembro'
];

interface UsuarioInfo {
  id: string;
  nomeCompleto: string;
  email: string;
  tipo: string;
}

interface Registro {
  id: string;
  dataRegistro: string;
  horaEntrada: string | null;
  saidaAlmoco: string | null;
  retornoAlmoco: string | null;
  horaSaida: string | null;
  totalTrabalhado: string | null;
  status: 'verde' | 'amarelo' | 'vermelho' | 'incompleto';
  editado: boolean;
  historicos?: { justificativa: string; dataEdicao: string }[];
}

interface Dados {
  usuario: UsuarioInfo;
  periodo: string;
  registros: Registro[];
}

const STATUS_CONFIG = {
  verde:      { dot: 'bg-[#a6d63d]', cls: 'bg-[#a6d63d]/10 border-[#a6d63d]/20 text-[#a6d63d]', label: 'Completo' },
  amarelo:    { dot: 'bg-amber-400', cls: 'bg-amber-400/10 border-amber-400/20 text-amber-400', label: 'Incompleto' },
  vermelho:   { dot: 'bg-red-500',   cls: 'bg-red-500/10 border-red-500/20 text-red-400',       label: 'Irregular' },
  incompleto: { dot: 'bg-slate-600', cls: 'bg-white/5 border-white/10 text-slate-500',           label: 'Pendente' },
};

function fmt(t: string | null) {
  if (!t) return '--:--';
  if (t.includes('T')) return new Date(t).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', timeZone: 'America/Sao_Paulo' });
  return String(t).slice(0, 5);
}
function fmtData(d: string) {
  if (!d) return '';
  return new Date(d).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'UTC' });
}

export default function RelatorioDetalhadoPage() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const userId = params.get('userId') || '';

  const now = new Date(new Date().toLocaleString('en-US', { timeZone: 'America/Sao_Paulo' }));
  const [mes, setMes] = useState(now.getMonth() + 1);
  const [ano, setAno] = useState(now.getFullYear());
  const [dados, setDados] = useState<Dados | null>(null);
  const [loading, setLoading] = useState(true);
  const [expandedRow, setExpandedRow] = useState<string | null>(null);
  const [toast, setToast] = useState<{ msg: string; tipo: 'ok' | 'erro' } | null>(null);
  const [preenchendoFaltantes, setPreenchendoFaltantes] = useState(false);

  const mesAtual = now.getMonth() + 1;
  const anoAtual = now.getFullYear();
  const isMesAnterior = ano < anoAtual || (ano === anoAtual && mes < mesAtual);

  const showToast = (msg: string, tipo: 'ok' | 'erro' = 'ok') => {
    setToast({ msg, tipo });
    setTimeout(() => setToast(null), 5000);
  };

  const carregar = useCallback(async (m: number, a: number) => {
    if (!userId) return;
    setLoading(true);
    try {
      const { data } = await api.get(`/admin/relatorio/detalhado?userId=${userId}&mes=${m}&ano=${a}`);
      setDados(data.dados);
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => { carregar(mes, ano); }, [mes, ano, carregar]);

  const navMes = (delta: number) => {
    let m = mes + delta;
    let a = ano;
    if (m > 12) { m = 1; a++; }
    if (m < 1)  { m = 12; a--; }
    // Não avança para meses futuros
    if (a > anoAtual || (a === anoAtual && m > mesAtual)) return;
    setMes(m); setAno(a);
  };

  const periodoLabel = `${MESES[mes - 1]} ${ano}`;

  const preencherFaltantes = async () => {
    if (!dados) return;
    setPreenchendoFaltantes(true);
    try {
      const { data } = await api.post('/admin/relatorio/preencher-faltantes', {
        userId: dados.usuario.id,
        mes,
        ano,
      });
      showToast(data.mensagem, data.adicionados > 0 ? 'ok' : 'erro');
      if (data.adicionados > 0) await carregar(mes, ano);
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { mensagem?: string } } })?.response?.data?.mensagem || 'Erro ao preencher dias faltantes.';
      showToast(msg, 'erro');
    } finally {
      setPreenchendoFaltantes(false);
    }
  };

  function calcExtra(totalStr: string | null, dtStr: string): string {
    if (!totalStr) return '';
    const dt = new Date(dtStr);
    const dayOfWeek = dt.getUTCDay(); // 0=Sun, 1=Mon... 6=Sat
    let baseMinutes = 0;
    if (dayOfWeek >= 1 && dayOfWeek <= 5) baseMinutes = 8 * 60;
    else if (dayOfWeek === 6) baseMinutes = 4 * 60;
    else return ''; // Domingo

    const [h, m] = totalStr.split(':').map(Number);
    const totalMin = (h || 0) * 60 + (m || 0);
    const extraMin = totalMin - baseMinutes;
    if (extraMin <= 0) return '';
    
    const hEx = Math.floor(extraMin / 60);
    const mEx = extraMin % 60;
    return `${String(hEx).padStart(2, '0')}:${String(mEx).padStart(2, '0')}`;
  }

  // Excel Export via backend — preserva 100% o design do template
  const exportarExcel = async () => {
    if (!dados) return;
    try {
      const res = await api.get(`/admin/relatorio/exportar-excel?userId=${dados.usuario.id}&mes=${mes}&ano=${ano}`, {
        responseType: 'blob'
      });
      const href = URL.createObjectURL(res.data);
      const a = document.createElement('a');
      a.href = href;
      a.download = `${dados.usuario.nomeCompleto} - ${MESES[mes - 1].toUpperCase()}${ano}.xlsx`;
      a.click();
      URL.revokeObjectURL(href);
      showToast('Excel exportado com sucesso!', 'ok');
    } catch (err) {
      console.error(err);
      showToast('Erro ao exportar Excel.', 'erro');
    }
  };

  const completos   = dados?.registros.filter(r => r.status === 'verde').length ?? 0;
  const incompletos = dados?.registros.filter(r => r.status === 'amarelo' || r.status === 'incompleto').length ?? 0;
  const problemas   = dados?.registros.filter(r => r.status === 'vermelho').length ?? 0;

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white pb-12">
      {/* Toast */}
      {toast && (
        <div className={`fixed top-4 left-1/2 -translate-x-1/2 z-50 px-6 py-3 rounded-xl border text-sm font-bold shadow-xl ${
          toast.tipo === 'ok' ? 'bg-[#161616] border-[#a6d63d]/30 text-[#a6d63d]' : 'bg-[#161616] border-red-500/30 text-red-400'
        }`}>
          {toast.msg}
        </div>
      )}

      <header className="sticky top-0 z-40 bg-[#161616]/95 backdrop-blur border-b border-white/5 px-4 py-4">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button onClick={() => navigate(-1)} className="text-[#a6d63d] hover:scale-110 transition-transform">
              <ArrowLeft size={22} />
            </button>
            <div>
              <h1 className="font-black text-sm uppercase tracking-widest">Relatório Detalhado</h1>
              {dados && <p className="text-[10px] text-slate-500">{dados.usuario.nomeCompleto}</p>}
            </div>
          </div>
          <div className="flex items-center gap-2">
            {isMesAnterior && dados && (
              <button
                onClick={preencherFaltantes}
                disabled={preenchendoFaltantes}
                className="flex items-center gap-2 px-4 py-2 bg-white/5 border border-white/10 text-slate-400 hover:text-white hover:border-white/20 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all disabled:opacity-50"
              >
                {preenchendoFaltantes
                  ? <div className="w-3.5 h-3.5 border-2 border-current border-t-transparent rounded-full animate-spin" />
                  : <CalendarPlus size={14} />}
                Preencher Faltantes
              </button>
            )}
            <button
              onClick={exportarExcel}
              disabled={!dados || dados.registros.length === 0}
              className="flex items-center gap-2 px-4 py-2 bg-[#a6d63d]/10 border border-[#a6d63d]/20 text-[#a6d63d] rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-[#a6d63d] hover:text-black transition-all disabled:opacity-40"
            >
              <Download size={14} /> Excel
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto p-4 pt-6 space-y-5">
        {/* Employee Card */}
        {dados && (
          <div className="bg-[#161616] rounded-2xl border border-white/5 p-5 flex items-center gap-4">
            <div className="size-14 rounded-full bg-[#a6d63d]/10 flex items-center justify-center font-black text-[#a6d63d] text-lg">
              {dados.usuario.nomeCompleto.split(' ').map(n => n[0]).slice(0, 2).join('')}
            </div>
            <div>
              <p className="font-black text-base">{dados.usuario.nomeCompleto}</p>
              <p className="text-xs text-slate-500">{dados.usuario.email}</p>
              <span className="inline-block mt-1 px-2 py-0.5 rounded-full text-[8px] font-black uppercase tracking-widest bg-[#a6d63d]/10 border border-[#a6d63d]/20 text-[#a6d63d]">
                {dados.usuario.tipo}
              </span>
            </div>
          </div>
        )}

        {/* Month Nav */}
        <div className="flex items-center justify-between bg-[#161616] rounded-2xl border border-white/5 px-6 py-4">
          <button onClick={() => navMes(-1)} className="text-slate-500 hover:text-[#a6d63d] transition-colors p-1">
            <ChevronLeft size={20} />
          </button>
          <span className="font-black text-sm uppercase tracking-widest capitalize">{periodoLabel}</span>
          <button onClick={() => navMes(+1)} disabled={mes === mesAtual && ano === anoAtual} className="text-slate-500 hover:text-[#a6d63d] transition-colors p-1 disabled:opacity-30">
            <ChevronRight size={20} />
          </button>
        </div>

        {/* Summary Pills */}
        <div className="grid grid-cols-3 gap-3">
          {[
            { label: 'Completos',   value: completos,   c: 'text-[#a6d63d] bg-[#a6d63d]/10 border-[#a6d63d]/20' },
            { label: 'Parciais',    value: incompletos, c: 'text-amber-400 bg-amber-400/10 border-amber-400/20' },
            { label: 'Irregulares', value: problemas,   c: 'text-red-400 bg-red-500/10 border-red-500/20' },
          ].map(p => (
            <div key={p.label} className={`flex flex-col items-center p-4 rounded-xl border ${p.c}`}>
              <span className="text-2xl font-black italic">{p.value}</span>
              <span className="text-[9px] font-black uppercase tracking-widest opacity-70 mt-1">{p.label}</span>
            </div>
          ))}
        </div>

        {/* Table */}
        <div className="bg-[#161616] rounded-2xl border border-white/5 overflow-hidden">
          {loading ? (
            <div className="flex justify-center py-16">
              <div className="w-8 h-8 border-2 border-[#a6d63d] border-t-transparent rounded-full animate-spin" />
            </div>
          ) : !dados || dados.registros.length === 0 ? (
            <div className="text-center py-16 text-slate-600 font-black">Nenhum registro em {periodoLabel}.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[680px]">
                <thead>
                  <tr className="border-b border-white/5 text-[9px] font-black uppercase tracking-[0.15em] text-slate-600">
                    <th className="p-4 pl-6 text-left">Data</th>
                    <th className="p-3 text-center">Entrada</th>
                    <th className="p-3 text-center">Al. Saída</th>
                    <th className="p-3 text-center">Al. Retorno</th>
                    <th className="p-3 text-center">Saída</th>
                    <th className="p-3 text-center">Total</th>
                    <th className="p-4 pr-6 text-center">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {dados.registros.map(r => {
                    const cfg = STATUS_CONFIG[r.status];
                    const hasHistorico = (r.historicos?.length ?? 0) > 0;
                    return (
                      <>
                        <tr
                          key={r.id}
                          className={`hover:bg-white/5 transition-colors ${hasHistorico ? 'cursor-pointer' : ''}`}
                          onClick={() => hasHistorico && setExpandedRow(expandedRow === r.id ? null : r.id)}
                        >
                          <td className="p-4 pl-6 text-sm font-bold capitalize">
                            {fmtData(r.dataRegistro)}
                            {r.editado && <span className="ml-2 text-[8px] font-black text-[#a6d63d]/60 uppercase tracking-widest">editado</span>}
                          </td>
                          <td className="p-3 text-center text-sm font-medium">{fmt(r.horaEntrada)}</td>
                          <td className="p-3 text-center text-sm font-medium">{fmt(r.saidaAlmoco)}</td>
                          <td className="p-3 text-center text-sm font-medium">{fmt(r.retornoAlmoco)}</td>
                          <td className="p-3 text-center text-sm font-medium">{fmt(r.horaSaida)}</td>
                          <td className="p-3 text-center text-sm font-black">{r.totalTrabalhado ? String(r.totalTrabalhado).slice(0,5) : '--'}</td>
                          <td className="p-4 pr-6 text-center">
                            <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[9px] font-black uppercase tracking-widest border ${cfg?.cls}`}>
                              <span className={`size-1.5 rounded-full ${cfg?.dot}`} />
                              {cfg?.label}
                            </span>
                          </td>
                        </tr>
                        {expandedRow === r.id && hasHistorico && (
                          <tr key={`${r.id}-hist`} className="bg-[#a6d63d]/5">
                            <td colSpan={7} className="px-6 py-3">
                              <p className="text-[9px] font-black uppercase tracking-widest text-[#a6d63d] mb-2">Histórico de Edições</p>
                              {r.historicos!.map((h, i) => (
                                <div key={i} className="text-xs text-slate-400 mb-1">
                                  <span className="text-slate-500 mr-2">{new Date(h.dataEdicao).toLocaleString('pt-BR')}</span>
                                  {h.justificativa}
                                </div>
                              ))}
                            </td>
                          </tr>
                        )}
                      </>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
