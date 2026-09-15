import { Fragment, useState, useEffect, useCallback } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../contexts/useAuth';
import AppShell from '../components/AppShell';
import { PageHeader } from '../components/ui';
import { BackButton, Card, SkeletonBlock, SkeletonCard, StatusPill, Modal, inputCls, labelCls, btnPrimary, btnOutline } from '../components/ui';
import { Download, ChevronLeft, ChevronRight, CalendarPlus, Sun, CalendarOff, Check } from 'lucide-react';

const MESES = [
  'Janeiro','Fevereiro','Março','Abril','Maio','Junho',
  'Julho','Agosto','Setembro','Outubro','Novembro','Dezembro'
];

interface UsuarioInfo {
  id: string;
  nomeCompleto: string;
  email: string;
  tipo: string;
  salario?: number | string | null;
  horasMensuais?: number | null;
}

interface Registro {
  id: string;
  dataRegistro: string;
  horaEntrada: string | null;
  saidaAlmoco: string | null;
  retornoAlmoco: string | null;
  horaSaida: string | null;
  totalTrabalhado: string | null;
  horasExtras?: string | null;
  status: 'verde' | 'amarelo' | 'vermelho' | 'incompleto';
  editado: boolean;
  feriado?: boolean;
  faltou?: boolean;
  historicos?: { justificativa: string; dataEdicao: string }[];
}

interface StatusModalState {
  tipo: 'feriado' | 'desmarcar-feriado' | 'faltou' | 'desmarcar-faltou';
  registro: Registro;
}

interface Dados {
  usuario: UsuarioInfo;
  periodo: string;
  cargaHorariaDiaria?: number;
  registros: Registro[];
}

const STATUS_CONFIG = {
  verde:      { dot: 'bg-primary',    cls: 'bg-primary/10 border-primary/25 text-primary',        label: 'Completo' },
  amarelo:    { dot: 'bg-amber-400',  cls: 'bg-amber-50 border-amber-200 text-amber-700',          label: 'Irregular' },
  vermelho:   { dot: 'bg-red-500',    cls: 'bg-red-50 border-red-200 text-red-700',                label: 'Parcial' },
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

function getNowBRT() {
  return new Date(new Date().toLocaleString('en-US', { timeZone: 'America/Sao_Paulo' }));
}

// Verifica se um dataRegistro (ISO string de banco) é o dia de hoje no BRT
function isToday(dataRegistro: string): boolean {
  const brt = getNowBRT();
  const hoje = `${brt.getFullYear()}-${String(brt.getMonth()+1).padStart(2,'0')}-${String(brt.getDate()).padStart(2,'0')}`;
  const dt = new Date(dataRegistro);
  const reg = `${dt.getUTCFullYear()}-${String(dt.getUTCMonth()+1).padStart(2,'0')}-${String(dt.getUTCDate()).padStart(2,'0')}`;
  return hoje === reg;
}

function parseWorkedMinutes(value: string | null): number {
  if (!value) return 0;

  const timeMatch = String(value).match(/^(\d{1,3}):(\d{2})(?::\d{2})?$/);
  if (timeMatch) {
    const hours = Number(timeMatch[1]);
    const minutes = Number(timeMatch[2]);
    if (Number.isFinite(hours) && Number.isFinite(minutes)) {
      return hours * 60 + minutes;
    }
  }

  const date = new Date(value);
  if (!Number.isNaN(date.getTime())) {
    return date.getUTCHours() * 60 + date.getUTCMinutes();
  }

  return 0;
}

function formatWorkedMinutes(totalMinutes: number): string {
  const safe = Math.max(0, Math.floor(totalMinutes));
  const hours = Math.floor(safe / 60);
  const minutes = safe % 60;
  return `${hours}h${String(minutes).padStart(2, '0')}`;
}

function formatCurrency(value: number): string {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
}

function toMoneyNumber(value: number | string | null | undefined): number | null {
  if (value == null) return null;
  const parsed = typeof value === 'string' ? Number(value) : value;
  return Number.isFinite(parsed) ? parsed : null;
}

function SalarioGauge({ atual, maximo }: { atual: number; maximo: number }) {
  const pct = maximo > 0 ? Math.min(Math.max(atual / maximo, 0), 1) : 0;
  const dash = Math.PI * 60 * pct;
  const total = Math.PI * 60;
  return (
    <svg viewBox="0 0 160 96" className="w-40 h-24" aria-hidden="true">
      <path d="M 20 80 A 60 60 0 0 1 140 80" fill="none" stroke="#e2e8f0" strokeWidth="12" strokeLinecap="round" />
      <path d="M 20 80 A 60 60 0 0 1 140 80" fill="none" stroke="var(--color-primary)" strokeWidth="12" strokeLinecap="round" strokeDasharray={`${dash} ${total}`} />
      <text x="80" y="76" textAnchor="middle" className="fill-slate-700 text-sm font-bold">{Math.round(pct * 100)}%</text>
    </svg>
  );
}

function RelatorioDetalhadoSkeleton() {
  return (
    <>
      <SkeletonCard>
        <div className="flex items-center gap-4">
          <SkeletonBlock className="size-14 rounded-full flex-shrink-0" />
          <div className="space-y-2 flex-1 min-w-0">
            <SkeletonBlock className="h-4 w-56 max-w-full" />
            <SkeletonBlock className="h-3 w-72 max-w-full" />
            <SkeletonBlock className="h-6 w-24 rounded-full" />
          </div>
        </div>
      </SkeletonCard>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[0, 1, 2, 3].map((i) => (
          <SkeletonCard key={i} />
        ))}
      </div>

      <SkeletonCard className="overflow-hidden p-0">
        <div className="px-5 py-4 border-b border-primary/10 flex items-center justify-between">
          <SkeletonBlock className="h-4 w-40" />
          <SkeletonBlock className="h-3 w-32" />
        </div>
        <div className="divide-y divide-primary/10">
          {[0, 1, 2, 3, 4].map((i) => (
            <div key={i} className="p-4 flex items-center gap-4">
              <SkeletonBlock className="h-4 w-24" />
              <SkeletonBlock className="h-4 flex-1" />
              <SkeletonBlock className="h-4 w-16" />
              <SkeletonBlock className="h-6 w-20 rounded-full" />
            </div>
          ))}
        </div>
      </SkeletonCard>
    </>
  );
}

