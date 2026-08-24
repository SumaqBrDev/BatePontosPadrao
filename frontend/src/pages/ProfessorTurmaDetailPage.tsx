import { useState, useEffect, useCallback } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../contexts/useAuth';
import api from '../services/api';
import AppShell from '../components/AppShell';
import { Card, Spinner, btnPrimary, btnOutline, StatusPill } from '../components/ui';
import { ArrowLeft, BookOpen, Check, Lock } from 'lucide-react';

// WU6 — Diário do Professor: GET /professor/turmas/:id retorna a turma com
// `aulas: [{id, concluida, dataRealizacao, aula: {id, numero, titulo}}]`.
// Escrita via PUT /professor/turmas/:id/aulas/batch (lote atômico) ou
// PUT /professor/turmas/:id/aulas/:aulaId — ambas exigem usuário habilitado.

interface AulaDiario {
  id: number;
  concluida: boolean;
  dataRealizacao: string | null;
  aula: { id: number; numero: number; titulo: string };
}

interface TurmaDetalhe {
  id: number;
  nome: string;
  status: string;
  tipo: string;
  curso: { id: number; nome: string } | null;
  aulas: AulaDiario[];
}

interface EditState {
  concluida: boolean;
  dataRealizacao: string; // yyyy-MM-dd ou ''
}

