import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../contexts/useAuth';
import AppShell from '../components/AppShell';
import { PageHeader } from '../components/ui';
import { Card, Spinner, Modal, inputCls, labelCls, btnPrimary, btnOutline } from '../components/ui';
import { Download, ChevronLeft, ChevronRight, PlusCircle, X, Pencil, Check, Sun, CalendarOff } from 'lucide-react';

interface RegistroPonto {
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
}

interface EditForm {
  horaEntrada: string;
  saidaAlmoco: string;
  retornoAlmoco: string;
  horaSaida: string;
  justificativa: string;
}

// WU3/WU6 — ações de status (Feriado/Faltou) exigem justificativa
interface StatusModalState {
  tipo: 'feriado' | 'desmarcar-feriado' | 'faltou' | 'desmarcar-faltou';
  registro: RegistroPonto;
}

interface DadosSalariais {
  salario?: number | string | null;
  horasMensuais?: number | null;
  tipoContrato?: { nome?: string | null } | null;
}

const STATUS_CONFIG = {
  verde:      { dot: 'bg-primary',  label: 'Completo', hint: 'Jornada registrada e concluída.' },
  amarelo:    { dot: 'bg-amber-400',  label: 'Irregular', hint: 'As horas registradas não atendem à jornada.' },
  vermelho:   { dot: 'bg-red-500',    label: 'Parcial', hint: 'Há marcações obrigatórias pendentes.' },
  incompleto: { dot: 'bg-slate-400',  label: 'Pendente', hint: 'Registro ainda não possui classificação contratual.' },
};

const STATUS_TEXT: Record<string, string> = {
  verde: 'text-primary',
  amarelo: 'text-amber-600',
  vermelho: 'text-red-600',
  incompleto: 'text-slate-400',
};

const STATUS_BAR: Record<string, string> = {
  verde: 'bg-primary',
  amarelo: 'bg-amber-400',
  vermelho: 'bg-red-500',
  incompleto: 'bg-slate-400',
};

const MESES = [
  'Janeiro','Fevereiro','Março','Abril','Maio','Junho',
  'Julho','Agosto','Setembro','Outubro','Novembro','Dezembro'
];

function fmt(t: string | null): string {
  if (!t) return '--:--';
  if (t.includes('T')) return new Date(t).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', timeZone: 'America/Sao_Paulo' });
  return String(t).slice(0, 5);
}

function fmtData(d: string): string {
  if (!d) return '';
  return new Date(d).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'UTC' });
}

function getNowBRT() {
  return new Date(new Date().toLocaleString('en-US', { timeZone: 'America/Sao_Paulo' }));
}