export default function RelatorioDetalhadoPage() {
  const navigate = useNavigate();
  const { usuario } = useAuth();
  const [params] = useSearchParams();
  const userId = params.get('userId') || '';

  const now = new Date(new Date().toLocaleString('en-US', { timeZone: 'America/Sao_Paulo' }));
  const mesParam = Number(params.get('mes'));
  const anoParam = Number(params.get('ano'));
  const [mes, setMes] = useState(mesParam >= 1 && mesParam <= 12 ? mesParam : now.getMonth() + 1);
  const [ano, setAno] = useState(anoParam > 2000 ? anoParam : now.getFullYear());
  const [dados, setDados] = useState<Dados | null>(null);
  const [loading, setLoading] = useState(true);
  const [expandedRow, setExpandedRow] = useState<string | null>(null);
  const [toast, setToast] = useState<{ msg: string; tipo: 'ok' | 'erro' } | null>(null);
  const [preenchendoFaltantes, setPreenchendoFaltantes] = useState(false);
  const [statusModal, setStatusModal] = useState<StatusModalState | null>(null);
  const [statusJustificativa, setStatusJustificativa] = useState('');
  const [statusLoading, setStatusLoading] = useState(false);
  const [colaboradores, setColaboradores] = useState<{ id: string; nomeCompleto: string }[]>([]);

  // WU3 — Faltou é admin-only; esta página é exclusiva de admin, mas a checagem
  // explícita garante que o toggle nunca apareça para outro perfil (spec).
  const ehAdmin = usuario?.tipo === 'administrador' || usuario?.tipo === 'super_admin';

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
      setDados(null);
      return;
    }
    carregar(mes, ano);
  }, [mes, ano, carregar, userId]);

  useEffect(() => {
    const carregarColaboradores = async () => {
      try {
        const { data } = await api.get('/admin/funcionarios');
        if (data.sucesso && Array.isArray(data.dados)) {
          setColaboradores(
            data.dados
              .filter((c: { id: string; nomeCompleto: string; tipo: string }) => c.tipo !== 'administrador')
              .map((c: { id: string; nomeCompleto: string }) => ({
              id: c.id,
              nomeCompleto: c.nomeCompleto,
            }))
          );
        }
      } catch {
        // Silencioso — o seletor simplesmente fica vazio
      }
    };
    carregarColaboradores();
  }, []);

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

  // WU3/WU6 — Feriado/Faltou com justificativa; o backend revalida e audita.
  const confirmarStatus = async () => {
    if (!statusModal) return;
    const { tipo, registro } = statusModal;
    const marcando = tipo === 'feriado' || tipo === 'faltou';
    if (marcando && statusJustificativa.trim().length < 10) {
      showToast('A justificativa deve ter no mínimo 10 caracteres.', 'erro');
      return;
    }
    setStatusLoading(true);
    try {
      if (tipo === 'feriado' || tipo === 'desmarcar-feriado') {
        await api.patch(`/ponto/editar/${registro.id}`, {
          feriado: tipo === 'feriado',
          justificativa: statusJustificativa,
        });
        showToast(tipo === 'feriado' ? 'Dia marcado como feriado.' : 'Feriado desmarcado.', 'ok');
      } else {
        await api.patch(`/ponto/faltou/${registro.id}`, {
          faltou: tipo === 'faltou',
          ...(statusJustificativa.trim() ? { justificativa: statusJustificativa.trim() } : {}),
        });
        showToast(tipo === 'faltou' ? 'Falta registrada.' : 'Falta removida.', 'ok');
      }
      setStatusModal(null);
      setStatusJustificativa('');
      await carregar(mes, ano);
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { mensagem?: string } } })?.response?.data?.mensagem || 'Erro ao atualizar o status.';
      showToast(msg, 'erro');
    } finally {
      setStatusLoading(false);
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
  const totalDiasRegistrados = dados?.registros.length ?? 0;
  const totalMinutosTrabalhados = (dados?.registros ?? []).reduce(
    (sum, r) => sum + parseWorkedMinutes(r.totalTrabalhado),
    0,
  );
  const totalTrabalhadoLabel = formatWorkedMinutes(totalMinutosTrabalhados);
  const totalMinutosExtra = (dados?.registros ?? []).reduce(
    (sum, r) => sum + parseWorkedMinutes(r.horasExtras ?? null),
    0,
  );
  const totalMinutosNormales = Math.max(0, totalMinutosTrabalhados - totalMinutosExtra);
  const totalNormalesLabel = formatWorkedMinutes(totalMinutosNormales);
  const totalExtraLabel = formatWorkedMinutes(totalMinutosExtra);
  const salarioMensal = toMoneyNumber(dados?.usuario.salario);
  const horasMensuais = dados?.usuario.horasMensuais ?? null;
  const salarioAcumulado = salarioMensal && horasMensuais
    ? Math.min(totalMinutosTrabalhados * (salarioMensal / (horasMensuais * 60)), salarioMensal)
    : null;
  const percentualSalario = salarioMensal && salarioAcumulado !== null
    ? Math.min((salarioAcumulado / salarioMensal) * 100, 100)
    : null;

  return (
    <AppShell title="Relatório Detalhado" subtitle={dados ? dados.usuario.nomeCompleto : periodoLabel}>
      {/* Toast */}
      {toast && (
        <div className={`fixed top-16 left-1/2 -translate-x-1/2 z-50 px-5 py-3 rounded-xl border shadow-lg text-sm font-medium bg-white ${
          toast.tipo === 'ok' ? 'border-emerald-200 text-emerald-700' : 'border-red-200 text-red-600'
        }`} role={toast.tipo === 'ok' ? 'status' : 'alert'} aria-live={toast.tipo === 'ok' ? 'polite' : 'assertive'} aria-atomic="true">
          {toast.msg}
        </div>
      )}

      <div className="max-w-4xl mx-auto space-y-5">
        <PageHeader title="Relatório Detalhado" description="Acompanhamento de jornada e registros." />
        {/* Action row */}
        <div className="flex items-center justify-between gap-3">
          <BackButton label="Voltar" />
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

        {/* Month Nav */}
        <div className="flex items-center justify-between bg-primary/[0.04] border border-primary/15 rounded-xl px-6 py-4">
          <button onClick={() => navMes(-1)} className="text-slate-400 hover:text-primary transition-colors p-1" aria-label="Mês anterior">
            <ChevronLeft size={20} />
          </button>
          <span className="font-semibold text-sm text-slate-900 capitalize">{periodoLabel}</span>
          <button onClick={() => navMes(+1)} disabled={mes === mesAtual && ano === anoAtual} className="text-slate-400 hover:text-primary transition-colors p-1 disabled:opacity-30" aria-label="Próximo mês">
            <ChevronRight size={20} />
          </button>
        </div>

        {/* Selector de funcionário — imediatamente acima da tabela */}
        {colaboradores.length > 0 && (
          <div className="flex items-center gap-3">
            <label htmlFor="relatorio-funcionario-select" className="text-sm font-semibold text-slate-700 flex-shrink-0">
              Funcionário:
            </label>
            <select
              id="relatorio-funcionario-select"
              value={userId}
              onChange={(e) => {
                const novoId = e.target.value;
                if (novoId) navigate(`/admin/relatorio?userId=${novoId}`);
              }}
              className="flex-1 max-w-sm px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-primary/50"
            >
              <option value="">Selecione um funcionário</option>
              {colaboradores.map((c) => (
                <option key={c.id} value={c.id}>{c.nomeCompleto}</option>
              ))}
            </select>
          </div>
        )}

        {!userId && !loading ? (
          <Card className="text-center py-16">
            <p className="text-slate-500 font-semibold text-sm">Selecione um colaborador acima para ver o relatório.</p>
          </Card>
        ) : loading ? (
          <RelatorioDetalhadoSkeleton />
        ) : (
          <>
            {/* Employee Card */}
            {dados && (
              <Card className="p-5 flex items-center gap-4 border-primary/15 bg-primary/[0.04]">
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

            {salarioMensal && horasMensuais && salarioAcumulado !== null && percentualSalario !== null && (
              <Card className="p-5 border-primary/15">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-5">
                  <div className="space-y-3">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Salário acumulado</p>
                    <div className="flex items-baseline gap-2">
                      <span className="text-2xl font-extrabold text-primary tabular-nums">{formatCurrency(salarioAcumulado)}</span>
                      <span className="text-sm text-slate-400">/ {formatCurrency(salarioMensal)}</span>
                    </div>
                    <p className="text-xs text-slate-500">
                      {formatWorkedMinutes(totalMinutosTrabalhados)} trabalhadas de {horasMensuais}h mensais configuradas.
                    </p>
                    <div className="h-2 bg-slate-100 rounded-full max-w-xs overflow-hidden">
                      <div className="h-full bg-primary rounded-full transition-all" style={{ width: `${percentualSalario}%` }} />
                    </div>
                  </div>
                  <SalarioGauge atual={salarioAcumulado} maximo={salarioMensal} />
                </div>
              </Card>
            )}

            {/* Metrics */}
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              <Card className="p-4 border-primary/20 bg-primary/[0.06]">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Horas normais</p>
                <p className="mt-3 text-2xl font-extrabold text-primary tabular-nums">{totalNormalesLabel}</p>
                <p className="text-xs text-slate-500 mt-1">
                  {totalDiasRegistrados} dia{totalDiasRegistrados !== 1 ? 's' : ''} registrados
                </p>
              </Card>

              <Card className="p-4 border-emerald-200 bg-emerald-50/70">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Horas extras</p>
                <p className="mt-3 text-2xl font-extrabold text-emerald-700 tabular-nums">{totalExtraLabel}</p>
                <p className="text-xs text-slate-500 mt-1">acumuladas no mês</p>
              </Card>

              <Card className="p-4 border-emerald-200 bg-emerald-50/70">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Completos</p>
                <p className="mt-3 text-2xl font-extrabold text-emerald-700 tabular-nums">{completos}</p>
                <p className="text-xs text-slate-500 mt-1">dias completos</p>
              </Card>

              <Card className="p-4 border-amber-200 bg-amber-50/70">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Parciais</p>
                <p className="mt-3 text-2xl font-extrabold text-amber-700 tabular-nums">{incompletos}</p>
                <p className="text-xs text-slate-500 mt-1">incompletos</p>
              </Card>

              <Card className="p-4 border-red-200 bg-red-50/70">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Irregulares</p>
                <p className="mt-3 text-2xl font-extrabold text-red-700 tabular-nums">{problemas}</p>
                <p className="text-xs text-slate-500 mt-1">exigem atenção</p>
              </Card>
            </div>

            {/* Table */}
            <Card className="overflow-hidden border-primary/15">
              {!userId ? (
            <div className="flex flex-col items-center gap-4 py-16 text-center">
              <p className="text-slate-600 font-medium">Selecione um colaborador para visualizar o relatório detalhado.</p>
              <button onClick={() => navigate('/admin')} className={btnOutline}>
                Voltar ao dashboard
              </button>
            </div>
          ) : !dados || dados.registros.length === 0 ? (
            <div className="text-center py-12 px-8">
              <p className="text-sm font-semibold text-slate-700">Nenhum registro em {periodoLabel}</p>
              <p className="text-xs text-slate-500 mt-1">Use os botões ← → para navegar para outro mês.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <div className="px-5 py-3 border-b border-primary/10 bg-primary/[0.06] flex items-center justify-between">
                <h2 className="text-sm font-semibold text-slate-900">Registros de ponto</h2>
                <p className="text-xs text-slate-500">
                  Total acumulado:{' '}
                  <strong className="text-primary tabular-nums">{totalTrabalhadoLabel}</strong>
                </p>
              </div>
              <table className="w-full min-w-[760px]">
                <thead>
                  <tr className="border-b border-primary/15 bg-primary/[0.06] text-xs font-semibold text-slate-500">
                    <th className="p-4 pl-6 text-left">Data</th>
                    <th className="p-3 text-center">Entrada</th>
                    <th className="p-3 text-center">Al. Saída</th>
                    <th className="p-3 text-center">Al. Retorno</th>
                    <th className="p-3 text-center">Saída</th>
                    <th className="p-3 text-center">Tempo trabalhado</th>
                    <th className="p-3 text-center">Tempo extra</th>
                    <th className="p-3 text-center">Status</th>
                    <th className="p-4 pr-6 text-center">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {dados.registros.map(r => {
                    const cfg = STATUS_CONFIG[r.status];
                    const hasHistorico = (r.historicos?.length ?? 0) > 0;
                    return (
                      <Fragment key={r.id}>
                        <tr
                          className={`hover:bg-primary/[0.035] transition-colors ${hasHistorico ? 'cursor-pointer' : ''}`}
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
                          <td className="p-3 text-center text-sm font-semibold text-slate-900 tabular-nums">{r.totalTrabalhado ? String(r.totalTrabalhado).slice(0,5) : '--'}</td>
                          <td className="p-3 text-center text-sm font-semibold text-emerald-600 tabular-nums">{r.horasExtras ? String(r.horasExtras).slice(0,5) : '--'}</td>
                          <td className="p-4 pr-6 text-center">
                            <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold border ${cfg.cls}`}>
                              <span className={`size-1.5 rounded-full ${cfg.dot}`} />
                              {cfg.label}
                            </span>
                          </td>
                          <td className="p-4 pr-6 text-center">
                            {/* WU6 — toggles de status (Feriado/Faltou) com justificativa; página exclusiva de admin */}
                            {isToday(r.dataRegistro) ? (
                              <div className="w-[62px] inline-flex justify-center" />
                            ) : (
                              <div className="inline-flex items-center gap-1">
                                {ehAdmin && (
                                  <button
                                    onClick={() => { setStatusModal({ tipo: r.faltou ? 'desmarcar-faltou' : 'faltou', registro: r }); setStatusJustificativa(''); }}
                                    className={`p-2 rounded-lg transition-all ${
                                      r.faltou
                                        ? 'text-red-600 bg-red-50 hover:bg-red-100 hover:brightness-110'
                                        : 'text-red-300 hover:text-red-600 hover:bg-red-50 hover:brightness-125'
                                    }`}
                                    title={r.faltou ? 'Remover falta' : 'Marcar falta'}
                                    aria-label={r.faltou ? 'Remover falta' : 'Marcar falta'}
                                  >
                                    <CalendarOff size={15} />
                                  </button>
                                )}
                                <button
                                  onClick={() => { setStatusModal({ tipo: r.feriado ? 'desmarcar-feriado' : 'feriado', registro: r }); setStatusJustificativa(''); }}
                                  className={`p-2 rounded-lg transition-all ${
                                    r.feriado
                                      ? 'text-amber-600 bg-amber-50 hover:bg-amber-100 hover:brightness-110'
                                      : 'text-amber-400 hover:text-amber-600 hover:bg-amber-50 hover:brightness-125'
                                  }`}
                                  title={r.feriado ? 'Desmarcar feriado' : 'Marcar feriado'}
                                  aria-label={r.feriado ? 'Desmarcar feriado' : 'Marcar feriado'}
                                >
                                  <Sun size={15} />
                                </button>
                              </div>
                            )}
                          </td>
                        </tr>
                        {expandedRow === r.id && hasHistorico && (
                          <tr style={{ backgroundColor: 'var(--color-primary-bg)' }}>
                            <td colSpan={9} className="px-6 py-3">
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
          </>
        )}
      </div>

      {/* WU6 — Modal de justificativa para Feriado/Faltou (admin) */}
      {statusModal && (
        <Modal
          title={statusModal.tipo === 'feriado' ? 'Marcar Feriado' : statusModal.tipo === 'desmarcar-feriado' ? 'Desmarcar Feriado' : statusModal.tipo === 'faltou' ? 'Marcar Falta' : 'Remover Falta'}
          onClose={() => setStatusModal(null)}
        >
          <div className="p-6 space-y-4">
            <p className="text-sm text-slate-600">
              {statusModal.tipo === 'feriado' && <>Confirme que <span className="font-semibold text-slate-900">{fmtData(statusModal.registro.dataRegistro)}</span> será marcado como feriado. Os horários serão limpos.</>}
              {statusModal.tipo === 'desmarcar-feriado' && <>Desmarcar o feriado de <span className="font-semibold text-slate-900">{fmtData(statusModal.registro.dataRegistro)}</span>? Os horários voltarão a ser editáveis.</>}
              {statusModal.tipo === 'faltou' && <>Confirme que <span className="font-semibold text-slate-900">{fmtData(statusModal.registro.dataRegistro)}</span> será marcado como falta.</>}
              {statusModal.tipo === 'desmarcar-faltou' && <>Remover a falta de <span className="font-semibold text-slate-900">{fmtData(statusModal.registro.dataRegistro)}</span>?</>}
            </p>
            <div>
              <label htmlFor="relatorio-status-justificativa" className={labelCls}>
                Justificativa{' '}
                {(statusModal.tipo === 'feriado' || statusModal.tipo === 'faltou')
                  ? <span className="text-slate-400">(mín. 10 caracteres)</span>
                  : <span className="text-slate-400">(opcional)</span>}
              </label>
              <input
                id="relatorio-status-justificativa"
                type="text"
                value={statusJustificativa}
                onChange={e => setStatusJustificativa(e.target.value)}
                placeholder="Descreva o motivo..."
                className={inputCls}
              />
            </div>
            <div className="flex gap-2 justify-end">
              <button onClick={() => setStatusModal(null)} className="px-4 py-2 text-slate-500 hover:text-slate-700 text-xs font-semibold transition-colors">
                Cancelar
              </button>
              <button onClick={confirmarStatus} disabled={statusLoading} className={btnPrimary}>
                {statusLoading ? <span className="size-3.5 border-2 border-current border-t-transparent rounded-full animate-spin" /> : <Check size={14} />}
                Confirmar
              </button>
            </div>
          </div>
        </Modal>
      )}
    </AppShell>
  );
}
