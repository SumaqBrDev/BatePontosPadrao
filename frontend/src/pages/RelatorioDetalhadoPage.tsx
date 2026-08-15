import { Fragment, useState, useEffect, useCallback } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import api from '../services/api';
import AppShell from '../components/AppShell';
import { Card, Spinner, StatusPill, btnPrimary, btnOutline } from '../components/ui';
import { Download, ChevronLeft, ChevronRight, CalendarPlus } from 'lucide-react';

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
  verde:      { dot: 'bg-primary',    cls: 'bg-primary/10 border-primary/25 text-primary',        label: 'Completo' },
  amarelo:    { dot: 'bg-amber-400',  cls: 'bg-amber-50 border-amber-200 text-amber-700',          label: 'Incompleto' },
  vermelho:   { dot: 'bg-red-500',    cls: 'bg-red-50 border-red-200 text-red-700',                label: 'Irregular' },
  incompleto: { dot: 'bg-slate-400',  cls: 'bg-slate-100 border-slate-200 text-slate-600',         label: 'Pendente' },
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

  useEffect(() => {
    if (!userId) {
      setLoading(false);
      return;
    }
    carregar(mes, ano);
  }, [mes, ano, carregar, userId]);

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
    <AppShell title="Relatório Detalhado" subtitle={dados ? dados.usuario.nomeCompleto : periodoLabel}>
      {/* Toast */}
      {toast && (
        <div className={`fixed top-16 left-1/2 -translate-x-1/2 z-50 px-5 py-3 rounded-xl border shadow-lg text-sm font-medium bg-white ${
          toast.tipo === 'ok' ? 'border-emerald-200 text-emerald-700' : 'border-red-200 text-red-600'
        }`}>
          {toast.msg}
        </div>
      )}

      <div className="max-w-4xl mx-auto space-y-5">
        {/* Action row */}
        <div className="flex items-center justify-between gap-3">
          <button onClick={() => navigate(-1)} className={btnOutline}>
            <ChevronLeft size={16} /> Voltar
          </button>
          <div className="flex items-center gap-2">
            {isMesAnterior && dados && (
              <button
                onClick={preencherFaltantes}
                disabled={preenchendoFaltantes}
                className={btnOutline}
              >
                {preenchendoFaltantes
                  ? <span className="size-3.5 border-2 border-current border-t-transparent rounded-full animate-spin" />
                  : <CalendarPlus size={14} />}
                Preencher Faltantes
              </button>
            )}
            <button
              onClick={exportarExcel}
              disabled={!dados || dados.registros.length === 0}
              className={btnPrimary}
            >
              <Download size={14} /> Excel
            </button>
          </div>
        </div>

        {/* Employee Card */}
        {dados && (
          <Card className="p-5 flex items-center gap-4">
            <div className="size-14 rounded-full flex items-center justify-center font-bold text-lg bg-primary/10 text-primary flex-shrink-0">
              {dados.usuario.nomeCompleto.split(' ').map(n => n[0]).slice(0, 2).join('')}
            </div>
            <div className="min-w-0">
              <p className="font-semibold text-base text-slate-900 truncate">{dados.usuario.nomeCompleto}</p>
              <p className="text-xs text-slate-500 truncate">{dados.usuario.email}</p>
              <span className="inline-block mt-1">
                <StatusPill tone="primary">{dados.usuario.tipo}</StatusPill>
              </span>
            </div>
          </Card>
        )}

        {/* Month Nav */}
        <div className="flex items-center justify-between bg-white border border-slate-200 rounded-xl px-6 py-4">
          <button onClick={() => navMes(-1)} className="text-slate-400 hover:text-primary transition-colors p-1" aria-label="Mês anterior">
            <ChevronLeft size={20} />
          </button>
          <span className="font-semibold text-sm text-slate-900 capitalize">{periodoLabel}</span>
          <button onClick={() => navMes(+1)} disabled={mes === mesAtual && ano === anoAtual} className="text-slate-400 hover:text-primary transition-colors p-1 disabled:opacity-30" aria-label="Próximo mês">
            <ChevronRight size={20} />
          </button>
        </div>

        {/* Summary Pills */}
        <div className="grid grid-cols-3 gap-3">
          {[
            { label: 'Completos',   value: completos,   c: 'bg-primary/10 border-primary/20 text-primary' },
            { label: 'Parciais',    value: incompletos, c: 'bg-amber-50 border-amber-200 text-amber-700' },
            { label: 'Irregulares', value: problemas,   c: 'bg-red-50 border-red-200 text-red-700' },
          ].map(p => (
            <div key={p.label} className={`flex flex-col items-center p-4 rounded-xl border ${p.c}`}>
              <span className="text-2xl font-bold">{p.value}</span>
              <span className="text-[11px] font-semibold uppercase tracking-wider opacity-70 mt-1">{p.label}</span>
            </div>
          ))}
        </div>

        {/* Table */}
        <Card className="overflow-hidden">
          {loading ? (
            <div className="flex justify-center py-16"><Spinner /></div>
          ) : !userId ? (
            <div className="flex flex-col items-center gap-4 py-16 text-center">
              <p className="text-slate-600 font-medium">Selecione um colaborador para visualizar o relatório detalhado.</p>
              <button onClick={() => navigate('/admin')} className={btnOutline}>
                Voltar ao dashboard
              </button>
            </div>
          ) : !dados || dados.registros.length === 0 ? (
            <div className="text-center py-16 text-slate-500 font-medium">Nenhum registro em {periodoLabel}.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[680px]">
                <thead>
                  <tr className="border-b border-slate-200 text-xs font-semibold text-slate-500">
                    <th className="p-4 pl-6 text-left">Data</th>
                    <th className="p-3 text-center">Entrada</th>
                    <th className="p-3 text-center">Al. Saída</th>
                    <th className="p-3 text-center">Al. Retorno</th>
                    <th className="p-3 text-center">Saída</th>
                    <th className="p-3 text-center">Total</th>
                    <th className="p-4 pr-6 text-center">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {dados.registros.map(r => {
                    const cfg = STATUS_CONFIG[r.status];
                    const hasHistorico = (r.historicos?.length ?? 0) > 0;
                    return (
                      <Fragment key={r.id}>
                        <tr
                          className={`hover:bg-slate-50 transition-colors ${hasHistorico ? 'cursor-pointer' : ''}`}
                          onClick={() => hasHistorico && setExpandedRow(expandedRow === r.id ? null : r.id)}
                        >
                          <td className="p-4 pl-6 text-sm font-medium text-slate-900">
                            {fmtData(r.dataRegistro)}
                            {r.editado && <span className="ml-2 text-[10px] font-semibold uppercase tracking-wider text-primary">editado</span>}
                          </td>
                          <td className="p-3 text-center text-sm text-slate-600">{fmt(r.horaEntrada)}</td>
                          <td className="p-3 text-center text-sm text-slate-600">{fmt(r.saidaAlmoco)}</td>
                          <td className="p-3 text-center text-sm text-slate-600">{fmt(r.retornoAlmoco)}</td>
                          <td className="p-3 text-center text-sm text-slate-600">{fmt(r.horaSaida)}</td>
                          <td className="p-3 text-center text-sm font-semibold text-slate-900">{r.totalTrabalhado ? String(r.totalTrabalhado).slice(0,5) : '--'}</td>
                          <td className="p-4 pr-6 text-center">
                            <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold border ${cfg.cls}`}>
                              <span className={`size-1.5 rounded-full ${cfg.dot}`} />
                              {cfg.label}
                            </span>
                          </td>
                        </tr>
                        {expandedRow === r.id && hasHistorico && (
                          <tr style={{ backgroundColor: 'var(--color-primary-bg)' }}>
                            <td colSpan={7} className="px-6 py-3">
                              <p className="text-[11px] font-semibold uppercase tracking-wider mb-2 text-primary">Histórico de Edições</p>
                              {r.historicos!.map((h, i) => (
                                <div key={i} className="text-xs text-slate-600 mb-1">
                                  <span className="text-slate-400 mr-2">{new Date(h.dataEdicao).toLocaleString('pt-BR')}</span>
                                  {h.justificativa}
                                </div>
                              ))}
                            </td>
                          </tr>
                        )}
                      </Fragment>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      </div>
    </AppShell>
  );
}
