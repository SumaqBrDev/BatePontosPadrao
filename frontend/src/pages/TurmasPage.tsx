import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../contexts/AuthContext';
import api from '../services/api';
import AppShell from '../components/AppShell';
import { Card, Modal, Spinner, inputCls, labelCls, btnPrimary } from '../components/ui';
import { Plus, GraduationCap, Pencil, Save } from 'lucide-react';

interface Turma {
  id: number;
  nome: string;
  diaSemana: number;
  horarioInicio: string;
  horarioFim: string | null;
  ativo: boolean;
  curso: { id: number; nome: string };
  professor: { id: string; nomeCompleto: string };
  _count: { aulas: number };
}

interface Curso { id: number; nome: string }
interface Professor { id: string; nomeCompleto: string; email: string }

const DIAS_SEMANA = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

export default function TurmasPage() {
  const { empresaBranding } = useAuth();
  const primaria = empresaBranding?.corPrimaria || '#1e4fd6';
  const [turmas, setTurmas] = useState<Turma[]>([]);
  const [loading, setLoading] = useState(true);
  const [erro, setErro] = useState('');
  const [modal, setModal] = useState<{ tipo: 'criar' | 'editar'; turma?: Turma } | null>(null);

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

  return (
    <AppShell title="Turmas" subtitle="Agrupamento de alunos por curso e professor">
      <div className="space-y-4">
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
          <Card className="text-center py-20">
            <GraduationCap size={40} className="mx-auto mb-4 text-slate-300" />
            <p className="text-slate-500 font-semibold text-sm">Nenhuma turma cadastrada</p>
            <p className="text-xs text-slate-400 mt-1">Crie a primeira turma para começar.</p>
          </Card>
        ) : (
          turmas.map(turma => (
            <Card key={turma.id} className="p-5 hover:shadow-sm hover:border-slate-300 transition-all">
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
                    <div className="flex items-center gap-3 mt-1.5">
                      <span
                        className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium"
                        style={{ backgroundColor: primaria + '12', color: primaria }}
                      >
                        {DIAS_SEMANA[turma.diaSemana]} {turma.horarioInicio}{turma.horarioFim ? `-${turma.horarioFim}` : ''}
                      </span>
                    </div>
                    <div className="flex gap-4 mt-2 text-xs font-medium text-slate-500">
                      <span>Curso: {turma.curso.nome}</span>
                      <span>Prof: {turma.professor.nomeCompleto}</span>
                      <span>{turma._count.aulas} aula{turma._count.aulas !== 1 ? 's' : ''}</span>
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
                </div>
              </div>
            </Card>
          ))
        )}
      </div>

      {modal && <TurmaModal tipo={modal.tipo} turma={modal.turma} onClose={() => setModal(null)} onSaved={carregar} />}
    </AppShell>
  );
}

function TurmaModal({ tipo, turma, onClose, onSaved }: {
  tipo: 'criar' | 'editar'; turma?: Turma;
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

  useEffect(() => {
    Promise.all([
      api.get('/admin/cursos'),
      api.get('/admin/professores'),
    ]).then(([cRes, pRes]) => {
      setCursos(cRes.data.dados);
      setProfessores(pRes.data.dados);
    }).catch(() => setErro('Erro ao carregar dados auxiliares.'))
    .finally(() => setLoadingDeps(false));
  }, []);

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
    } catch (err: any) {
      setErro(err?.response?.data?.mensagem || 'Erro ao salvar turma.');
    } finally { setSaving(false); }
  };

  return (
    <Modal title={tipo === 'criar' ? 'Nova Turma' : 'Editar Turma'} onClose={onClose}>
      <div className="p-6 space-y-4 max-h-[70vh] overflow-y-auto">
        {erro && <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-xs font-medium">{erro}</div>}
        {loadingDeps ? (
          <div className="flex justify-center py-8"><Spinner className="size-6" /></div>
        ) : (
          <>
            <div>
              <label className={labelCls}>Nome da Turma</label>
              <input value={nome} onChange={e => setNome(e.target.value)} className={inputCls} placeholder="Ex: Turma A" />
            </div>
            <div className="grid grid-cols-2 gap-3">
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
            </div>
            <div>
              <label className={labelCls}>Dia da Semana</label>
              <select value={diaSemana} onChange={e => setDiaSemana(e.target.value)} className={inputCls}>
                {DIAS_SEMANA.map((d, i) => <option key={i} value={i}>{d}</option>)}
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
