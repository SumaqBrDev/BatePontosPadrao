import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import AppShell from '../components/AppShell';
import { Card, Spinner, inputCls, labelCls, btnPrimary, btnOutline } from '../components/ui';
import { Download, ChevronLeft, ChevronRight, PlusCircle, X, Pencil, Check } from 'lucide-react';

interface RegistroPonto {
  id: string;
  dataRegistro: string;
  horaEntrada: string | null;
  saidaAlmoco: string | null;
  retornoAlmoco: string | null;
  horaSaida: string | null;
  totalTrabalhado: string | null;
  status: 'verde' | 'amarelo' | 'vermelho' | 'incompleto';
  editado: boolean;
}

interface EditForm {
  horaEntrada: string;
  saidaAlmoco: string;
  retornoAlmoco: string;
  horaSaida: string;
  justificativa: string;
}

const STATUS_CONFIG = {
  verde:      { dot: 'bg-primary',  label: 'OK' },
  amarelo:    { dot: 'bg-amber-400',  label: 'Parcial' },
  vermelho:   { dot: 'bg-red-500',    label: 'Irregular' },
  incompleto: { dot: 'bg-slate-400',  label: 'Pendente' },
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
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<{ msg: string; tipo: 'ok' | 'erro' } | null>(null);
  const [showAddDia, setShowAddDia] = useState(false);
  const [addDiaLoading, setAddDiaLoading] = useState(false);
  const [editando, setEditando] = useState<string | null>(null); // id do registro sendo editado
  const [editForm, setEditForm] = useState<EditForm>({ horaEntrada: '', saidaAlmoco: '', retornoAlmoco: '', horaSaida: '', justificativa: '' });
  const [editLoading, setEditLoading] = useState(false);

  const mesAtual = nowBRT.getMonth() + 1;
  const anoAtual = nowBRT.getFullYear();
  const isMesAtual = mes === mesAtual && ano === anoAtual;

  const carregar = useCallback(async (m: number, a: number) => {
    setLoading(true);
    try {
      const { data } = await api.get(`/ponto/espelho?mes=${m}&ano=${a}`);
      setRegistros(data.dados);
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
        }`}>
          {toast.msg}
        </div>
      )}

      <div className="max-w-3xl mx-auto space-y-5">
        {/* Action row */}
        <div className="flex items-center justify-between gap-3">
          <button onClick={() => navigate(-1)} className={btnOutline}>
            <ChevronLeft size={16} /> Voltar
          </button>
          <div className="flex items-center gap-2">
            {isMesAtual && diasDisponiveis.length > 0 && (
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
                          <span className="inline-flex items-center gap-1 mt-0.5 text-[10px] font-semibold uppercase tracking-wider">
                            <span className={STATUS_TEXT[r.status]}>{cfg.label}</span>
                            {r.editado && <span className="ml-1 text-primary">✎</span>}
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
                      <div className="text-center min-w-[48px]">
                        <p className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">Total</p>
                        <p className="text-sm font-semibold text-slate-900">{r.totalTrabalhado ? String(r.totalTrabalhado).slice(0,5) : '--'}</p>
                      </div>

                      {/* Edit button — oculto para o dia atual */}
                      {isToday(r.dataRegistro) ? (
                        <div className="w-[31px]" />
                      ) : (
                        <button
                          onClick={() => isEditing ? setEditando(null) : iniciarEdicao(r)}
                          className={`p-2 rounded-lg transition-all ${
                            isEditing
                              ? 'text-primary bg-primary/10'
                              : 'text-slate-300 hover:text-primary hover:bg-slate-100'
                          }`}
                          title={isEditing ? 'Cancelar edição' : 'Editar horários'}
                          aria-label={isEditing ? 'Cancelar edição' : 'Editar horários'}
                        >
                          {isEditing ? <X size={15} /> : <Pencil size={15} />}
                        </button>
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
                              <label className={labelCls}>{f.label}</label>
                              <input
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
                          <label className={labelCls}>Justificativa <span className="text-slate-400">(mín. 10 caracteres)</span></label>
                          <input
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
    </AppShell>
  );
}
