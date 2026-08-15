import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import { ArrowLeft, Download, ChevronLeft, ChevronRight, PlusCircle, X, Pencil, Check } from 'lucide-react';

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
  incompleto: { dot: 'bg-slate-600',  label: 'Pendente' },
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
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,rgba(30,79,214,0.16),transparent_28%),linear-gradient(180deg,#06101d_0%,#0a1427_100%)] text-white pb-12">
      {/* Toast */}
      {toast && (
        <div className={`fixed top-4 left-1/2 -translate-x-1/2 z-50 px-6 py-3 rounded-xl border text-sm font-bold shadow-xl ${
          toast.tipo === 'ok' ? 'bg-[#161616] text-primary' : 'bg-[#161616] border-red-500/30 text-red-400'
        }`}
          style={toast.tipo === 'ok' ? { borderColor: 'var(--color-primary-border)', color: 'var(--color-primary)' } : {}}>
          {toast.msg}
        </div>
      )}

      {/* Header */}
      <header className="sticky top-0 z-40 bg-[#101b33]/90 backdrop-blur border-b border-white/10 px-4 py-4">
        <div className="max-w-3xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button onClick={() => navigate(-1)} className="text-primary hover:scale-110 transition-transform">
              <ArrowLeft size={22} />
            </button>
            <h1 className="font-black text-base uppercase tracking-widest">Espelho de Ponto</h1>
          </div>
          <div className="flex items-center gap-2">
            {isMesAtual && diasDisponiveis.length > 0 && (
              <button
                onClick={() => setShowAddDia(v => !v)}
                className="flex items-center gap-2 px-4 py-2 bg-white/5 border border-white/10 text-slate-400 hover:text-white hover:border-white/20 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all"
              >
                <PlusCircle size={14} /> Adicionar Dia
              </button>
            )}
            <button
              onClick={exportarExcel}
              disabled={registros.length === 0}
              className="flex items-center gap-2 px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all disabled:opacity-40 disabled:cursor-not-allowed"
              style={{
                backgroundColor: 'var(--color-primary-bg)',
                borderColor: 'var(--color-primary-border)',
                color: 'var(--color-primary)',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = 'var(--color-primary)';
                e.currentTarget.style.color = 'var(--color-primary-text)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = 'var(--color-primary-bg)';
                e.currentTarget.style.color = 'var(--color-primary)';
              }}
            >
              <Download size={14} /> Excel
            </button>
          </div>
        </div>
      </header>

      {/* Add Day Panel */}
      {showAddDia && (
        <div className="max-w-3xl mx-auto px-4 pt-4">
          <div className="bg-[#161616] rounded-2xl p-5"
            style={{ borderColor: 'var(--color-primary-border)', borderWidth: '1px' }}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-black uppercase tracking-widest" style={{ color: 'var(--color-primary)' }}>Adicionar Dia Faltante</h3>
              <button onClick={() => setShowAddDia(false)} className="text-slate-500 hover:text-white transition-colors">
                <X size={16} />
              </button>
            </div>
            <p className="text-xs text-slate-500 mb-4 font-medium">Selecione um dia para adicionar. Após adicionar, clique no ✏️ para editar os horários.</p>
            <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
              {diasDisponiveis.map(d => {
                const dt = new Date(d + 'T12:00:00Z');
                const label = dt.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', timeZone: 'UTC' });
                const dow = dt.toLocaleDateString('pt-BR', { weekday: 'short', timeZone: 'UTC' });
                return (
                  <button key={d} onClick={() => adicionarDia(d)} disabled={addDiaLoading}
                    className="flex flex-col items-center p-3 bg-white/5 border border-white/10 rounded-xl transition-all disabled:opacity-50 group hover:bg-primary hover:border-transparent">
                    <span className="text-[9px] text-slate-500 font-black uppercase group-hover:text-primary-text">{dow}</span>
                    <span className="text-sm font-black text-white group-hover:text-primary-text">{label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      <main className="max-w-3xl mx-auto p-4 space-y-5 pt-6">
        {/* Month Navigator */}
        <div className="flex items-center justify-between bg-[#161616] rounded-2xl border border-white/5 px-6 py-4">
          <button onClick={() => navMes(-1)} className="text-slate-500 hover:text-primary transition-colors p-1">
            <ChevronLeft size={20} />
          </button>
          <span className="font-black text-sm uppercase tracking-widest capitalize">{periodoLabel}</span>
          <button onClick={() => navMes(+1)} disabled={mes === mesAtual && ano === anoAtual}
            className="text-slate-500 hover:text-primary transition-colors p-1 disabled:opacity-30">
            <ChevronRight size={20} />
          </button>
        </div>

        {/* Summary Pills */}
        <div className="grid grid-cols-3 gap-3">
          {[
            { label: 'Completos',   value: completos,   color: 'text-primary bg-primary/10 border-primary' },
            { label: 'Parciais',    value: incompletos, color: 'text-amber-400 bg-amber-400/10 border-amber-400/20' },
            { label: 'Irregulares', value: problemas,   color: 'text-red-400 bg-red-500/10 border-red-500/20' },
          ].map(c => (
            <div key={c.label} className={`flex flex-col items-center p-4 rounded-xl border ${c.color}`}>
              <span className="text-2xl font-black italic">{c.value}</span>
              <span className="text-[9px] font-black uppercase tracking-widest opacity-70 mt-1">{c.label}</span>
            </div>
          ))}
        </div>

        {/* Records Table */}
        <div className="bg-[#161616] rounded-2xl border border-white/5 overflow-hidden">
          {loading ? (
            <div className="flex justify-center py-16">
              <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
            </div>
          ) : registros.length === 0 ? (
            <div className="text-center py-16 text-slate-600">
              <p className="font-black">Nenhum registro em {periodoLabel}.</p>
            </div>
          ) : (
            <div className="divide-y divide-white/5">
              {registros.map(r => {
                const cfg = STATUS_CONFIG[r.status];
                const isEditing = editando === r.id;

                return (
                  <div key={r.id}>
                    {/* Row */}
                    <div className={`px-4 py-3 flex items-center justify-between gap-4 transition-colors`}
                      style={isEditing ? {
                        backgroundColor: 'var(--color-primary-bg)',
                        borderLeft: '2px solid var(--color-primary)',
                      } : {}}
                      onMouseEnter={(e) => { if (!isEditing) e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.05)'; }}
                      onMouseLeave={(e) => { if (!isEditing) e.currentTarget.style.backgroundColor = 'transparent'; }}>
                      {/* Date + Status with colored bar */}
                      <div className="flex items-center gap-3 min-w-[130px]">
                        <div className={`w-1 self-stretch rounded-full min-h-[36px] flex-shrink-0 ${
                          r.status === 'verde'    ? 'bg-primary' :
                          r.status === 'amarelo'  ? 'bg-amber-400' :
                          r.status === 'vermelho' ? 'bg-red-500' :
                          'bg-slate-600'
                        }`} />
                        <div>
                          <p className="text-sm font-black text-white">{fmtData(r.dataRegistro)}</p>
                          <span className="inline-flex items-center gap-1 mt-0.5 text-[8px] font-black uppercase tracking-widest">
                            <span className={
                              r.status === 'verde'    ? 'text-primary' :
                              r.status === 'amarelo'  ? 'text-amber-400' :
                              r.status === 'vermelho' ? 'text-red-400' :
                              'text-slate-500'
                            }>{cfg.label}</span>
                            {r.editado && <span className="ml-1" style={{ color: 'var(--color-primary)' }}>✎</span>}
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
                            <p className="text-[8px] text-slate-600 font-black uppercase tracking-wider">{f.label}</p>
                            <p className={`text-sm font-bold ${f.value ? 'text-white' : 'text-slate-700'}`}>{fmt(f.value)}</p>
                          </div>
                        ))}
                      </div>

                      {/* Total */}
                      <div className="text-center min-w-[48px]">
                        <p className="text-[8px] text-slate-600 font-black uppercase tracking-wider">Total</p>
                        <p className="text-sm font-black text-white">{r.totalTrabalhado ? String(r.totalTrabalhado).slice(0,5) : '--'}</p>
                      </div>

                      {/* Edit button — oculto para o dia atual */}
                      {isToday(r.dataRegistro) ? (
                        <div className="w-[31px]" />
                      ) : (
                        <button
                          onClick={() => isEditing ? setEditando(null) : iniciarEdicao(r)}
                          className="p-2 rounded-lg transition-all"
                          style={isEditing ? {
                            color: 'var(--color-primary)',
                            backgroundColor: 'var(--color-primary-bg)',
                          } : { color: 'rgb(71 85 105)' }}
                          onMouseEnter={(e) => { if (!isEditing) { e.currentTarget.style.color = 'var(--color-primary)'; e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.05)'; }}}
                          onMouseLeave={(e) => { if (!isEditing) { e.currentTarget.style.color = 'rgb(71 85 105)'; e.currentTarget.style.backgroundColor = 'transparent'; }}}
                          title={isEditing ? 'Cancelar edição' : 'Editar horários'}
                        >
                          {isEditing ? <X size={15} /> : <Pencil size={15} />}
                        </button>
                      )}
                    </div>

                    {/* Inline Edit Form */}
                    {isEditing && (
                      <div style={{
                        padding: '0 16px 16px',
                        backgroundColor: 'var(--color-primary-bg)',
                        borderLeft: '2px solid var(--color-primary)',
                      }}>
                        <p className="text-[9px] font-black uppercase tracking-widest pt-3 mb-3" style={{ color: 'var(--color-primary)' }}>
                          Editar Horários — {fmtData(r.dataRegistro)}
                        </p>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-3">
                          {fieldConfig.map(f => (
                            <div key={f.key}>
                              <label className="block text-[9px] font-black text-slate-500 uppercase tracking-widest mb-1">{f.label}</label>
                              <input
                                type="text"
                                value={editForm[f.key]}
                                onChange={e => setEditForm(prev => ({ ...prev, [f.key]: maskTime(e.target.value) }))}
                                placeholder="HH:MM"
                                maxLength={5}
                                className="w-full px-3 py-2 bg-[#0a0a0a] border border-white/10 rounded-lg text-white text-sm font-bold placeholder:text-slate-700 outline-none transition-all text-center tracking-widest"
                                onFocus={(e) => { e.target.style.borderColor = 'var(--color-primary-ring)'; e.target.style.boxShadow = '0 0 0 1px var(--color-primary-ring)'; }}
                                onBlur={(e) => { e.target.style.borderColor = 'rgba(255,255,255,0.1)'; e.target.style.boxShadow = 'none'; }}
                              />
                            </div>
                          ))}
                        </div>
                        <div className="mb-3">
                          <label className="block text-[9px] font-black text-slate-500 uppercase tracking-widest mb-1">Justificativa <span className="text-slate-600">(mín. 10 caracteres)</span></label>
                          <input
                            type="text"
                            value={editForm.justificativa}
                            onChange={e => setEditForm(prev => ({ ...prev, justificativa: e.target.value }))}
                            placeholder="Descreva o motivo da edição..."
                            className="w-full px-3 py-2 bg-[#0a0a0a] border border-white/10 rounded-lg text-white text-sm placeholder:text-slate-700 outline-none transition-all"
                            onFocus={(e) => { e.target.style.borderColor = 'var(--color-primary-ring)'; e.target.style.boxShadow = '0 0 0 1px var(--color-primary-ring)'; }}
                            onBlur={(e) => { e.target.style.borderColor = 'rgba(255,255,255,0.1)'; e.target.style.boxShadow = 'none'; }}
                          />
                        </div>
                        <div className="flex gap-2 justify-end">
                          <button onClick={() => setEditando(null)}
                            className="px-4 py-2 text-slate-400 hover:text-white text-xs font-black uppercase tracking-widest transition-colors">
                            Cancelar
                          </button>
                          <button
                            onClick={() => salvarEdicao(r.id)}
                            disabled={editLoading}
                            className="flex items-center gap-2 px-5 py-2 text-black font-black text-xs uppercase tracking-widest rounded-xl hover:brightness-110 transition-all disabled:opacity-60"
                            style={{ backgroundColor: 'var(--color-primary)' }}
                          >
                            {editLoading ? <div className="w-3.5 h-3.5 border-2 border-black border-t-transparent rounded-full animate-spin" /> : <Check size={14} />}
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
        </div>

        {/* Edit hint */}
        {!loading && registros.length > 0 && (
          <p className="text-center text-[10px] text-slate-700 font-medium">
            Clique no ✏️ para editar os horários de dias anteriores
          </p>
        )}
      </main>
    </div>
  );
}