function parseWorkedMinutes(value: string | null): number {
  if (!value) return 0;
  const [h = 0, m = 0] = String(value).split(':').map(Number);
  return (Number.isFinite(h) ? h : 0) * 60 + (Number.isFinite(m) ? m : 0);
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

// Verifica se um dataRegistro (ISO string de banco) é o dia de hoje no BRT
function isToday(dataRegistro: string): boolean {
  const brt = getNowBRT();
  const hoje = `${brt.getFullYear()}-${String(brt.getMonth()+1).padStart(2,'0')}-${String(brt.getDate()).padStart(2,'0')}`;
  const dt = new Date(dataRegistro);
  const reg = `${dt.getUTCFullYear()}-${String(dt.getUTCMonth()+1).padStart(2,'0')}-${String(dt.getUTCDate()).padStart(2,'0')}`;
  return hoje === reg;
}
// Formata string para máscara HH:mm
function maskTime(value: string): string {
  const v = value.replace(/\D/g, '');
  if (v.length <= 2) return v;
  return `${v.slice(0, 2)}:${v.slice(2, 4)}`;
}

// Verifica coerência: t1 < t2
function isBefore(t1: string, t2: string): boolean {
  if (!t1 || !t2) return true;
  return t1 < t2;
}

export default function EspelhoPage() {
  const { usuario } = useAuth();
  const navigate = useNavigate();

  const nowBRT = getNowBRT();
  const [mes, setMes] = useState(nowBRT.getMonth() + 1);
  const [ano, setAno] = useState(nowBRT.getFullYear());
  const [registros, setRegistros] = useState<RegistroPonto[]>([]);
  const [dadosSalariais, setDadosSalariais] = useState<DadosSalariais | null>(null);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<{ msg: string; tipo: 'ok' | 'erro' } | null>(null);
  const [showAddDia, setShowAddDia] = useState(false);
  const [addDiaLoading, setAddDiaLoading] = useState(false);
  const [editando, setEditando] = useState<string | null>(null); // id do registro sendo editado
  const [editForm, setEditForm] = useState<EditForm>({ horaEntrada: '', saidaAlmoco: '', retornoAlmoco: '', horaSaida: '', justificativa: '' });
  const [editLoading, setEditLoading] = useState(false);
  const [statusModal, setStatusModal] = useState<StatusModalState | null>(null);
  const [statusJustificativa, setStatusJustificativa] = useState('');
  const [statusLoading, setStatusLoading] = useState(false);

  const mesAtual = nowBRT.getMonth() + 1;
  const anoAtual = nowBRT.getFullYear();
  const isMesAtual = mes === mesAtual && ano === anoAtual;

  // D5 — inabilitado é somente leitura/exportação: esconde TODAS as mutações.
  const ehInabilitado = usuario?.inhabilitado === true;
  // Faltou é admin-only (verificado também no backend).
  const ehAdmin = usuario?.tipo === 'administrador' || usuario?.tipo === 'super_admin';

  const carregar = useCallback(async (m: number, a: number) => {
    setLoading(true);
    try {
      const { data } = await api.get(`/ponto/espelho?mes=${m}&ano=${a}`);
      setRegistros(data.dados ?? []);
      setDadosSalariais(data.metadata?.usuario ?? null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { carregar(mes, ano); }, [mes, ano, carregar]);

  const navMes = (delta: number) => {
    let m = mes + delta;
    let a = ano;
    if (m > 12) { m = 1; a++; }
    if (m < 1)  { m = 12; a--; }
    if (a > anoAtual || (a === anoAtual && m > mesAtual)) return;
    setMes(m); setAno(a);
    setEditando(null);
    setShowAddDia(false);
  };

  const showToast = (msg: string, tipo: 'ok' | 'erro' = 'ok') => {
    setToast({ msg, tipo });
    setTimeout(() => setToast(null), 4000);
  };

  const periodoLabel = `${MESES[mes - 1]} ${ano}`;
  const completos   = registros.filter(r => r.status === 'verde').length;
  const incompletos = registros.filter(r => r.status === 'amarelo' || r.status === 'incompleto').length;
  const problemas   = registros.filter(r => r.status === 'vermelho').length;
  const totalMinutosTrabalhados = registros.reduce((sum, r) => sum + parseWorkedMinutes(r.totalTrabalhado), 0);
  const salarioMensal = toMoneyNumber(dadosSalariais?.salario);
  const horasMensuais = dadosSalariais?.horasMensuais ?? null;
  const salarioAcumulado = salarioMensal && horasMensuais
    ? Math.min(totalMinutosTrabalhados * (salarioMensal / (horasMensuais * 60)), salarioMensal)
    : null;
  const percentualSalario = salarioMensal && salarioAcumulado !== null
    ? Math.min((salarioAcumulado / salarioMensal) * 100, 100)
    : null;

  // Iniciar edição de um registro
  const iniciarEdicao = (r: RegistroPonto) => {
    setEditando(r.id);
    setEditForm({
      horaEntrada:   fmt(r.horaEntrada)   === '--:--' ? '' : fmt(r.horaEntrada),
      saidaAlmoco:   fmt(r.saidaAlmoco)   === '--:--' ? '' : fmt(r.saidaAlmoco),
      retornoAlmoco: fmt(r.retornoAlmoco) === '--:--' ? '' : fmt(r.retornoAlmoco),
      horaSaida:     fmt(r.horaSaida)     === '--:--' ? '' : fmt(r.horaSaida),
      justificativa: '',
    });
  };

  const salvarEdicao = async (id: string) => {
    if (!editForm.justificativa.trim()) {
      showToast('A justificativa é obrigatória para salvar a edição.', 'erro');
      return;
    }
    if (editForm.justificativa.trim().length < 10) {
      showToast('A justificativa deve ter no mínimo 10 caracteres.', 'erro');
      return;
    }
    // Validar formato HH:MM
    const timeRegex = /^([01][0-9]|2[0-3]):[0-5][0-9]$/;
    const camposPreenchidos = [
      { v: editForm.horaEntrada,   label: 'Entrada' },
      { v: editForm.saidaAlmoco,   label: 'Saída Almoço' },
      { v: editForm.retornoAlmoco, label: 'Retorno Almoço' },
      { v: editForm.horaSaida,     label: 'Saída' },
    ].filter(f => f.v !== '');

    const invalidos = camposPreenchidos.filter(f => !timeRegex.test(f.v));
    if (invalidos.length > 0) {
      showToast(`Horários inválidos: ${invalidos.map(i => i.label).join(', ')}. Use o formato HH:MM.`, 'erro');
      return;
    }

    // Validar Coerência
    if (!isBefore(editForm.horaEntrada, editForm.saidaAlmoco))   { showToast('Entrada deve ser antes da saída almoço.', 'erro'); return; }
    if (!isBefore(editForm.saidaAlmoco, editForm.retornoAlmoco)) { showToast('Saída almoço deve ser antes do retorno.', 'erro'); return; }
    if (!isBefore(editForm.retornoAlmoco, editForm.horaSaida))   { showToast('Retorno almoço deve ser antes da saída final.', 'erro'); return; }
    if (!isBefore(editForm.horaEntrada, editForm.horaSaida))     { showToast('Entrada deve ser antes da saída final.', 'erro'); return; }

    setEditLoading(true);
    try {
      await api.patch(`/ponto/editar/${id}`, {
        horaEntrada:   editForm.horaEntrada   || null,
        saidaAlmoco:   editForm.saidaAlmoco   || null,
        retornoAlmoco: editForm.retornoAlmoco || null,
        horaSaida:     editForm.horaSaida     || null,
        justificativa: editForm.justificativa,
      });
      showToast('Horários atualizados com sucesso!', 'ok');
      setEditando(null);
      await carregar(mes, ano);
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { mensagem?: string } } })?.response?.data?.mensagem || 'Erro ao salvar.';
      showToast(msg, 'erro');
    } finally {
      setEditLoading(false);
    }
  };

  // Dias disponíveis para adicionar
  function getDiasDisponiveis(): string[] {
    if (!isMesAtual) return [];
    const hoje = nowBRT.getDate();
    const registradosDias = new Set(registros.map(r => new Date(r.dataRegistro).getUTCDate()));
    const dias: string[] = [];
    const mm = String(mes).padStart(2, '0');
    for (let d = 1; d <= hoje; d++) {
      const ds = `${ano}-${mm}-${String(d).padStart(2, '0')}`;
      const dt = new Date(ds + 'T12:00:00Z');
      if (dt.getUTCDay() !== 0 && !registradosDias.has(d)) {
        dias.push(ds);
      }
    }
    return dias;
  }

  const adicionarDia = async (data: string) => {
    setAddDiaLoading(true);
    try {
      await api.post('/ponto/adicionar-dia', { data });
      showToast('Dia adicionado! Clique no lápis para editar os horários.', 'ok');
      setShowAddDia(false);
      await carregar(mes, ano);
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { mensagem?: string } } })?.response?.data?.mensagem || 'Erro ao adicionar dia.';
      showToast(msg, 'erro');
    } finally {
      setAddDiaLoading(false);
    }
  };

  // WU3/WU6 — Feriado (dono/admin) e Faltou (admin apenas), sempre com
  // justificativa. O backend valida novamente e rejeita o arquivo/dia inteiro.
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
      setEditando(null);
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
    try {
      const res = await api.get(`/ponto/exportar-excel?mes=${mes}&ano=${ano}`, {
        responseType: 'blob'
      });
      const href = URL.createObjectURL(res.data);
      const a = document.createElement('a');
      a.href = href;
      a.download = `${usuario?.nome} - ${MESES[mes - 1].toUpperCase()}${ano}.xlsx`;
      a.click();
      URL.revokeObjectURL(href);
      showToast('Excel exportado com sucesso!', 'ok');
    } catch (err) {
      console.error(err);
      showToast('Erro ao exportar Excel.', 'erro');
    }
  };

  const diasDisponiveis = getDiasDisponiveis();

  const fieldConfig = [
    { key: 'horaEntrada',   label: 'Entrada' },
    { key: 'saidaAlmoco',   label: 'Saída Almoço' },
    { key: 'retornoAlmoco', label: 'Retorno Almoço' },
    { key: 'horaSaida',     label: 'Saída' },
  ] as const;

  return (
    <AppShell title="Espelho de Ponto" subtitle={periodoLabel}>
      {/* Toast */}
      {toast && (
        <div className={`fixed top-16 left-1/2 -translate-x-1/2 z-50 px-5 py-3 rounded-xl border shadow-lg text-sm font-medium bg-white ${
          toast.tipo === 'ok' ? 'border-emerald-200 text-emerald-700' : 'border-red-200 text-red-600'
        }`} role={toast.tipo === 'ok' ? 'status' : 'alert'} aria-live={toast.tipo === 'ok' ? 'polite' : 'assertive'} aria-atomic="true">
          {toast.msg}
        </div>
      )}

      <div className="max-w-3xl mx-auto space-y-5">
        <PageHeader title="Espelho de Ponto" description="Registros e acompanhamento do período." />
        {/* Action row */}
        <div className="flex items-center justify-between gap-3">
          <button onClick={() => navigate(-1)} className={btnOutline}>
            <ChevronLeft size={16} /> Voltar
          </button>
          <div className="flex items-center gap-2">
            {!ehInabilitado && isMesAtual && diasDisponiveis.length > 0 && (
              <button
                onClick={() => setShowAddDia(v => !v)}
                className={btnOutline}
              >
                <PlusCircle size={14} /> Adicionar Dia
              </button>
            )}
            <button
              onClick={exportarExcel}
              disabled={registros.length === 0}
              className={btnPrimary}
            >
              <Download size={14} /> Excel
            </button>
          </div>
        </div>

        {/* Add Day Panel */}
        {showAddDia && (
          <Card className="p-5 border-primary/25">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-semibold text-primary">Adicionar Dia Faltante</h3>
              <button onClick={() => setShowAddDia(false)} className="text-slate-400 hover:text-slate-700 transition-colors" aria-label="Fechar">
                <X size={16} />
              </button>
            </div>
            <p className="text-xs text-slate-500 mb-4 font-medium">Selecione um dia para adicionar. Após adicionar, clique no lápis para editar os horários.</p>
            <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
              {diasDisponiveis.map(d => {
                const dt = new Date(d + 'T12:00:00Z');
                const label = dt.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', timeZone: 'UTC' });
                const dow = dt.toLocaleDateString('pt-BR', { weekday: 'short', timeZone: 'UTC' });
                return (
                  <button key={d} onClick={() => adicionarDia(d)} disabled={addDiaLoading}
                    className="group flex flex-col items-center p-3 bg-slate-50 border border-slate-200 rounded-lg transition-all disabled:opacity-50 hover:bg-primary hover:border-transparent">
                    <span className="text-[11px] text-slate-500 font-semibold uppercase group-hover:text-primary-text">{dow}</span>
                    <span className="text-sm font-semibold text-slate-900 group-hover:text-primary-text">{label}</span>
                  </button>
                );
              })}
            </div>
          </Card>
        )}

        {/* Month Navigator */}
        <div className="flex items-center justify-between bg-white border border-slate-200 rounded-xl px-6 py-4">
          <button onClick={() => navMes(-1)} className="text-slate-400 hover:text-primary transition-colors p-1" aria-label="Mês anterior">
            <ChevronLeft size={20} />
          </button>
          <span className="font-semibold text-sm text-slate-900 capitalize">{periodoLabel}</span>
          <button onClick={() => navMes(+1)} disabled={mes === mesAtual && ano === anoAtual}
            className="text-slate-400 hover:text-primary transition-colors p-1 disabled:opacity-30" aria-label="Próximo mês">
            <ChevronRight size={20} />
          </button>
        </div>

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
                {dadosSalariais?.tipoContrato?.nome && (
                  <p className="text-xs text-slate-500">
                    Contrato:{' '}
                    <span className="font-semibold text-slate-700">
                      {dadosSalariais.tipoContrato.nome}
                    </span>
                  </p>
                )}
                <div className="h-2 bg-slate-100 rounded-full max-w-xs overflow-hidden">
                  <div className="h-full bg-primary rounded-full transition-all" style={{ width: `${percentualSalario}%` }} />
                </div>
              </div>
              <SalarioGauge atual={salarioAcumulado} maximo={salarioMensal} />
            </div>
          </Card>
        )}

        {/* Summary Pills */}
        <div className="grid grid-cols-3 gap-3">
          {[
            { label: 'Completos',   value: completos,   cls: 'bg-primary/10 border-primary/20 text-primary' },
            { label: 'Parciais',    value: incompletos, cls: 'bg-amber-50 border-amber-200 text-amber-700' },
            { label: 'Irregulares', value: problemas,   cls: 'bg-red-50 border-red-200 text-red-700' },
          ].map(c => (
            <div key={c.label} className={`flex flex-col items-center p-4 rounded-xl border ${c.cls}`}>
              <span className="text-2xl font-bold">{c.value}</span>
              <span className="text-[11px] font-semibold uppercase tracking-wider opacity-70 mt-1">{c.label}</span>
            </div>
          ))}
        </div>

        {/* Records Table */}
        <Card className="overflow-hidden">
          {loading ? (
            <div className="flex justify-center py-16"><Spinner /></div>
          ) : registros.length === 0 ? (
            <div className="text-center py-16 text-slate-500">
              <p className="font-medium">Nenhum registro em {periodoLabel}.</p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {registros.map(r => {
                const cfg = STATUS_CONFIG[r.status];
                const isEditing = editando === r.id;

                return (
                  <div key={r.id}>
                    {/* Row */}
                    <div
                      className={`px-4 py-3 flex items-center justify-between gap-4 transition-colors ${
                        isEditing ? 'bg-primary/5' : 'hover:bg-slate-50'
                      }`}
                      style={isEditing ? { borderLeft: '2px solid var(--color-primary)' } : undefined}
                    >
                      {/* Date + Status with colored bar */}
                      <div className="flex items-center gap-3 min-w-[130px]">
                        <div className={`w-1 self-stretch rounded-full min-h-[36px] flex-shrink-0 ${STATUS_BAR[r.status]}`} />
                        <div>
                          <p className="text-sm font-semibold text-slate-900">{fmtData(r.dataRegistro)}</p>
                          <span title={cfg.hint} className="inline-flex items-center gap-1 mt-0.5 text-[10px] font-semibold uppercase tracking-wider cursor-help">
                            <span className={STATUS_TEXT[r.status]}>{cfg.label}</span>
                            {r.editado && <span className="ml-1 text-primary">✎</span>}
                          </span>
                          {/* WU3 — chips de status: Feriado/Faltou */}
                          <span className="flex flex-wrap gap-1 mt-1">
                            {r.feriado && (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold border bg-amber-50 text-amber-700 border-amber-200">
                                Feriado
                              </span>
                            )}
                            {r.faltou && (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold border bg-red-50 text-red-700 border-red-200">
                                Faltou
                              </span>
                            )}
                          </span>
                        </div>
                      </div>

                      {/* Times */}
                      <div className="flex-1 grid grid-cols-4 gap-2 text-center">
                        {[
                          { label: 'Entrada', value: r.horaEntrada },
                          { label: 'Al. Saída', value: r.saidaAlmoco },
                          { label: 'Al. Ret.', value: r.retornoAlmoco },
                          { label: 'Saída', value: r.horaSaida },
                        ].map(f => (
                          <div key={f.label}>
                            <p className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">{f.label}</p>
                            <p className={`text-sm font-semibold ${f.value ? 'text-slate-900' : 'text-slate-300'}`}>{fmt(f.value)}</p>
                          </div>
                        ))}
                      </div>

                      {/* Total */}
                      <div className="text-center min-w-[92px] grid grid-cols-2 gap-2">
                        <div>
                          <p className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">Trabalhado</p>
                          <p className="text-sm font-semibold text-slate-900">{r.totalTrabalhado ? String(r.totalTrabalhado).slice(0,5) : '--'}</p>
                        </div>
                        <div>
                          <p className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">Extra</p>
                          <p className="text-sm font-semibold text-emerald-600">{r.horasExtras ? String(r.horasExtras).slice(0,5) : '--'}</p>
                        </div>
                      </div>

                      {/* Ações — ocultas para inabilitado (D5: leitura/exportação) */}
                      {!ehInabilitado && (
                        <div className="flex items-center gap-1 flex-shrink-0">
                          {/* Faltou — admin only (backend rejeita não-admin com 403) */}
                          {ehAdmin && (
                            <button
                              onClick={() => { setStatusModal({ tipo: r.faltou ? 'desmarcar-faltou' : 'faltou', registro: r }); setStatusJustificativa(''); }}
                              disabled={isToday(r.dataRegistro)}
                              className={`p-2 rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed ${
                                r.faltou
                                  ? 'text-red-600 bg-red-50'
                                  : 'text-red-500/70 hover:text-red-600 hover:bg-red-50'
                              }`}
                              title={r.faltou ? 'Remover falta' : 'Marcar falta'}
                              aria-label={r.faltou ? 'Remover falta' : 'Marcar falta'}
                            >
                              <CalendarOff size={15} />
                            </button>
                          )}
                          {/* Feriado — mantém visível, mas indisponível no dia atual */}
                          <button
                            onClick={() => { setStatusModal({ tipo: r.feriado ? 'desmarcar-feriado' : 'feriado', registro: r }); setStatusJustificativa(''); }}
                            disabled={isToday(r.dataRegistro)}
                            className={`p-2 rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed ${
                              r.feriado
                                ? 'text-amber-600 bg-amber-50'
                                : 'text-amber-500/70 hover:text-amber-600 hover:bg-amber-50'
                            }`}
                            title={r.feriado ? 'Desmarcar feriado' : 'Marcar feriado'}
                            aria-label={r.feriado ? 'Desmarcar feriado' : 'Marcar feriado'}
                          >
                            <Sun size={15} />
                          </button>
                          {/* Edit button — mantém visível, mas indisponível no dia atual */}
                          <button
                            onClick={() => isEditing ? setEditando(null) : iniciarEdicao(r)}
                            disabled={isToday(r.dataRegistro)}
                            className={`p-2 rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed ${
                              isEditing
                                ? 'text-primary bg-primary/10'
                                : 'text-slate-300 hover:text-primary hover:bg-slate-100'
                            }`}
                            title={isEditing ? 'Cancelar edição' : 'Editar horários'}
                            aria-label={isEditing ? 'Cancelar edição' : 'Editar horários'}
                          >
                            {isEditing ? <X size={15} /> : <Pencil size={15} />}
                          </button>
                        </div>
                      )}
                    </div>

                    {/* Inline Edit Form */}
                    {isEditing && (
                      <div className="px-4 pb-4 bg-primary/5" style={{ borderLeft: '2px solid var(--color-primary)' }}>
                        <p className="text-[11px] font-semibold uppercase tracking-wider pt-3 mb-3 text-primary">
                          Editar Horários — {fmtData(r.dataRegistro)}
                        </p>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-3">
                          {fieldConfig.map(f => (
                            <div key={f.key}>
                              <label htmlFor={`edit-${f.key}`} className={labelCls}>{f.label}</label>
                              <input
                                id={`edit-${f.key}`}
                                type="text"
                                value={editForm[f.key]}
                                onChange={e => setEditForm(prev => ({ ...prev, [f.key]: maskTime(e.target.value) }))}
                                placeholder="HH:MM"
                                maxLength={5}
                                className={`${inputCls} text-center tracking-widest`}
                              />
                            </div>
                          ))}
                        </div>
                        <div className="mb-3">
                          <label htmlFor="edit-justificativa" className={labelCls}>Justificativa <span className="text-slate-400">(mín. 10 caracteres)</span></label>
                          <input
                            id="edit-justificativa"
                            type="text"
                            value={editForm.justificativa}
                            onChange={e => setEditForm(prev => ({ ...prev, justificativa: e.target.value }))}
                            placeholder="Descreva o motivo da edição..."
                            className={inputCls}
                          />
                        </div>
                        <div className="flex gap-2 justify-end">
                          <button onClick={() => setEditando(null)} className="px-4 py-2 text-slate-500 hover:text-slate-700 text-xs font-semibold transition-colors">
                            Cancelar
                          </button>
                          <button
                            onClick={() => salvarEdicao(r.id)}
                            disabled={editLoading}
                            className={btnPrimary}
                          >
                            {editLoading ? <span className="size-3.5 border-2 border-current border-t-transparent rounded-full animate-spin" /> : <Check size={14} />}
                            Salvar
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </Card>

        {/* Edit hint */}
        {!loading && registros.length > 0 && (
          <p className="text-center text-xs text-slate-400 font-medium">
            Clique no lápis para editar os horários de dias anteriores
          </p>
        )}
      </div>

      {/* Modal de justificativa para Feriado/Faltou (WU3/WU6) */}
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
              <label htmlFor="status-justificativa" className={labelCls}>
                Justificativa{' '}
                {(statusModal.tipo === 'feriado' || statusModal.tipo === 'faltou')
                  ? <span className="text-slate-400">(mín. 10 caracteres)</span>
                  : <span className="text-slate-400">(opcional)</span>}
              </label>
              <input
                id="status-justificativa"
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