function toDateInputValue(iso: string | null): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, '0');
  const day = String(d.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function getTodayInputValue(): string {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/Sao_Paulo',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(new Date());
  const values = Object.fromEntries(parts.map(part => [part.type, part.value]));
  return `${values.year}-${values.month}-${values.day}`;
}

export default function ProfessorTurmaDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { usuario } = useAuth();
  const [turma, setTurma] = useState<TurmaDetalhe | null>(null);
  const [loading, setLoading] = useState(true);
  const [erro, setErro] = useState('');
  const [edits, setEdits] = useState<Record<number, EditState>>({});
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{ msg: string; tipo: 'ok' | 'erro' } | null>(null);

  // D5 — inabilitado lê o diário, mas não edita (backend também rejeita PUT).
  const ehInabilitado = usuario?.inhabilitado === true;
  const turmaFechada = turma?.status === 'fechada';

  const showToast = (msg: string, tipo: 'ok' | 'erro' = 'ok') => {
    setToast({ msg, tipo });
    setTimeout(() => setToast(null), 5000);
  };

  const carregar = useCallback(async () => {
    setLoading(true);
    setErro('');
    try {
      const { data } = await api.get(`/professor/turmas/${id}`);
      setTurma(data.dados);
      setEdits({});
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { mensagem?: string } } })?.response?.data?.mensagem;
      setErro(msg || 'Erro ao carregar o diário da turma.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => { carregar(); }, [carregar]);

  const setEdit = (aulaId: number, patch: Partial<EditState>) => {
    setEdits(prev => {
      const atual = prev[aulaId] ?? {
        concluida: turma?.aulas.find(a => a.id === aulaId)?.concluida ?? false,
        dataRealizacao: toDateInputValue(turma?.aulas.find(a => a.id === aulaId)?.dataRealizacao ?? null),
      };
      return { ...prev, [aulaId]: { ...atual, ...patch } };
    });
  };

  const getEdit = (a: AulaDiario): EditState =>
    edits[a.id] ?? { concluida: a.concluida, dataRealizacao: toDateInputValue(a.dataRealizacao) };

  const temMudancas = Object.keys(edits).length > 0;

  // Lote atômico: envia APENAS as aulas alteradas. O backend valida o lote
  // inteiro antes de qualquer escrita e rejeita 422 sem persistir nada.
  const salvarLote = async () => {
    if (!turma || !temMudancas) return;
    setSaving(true);
    try {
      const aulas = Object.entries(edits).map(([aulaId, e]) => ({
        id: Number(aulaId),
        concluida: e.concluida,
        dataRealizacao: e.dataRealizacao ? `${e.dataRealizacao}T12:00:00.000Z` : null,
      }));
      const { data } = await api.put(`/professor/turmas/${turma.id}/aulas/batch`, { aulas });
      const n = Array.isArray(data.dados) ? data.dados.length : aulas.length;
      showToast(`${n} aula${n !== 1 ? 's' : ''} atualizada${n !== 1 ? 's' : ''} com sucesso!`, 'ok');
      await carregar();
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { mensagem?: string } } })?.response?.data?.mensagem;
      showToast(msg || 'Erro ao salvar o diário. Nenhuma alteração foi persistida.', 'erro');
    } finally {
      setSaving(false);
    }
  };

  const concluidas = turma?.aulas.filter(a => a.concluida).length ?? 0;
  const total = turma?.aulas.length ?? 0;
  const pct = total === 0 ? 0 : Math.round((concluidas / total) * 100);

  return (
    <AppShell
      title={turma?.nome || 'Diário da Turma'}
      subtitle={turma ? `${turma.curso?.nome || 'Curso'} · ${concluidas}/${total} aulas concluídas` : 'Carregando...'}
    >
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
          <button onClick={() => navigate('/professor')} className={btnOutline}>
            <ArrowLeft size={16} /> Voltar às Turmas
          </button>
          {!ehInabilitado && !turmaFechada && (
            <button onClick={salvarLote} disabled={saving || !temMudancas} className={btnPrimary}>
              {saving ? <span className="size-3.5 border-2 border-current border-t-transparent rounded-full animate-spin" /> : <Check size={14} />}
              Salvar Alterações
            </button>
          )}
        </div>

        {erro && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-xs font-medium">{erro}</div>
        )}

        {ehInabilitado && (
          <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg text-amber-700 text-xs font-medium">
            Acesso somente leitura: você pode consultar o diário, mas não alterar o progresso das aulas.
          </div>
        )}

        {turmaFechada && (
          <div className="p-3 bg-slate-100 border border-slate-200 rounded-lg text-slate-600 text-xs font-medium">
            <Lock size={12} className="inline mr-1" />
            Turma fechada: o diário não pode mais ser alterado.
          </div>
        )}

        {/* Progress header */}
        <Card className="p-5">
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm font-semibold text-slate-900">Progresso do Diário</p>
            <StatusPill tone={pct === 100 ? 'green' : 'primary'}>{pct}%</StatusPill>
          </div>
          <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
            <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${pct}%` }} />
          </div>
          <p className="text-xs text-slate-500 mt-2">{concluidas} de {total} aulas concluídas</p>
        </Card>

        {/* Aulas */}
        <Card className="overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200">
            <h2 className="text-sm font-semibold text-slate-900">Aulas ({total})</h2>
          </div>

          {loading ? (
            <div className="flex justify-center py-16"><Spinner /></div>
          ) : !turma ? (
            <div className="text-center py-16 text-slate-500 font-medium">Turma não encontrada.</div>
          ) : turma.aulas.length === 0 ? (
            <div className="text-center py-16">
              <BookOpen size={32} className="mx-auto mb-3 text-slate-300" />
              <p className="text-slate-500 font-medium text-sm">Nenhuma aula vinculada a esta turma.</p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {turma.aulas.map(a => {
                const e = getEdit(a);
                const editavel = !ehInabilitado && !turmaFechada;
                return (
                  <div key={a.id} className="flex items-center justify-between gap-4 px-6 py-4 hover:bg-slate-50 transition-colors">
                    <div className="flex items-center gap-4 min-w-0">
                      <div className="size-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center text-xs font-bold flex-shrink-0">
                        {String(a.aula.numero).padStart(2, '0')}
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-slate-900 truncate">{a.aula.titulo}</p>
                        <p className="text-xs text-slate-500 mt-0.5">
                          {e.concluida
                            ? e.dataRealizacao
                              ? `Concluída em ${new Date(e.dataRealizacao + 'T12:00:00Z').toLocaleDateString('pt-BR', { timeZone: 'UTC' })}`
                              : 'Concluída'
                            : 'Pendente'}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-4 flex-shrink-0">
                      {editavel ? (
                        <>
                          <label className="inline-flex items-center gap-2 cursor-pointer select-none">
                            <input
                              type="checkbox"
                              checked={e.concluida}
                              onChange={ev => {
                                const concluida = ev.target.checked;
                                setEdit(a.id, {
                                  concluida,
                                  dataRealizacao: concluida
                                    ? (e.dataRealizacao || getTodayInputValue())
                                    : '',
                                });
                              }}
                              className="size-4 accent-[var(--color-primary)]"
                            />
                            <span className="text-xs font-medium text-slate-600">Concluída</span>
                          </label>
                          <input
                            type="date"
                            value={e.dataRealizacao}
                            onChange={ev => setEdit(a.id, { dataRealizacao: ev.target.value })}
                            disabled={!e.concluida}
                            className="px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-xs text-slate-700 outline-none focus:border-primary disabled:opacity-40"
                          />
                        </>
                      ) : (
                        <StatusPill tone={e.concluida ? 'green' : 'neutral'} dot>
                          {e.concluida ? 'Concluída' : 'Pendente'}
                        </StatusPill>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </Card>

        {!loading && turma && turma.aulas.length > 0 && !ehInabilitado && !turmaFechada && (
          <p className="text-center text-xs text-slate-400 font-medium">
            Marque as aulas concluídas e salve — as alterações são persistidas em lote.
          </p>
        )}
      </div>
    </AppShell>
  );
}
