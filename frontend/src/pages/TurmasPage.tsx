import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../contexts/useAuth';
import api from '../services/api';
import AppShell from '../components/AppShell';
import { PageHeader } from '../components/ui';
import { BackButton, Card, Modal, Spinner, inputCls, labelCls, btnPrimary } from '../components/ui';
import { Plus, GraduationCap, Pencil, Save, LockKeyhole, CalendarDays, Clock3, Trash2 } from 'lucide-react';

interface Turma {
  id: number;
  nome: string;
  diaSemana: number;
  horarioInicio: string;
  horarioFim: string | null;
  ativo: boolean;
  status: 'aberta' | 'fechada';
  justificativaFechamento: string | null;
  fechadaEm: string | null;
  curso: { id: number; nome: string };
  professor: { id: string; nomeCompleto: string };
  _count: { aulas: number };
}

interface Curso { id: number; nome: string }
interface Professor { id: string; nomeCompleto: string; email: string }

const DIAS_SEMANA = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
const DIAS_SEMANA_COMPLETO = ['Domingo', 'Segunda-feira', 'Terça-feira', 'Quarta-feira', 'Quinta-feira', 'Sexta-feira', 'Sábado'];

export default function TurmasPage() {
  const { empresaBranding } = useAuth();
  const primaria = empresaBranding?.corPrimaria || '#1e4fd6';
  const [turmas, setTurmas] = useState<Turma[]>([]);
  const [loading, setLoading] = useState(true);
  const [erro, setErro] = useState('');
  const [modal, setModal] = useState<{ tipo: 'criar' | 'editar' | 'fechar' | 'eliminar'; turma?: Turma } | null>(null);

  const carregar = useCallback(async () => {
    try {
      setErro('');
      const { data } = await api.get('/admin/turmas');
      setTurmas(data.dados);
    } catch {
      setErro('Erro ao carregar turmas.');
    } finally { setLoading(false); }
  }, []);

  useEffect(() => { carregar(); }, [carregar]);

  const eliminarTurma = async (turma: Turma) => {
    try {
      setErro('');
      await api.delete(`/admin/turmas/${turma.id}`);
      await carregar();
      setModal(null);
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { mensagem?: string } } })?.response?.data?.mensagem;
      setErro(msg || 'Erro ao eliminar turma.');
    }
  };

  const turmasPorDia = DIAS_SEMANA.map((nome, dia) => ({
    nome,
    dia,
    turmas: turmas
      .filter(turma => turma.diaSemana === dia)
      .sort((a, b) => a.horarioInicio.localeCompare(b.horarioInicio)),
  })).filter(grupo => grupo.turmas.length > 0);

  return (
    <AppShell title="Turmas" subtitle="Agrupamento de alunos por curso e professor">
      <PageHeader title="Turmas" description="Organização de cursos, professores e alunos." />
      <div className="space-y-4">
        <BackButton to="/admin" label="Voltar ao Dashboard" />

        {/* Action row */}
        <div className="flex items-center justify-between gap-3">
          <p className="text-sm text-slate-500">{turmas.length} turma{turmas.length !== 1 ? 's' : ''} cadastrada{turmas.length !== 1 ? 's' : ''}</p>
          <button onClick={() => setModal({ tipo: 'criar' })} className={btnPrimary}>
            <Plus size={16} /> Nova Turma
          </button>
        </div>

        {erro && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-xs font-medium">{erro}</div>
        )}

        {loading ? (
          <div className="flex justify-center py-20"><Spinner /></div>
        ) : turmas.length === 0 ? (
          <Card className="text-center py-16">
            <GraduationCap size={40} className="mx-auto mb-4 text-slate-300" />
            <p className="text-slate-500 font-semibold text-sm">Nenhuma turma cadastrada</p>
            <p className="text-xs text-slate-400 mt-2 max-w-sm mx-auto">
              As turmas não foram importadas automaticamente. Cadastre a primeira turma,
              vincule o curso e selecione o professor responsável.
            </p>
            <button
              type="button"
              onClick={() => setModal({ tipo: 'criar' })}
              className={`${btnPrimary} mt-4 mx-auto`}
            >
              <Plus size={16} /> Nova Turma
            </button>
          </Card>
        ) : (
          <div className="space-y-6">
            {turmasPorDia.map(grupo => (
              <section key={grupo.dia} aria-labelledby={`dia-${grupo.dia}`}>
                <div className="mb-3 flex items-center gap-3">
                  <span className="inline-flex size-7 flex-shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <CalendarDays size={14} />
                  </span>
                  <h2 id={`dia-${grupo.dia}`} className="text-xs font-bold uppercase tracking-widest text-primary">
                    {DIAS_SEMANA_COMPLETO[grupo.dia]}
                    <span className="ml-2 font-normal normal-case tracking-normal text-slate-400">
                      {grupo.turmas.length} turma{grupo.turmas.length !== 1 ? 's' : ''}
                    </span>
                  </h2>
                  <div className="h-px flex-1 bg-primary/15" />
                </div>

                <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
                  {grupo.turmas.map(turma => (
                    <Card key={turma.id} className={`p-5 ${turma.status === 'fechada' ? 'border-slate-200' : 'border-primary/20'} hover:-translate-y-0.5 hover:shadow-md transition-all`}>
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex items-center gap-4 min-w-0">
                          <div
                            className="size-11 rounded-xl flex items-center justify-center text-white font-bold text-sm flex-shrink-0"
                            style={{ backgroundColor: primaria }}
                          >
                            {turma.nome.charAt(0)}
                          </div>
                          <div className="min-w-0">
                            <p className="font-semibold text-sm text-slate-900">{turma.nome}</p>
                            <div className="flex flex-wrap items-center gap-2.5 mt-1.5">
                              <span
                                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold"
                                style={{ backgroundColor: primaria + '12', color: primaria }}
                              >
                                <Clock3 size={13} />
                                {turma.horarioInicio}{turma.horarioFim ? `-${turma.horarioFim}` : ''}
                              </span>
                              {turma.status === 'fechada' ? (
                                <span className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">
                                  Fechada
                                </span>
                              ) : (
                                <span className="inline-flex items-center rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                                  Aberta
                                </span>
                              )}
                            </div>
                            <div className="flex flex-wrap gap-2 mt-2">
                              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-slate-600 text-white">
                                {turma.curso.nome}
                              </span>
                              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-amber-500 text-white">
                                {turma.professor.nomeCompleto}
                              </span>
                              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-blue-600 text-white">
                                {turma._count.aulas} aula{turma._count.aulas !== 1 ? 's' : ''}
                              </span>
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 flex-shrink-0">
                          <button
                            onClick={() => setModal({ tipo: 'editar', turma })}
                            className="size-8 flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
                            aria-label="Editar turma"
                          >
                            <Pencil size={14} />
                          </button>
                          {turma.status !== 'fechada' && (
                            <button
                              onClick={() => setModal({ tipo: 'fechar', turma })}
                              className="inline-flex items-center justify-center gap-2 px-3 py-2 rounded-lg border border-amber-200 bg-amber-50 text-amber-800 text-xs font-semibold hover:bg-amber-100 hover:border-amber-300 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500/40 transition-all"
                              aria-label="Fechar turma"
                              title="Fechar turma"
                            >
                              <LockKeyhole size={15} strokeWidth={2} />
                              <span>Fechar</span>
                            </button>
                          )}
                          <button
                            onClick={() => setModal({ tipo: 'eliminar', turma })}
                            className="size-8 flex items-center justify-center rounded-lg text-red-500/70 hover:text-red-600 hover:bg-red-50 transition-colors"
                            aria-label="Eliminar turma"
                            title="Eliminar turma"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>
              </section>
            ))}
          </div>
        )}
      </div>

      {modal?.tipo === 'eliminar' && modal.turma && (
        <Modal title="Eliminar Turma" onClose={() => setModal(null)}>
          <div className="p-6 space-y-4">
            <p className="text-sm text-slate-600">
              Tem certeza que deseja eliminar a turma{' '}
              <span className="font-semibold text-slate-900">"{modal.turma.nome}"</span>?
              Esta ação desativa a turma e ela deixará de aparecer na listagem. O histórico de aulas é preservado.
            </p>
            <div className="flex gap-2 justify-end">
              <button
                onClick={() => setModal(null)}
                className="px-4 py-2 text-slate-500 hover:text-slate-700 text-xs font-semibold transition-colors"
              >
                Cancelar
              </button>
              <button
                onClick={() => void eliminarTurma(modal.turma!)}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-red-600 text-white text-sm font-semibold hover:bg-red-700 active:scale-[0.99] transition-all"
              >
                <Trash2 size={14} /> Eliminar
              </button>
            </div>
          </div>
        </Modal>
      )}
      {modal && modal.tipo !== 'eliminar' && (
        <TurmaModal tipo={modal.tipo} turma={modal.turma} onClose={() => setModal(null)} onSaved={carregar} />
      )}
    </AppShell>
  );
}

function TurmaModal({ tipo, turma, onClose, onSaved }: {
  tipo: 'criar' | 'editar' | 'fechar'; turma?: Turma;
  onClose: () => void; onSaved: () => void;
}) {
  const [cursos, setCursos] = useState<Curso[]>([]);
  const [professores, setProfessores] = useState<Professor[]>([]);
  const [nome, setNome] = useState(turma?.nome || '');
  const [cursoId, setCursoId] = useState(turma?.curso.id.toString() || '');
  const [professorId, setProfessorId] = useState(turma?.professor.id || '');
  const [diaSemana, setDiaSemana] = useState(turma?.diaSemana.toString() || '1');
  const [horarioInicio, setHorarioInicio] = useState(turma?.horarioInicio || '08:00');
  const [horarioFim, setHorarioFim] = useState(turma?.horarioFim || '');
  const [saving, setSaving] = useState(false);
  const [erro, setErro] = useState('');
  const [loadingDeps, setLoadingDeps] = useState(true);
  const [justificativa, setJustificativa] = useState('');

  useEffect(() => {
    if (tipo === 'fechar') {
      setLoadingDeps(false);
      return;
    }
    Promise.all([
      api.get('/admin/cursos'),
      api.get('/admin/professores'),
    ]).then(([cRes, pRes]) => {
      setCursos(cRes.data.dados);
      setProfessores(pRes.data.dados);
    }).catch(() => setErro('Erro ao carregar dados auxiliares.'))
    .finally(() => setLoadingDeps(false));
  }, [tipo]);

  const salvar = async () => {
    setErro('');
    if (nome.length < 2) { setErro('Nome deve ter ao menos 2 caracteres.'); return; }
    if (!cursoId) { setErro('Selecione um curso.'); return; }
    if (!professorId) { setErro('Selecione um professor.'); return; }
    try {
      setSaving(true);
      const payload = { nome, cursoId: parseInt(cursoId), professorId, diaSemana: parseInt(diaSemana), horarioInicio, horarioFim: horarioFim || null };
      if (tipo === 'criar') {
        await api.post('/admin/turmas', payload);
      } else {
        await api.patch(`/admin/turmas/${turma!.id}`, payload);
      }
      onSaved();
      onClose();
    } catch (err: unknown) {
      setErro((err as { response?: { data?: { mensagem?: string } } })?.response?.data?.mensagem || 'Erro ao salvar turma.');
    } finally { setSaving(false); }
  };

  const fechar = async () => {
    setErro('');
    if (justificativa.trim().length < 5) {
      setErro('A justificativa deve ter ao menos 5 caracteres.');
      return;
    }
    try {
      setSaving(true);
      await api.patch(`/admin/turmas/${turma!.id}/fechar`, { justificativa: justificativa.trim() });
      onSaved();
      onClose();
    } catch (err: unknown) {
      setErro((err as { response?: { data?: { mensagem?: string } } })?.response?.data?.mensagem || 'Erro ao fechar turma.');
    } finally { setSaving(false); }
  };

  return (
    <Modal title={tipo === 'criar' ? 'Nova Turma' : tipo === 'editar' ? 'Editar Turma' : 'Fechar Turma'} onClose={onClose}>
      <div className="p-6 space-y-4 max-h-[70vh] overflow-y-auto">
        {erro && <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-xs font-medium">{erro}</div>}
        {tipo === 'fechar' ? (
          <>
            <p className="text-sm text-slate-600">A turma <strong>{turma?.nome}</strong> não poderá ser reaberta depois do fechamento.</p>
            <div>
              <label className={labelCls}>Justificativa</label>
              <textarea value={justificativa} onChange={e => setJustificativa(e.target.value)} className={`${inputCls} min-h-24 resize-y`} placeholder="Informe o motivo do fechamento" />
            </div>
            <button onClick={fechar} disabled={saving} className={`${btnPrimary} w-full`}>
              {saving ? <span className="size-4 border-2 border-current border-t-transparent rounded-full animate-spin" /> : <LockKeyhole size={14} />}
              Fechar Turma
            </button>
          </>
        ) : loadingDeps ? (
          <div className="flex justify-center py-8"><Spinner className="size-6" /></div>
        ) : (
          <>
            <div>
              <label className={labelCls}>Nome da Turma</label>
              <input value={nome} onChange={e => setNome(e.target.value)} className={inputCls} placeholder="Ex: Turma A" />
            </div>
            <div>
              <label className={labelCls}>Curso</label>
              <select value={cursoId} onChange={e => setCursoId(e.target.value)} className={inputCls}>
                <option value="">Selecione...</option>
                {cursos.map(c => <option key={c.id} value={c.id}>{c.nome}</option>)}
              </select>
            </div>
            <div>
              <label className={labelCls}>Professor</label>
              <select value={professorId} onChange={e => setProfessorId(e.target.value)} className={inputCls}>
                <option value="">Selecione...</option>
                {professores.map(p => <option key={p.id} value={p.id}>{p.nomeCompleto}</option>)}
              </select>
            </div>
            <div>
              <label className={labelCls}>Dia</label>
              <select value={diaSemana} onChange={e => setDiaSemana(e.target.value)} className={inputCls}>
                {DIAS_SEMANA_COMPLETO.map((d, i) => <option key={i} value={i}>{d}</option>)}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className={labelCls}>Início</label>
                <input type="time" value={horarioInicio} onChange={e => setHorarioInicio(e.target.value)} className={inputCls} />
              </div>
              <div>
                <label className={labelCls}>Fim</label>
                <input type="time" value={horarioFim} onChange={e => setHorarioFim(e.target.value)} className={inputCls} />
              </div>
            </div>
            <button onClick={salvar} disabled={saving} className={`${btnPrimary} w-full`}>
              {saving ? <span className="size-4 border-2 border-current border-t-transparent rounded-full animate-spin" /> : <Save size={14} />}
              {tipo === 'criar' ? 'Criar Turma' : 'Salvar'}
            </button>
          </>
        )}
      </div>
    </Modal>
  );
}
