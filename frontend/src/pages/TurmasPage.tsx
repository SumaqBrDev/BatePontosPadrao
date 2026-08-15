import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import api from '../services/api';
import BrandMark from '../components/BrandMark';
import { ArrowLeft, Plus, GraduationCap, Pencil, X, Save } from 'lucide-react';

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
  const navigate = useNavigate();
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
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,rgba(30,79,214,0.16),transparent_28%),linear-gradient(180deg,#06101d_0%,#0a1427_100%)] text-white pb-12">
      <header className="sticky top-0 z-40 bg-[#101b33]/90 backdrop-blur border-b border-white/10 px-4 py-4">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button onClick={() => navigate('/admin')} className="size-9 flex items-center justify-center rounded-full hover:bg-white/5 text-slate-400 hover:text-white transition-colors"><ArrowLeft size={18} /></button>
            <GraduationCap size={20} style={{ color: primaria }} />
            <BrandMark variant="horizontal" tone="dark" className="h-6" />
          </div>
          <button onClick={() => setModal({ tipo: 'criar' })} className="flex items-center gap-2 px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest hover:brightness-110 transition-all active:scale-95 text-black" style={{ backgroundColor: primaria }}>
            <Plus size={14} /> Nova Turma
          </button>
        </div>
      </header>

      <main className="max-w-5xl mx-auto p-4 pt-6 space-y-3">
        {erro && <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-xs font-bold">{erro}</div>}

        {loading ? (
          <div className="flex justify-center py-20"><div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" /></div>
        ) : turmas.length === 0 ? (
          <div className="text-center py-20"><GraduationCap size={40} className="mx-auto mb-4 text-slate-700" /><p className="text-slate-500 font-black text-sm uppercase tracking-widest">Nenhuma turma cadastrada</p></div>
        ) : (
          turmas.map(turma => (
            <div key={turma.id} className="bg-[#161616] rounded-2xl border border-white/5 p-5 hover:bg-white/[0.03] transition-all">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-4">
                  <div className="size-11 rounded-xl flex items-center justify-center text-black font-black text-sm flex-shrink-0" style={{ backgroundColor: primaria }}>
                    {turma.nome.charAt(0)}
                  </div>
                  <div>
                    <p className="font-black text-sm">{turma.nome}</p>
                    <div className="flex items-center gap-3 mt-1">
                      <span className="px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-widest"
                        style={{ backgroundColor: primaria + '20', color: primaria }}>
                        {DIAS_SEMANA[turma.diaSemana]} {turma.horarioInicio}{turma.horarioFim ? `-${turma.horarioFim}` : ''}
                      </span>
                    </div>
                    <div className="flex gap-3 mt-2 text-[9px] font-bold text-slate-500">
                      <span>Curso: {turma.curso.nome}</span>
                      <span>Prof: {turma.professor.nomeCompleto}</span>
                      <span>{turma._count.aulas} aula{turma._count.aulas !== 1 ? 's' : ''}</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={() => setModal({ tipo: 'editar', turma })} className="size-8 flex items-center justify-center rounded-lg hover:bg-white/10 text-slate-500 hover:text-white transition-colors">
                    <Pencil size={14} />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </main>

      {modal && <TurmaModal tipo={modal.tipo} turma={modal.turma} primaria={primaria} onClose={() => setModal(null)} onSaved={carregar} />}
    </div>
  );
}

function TurmaModal({ tipo, turma, primaria, onClose, onSaved }: {
  tipo: 'criar' | 'editar'; turma?: Turma; primaria: string;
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
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/80 backdrop-blur-sm p-4" onClick={onClose}>
      <div className="w-full max-w-md bg-[#161616] rounded-2xl border border-white/10 shadow-2xl" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between p-6 border-b border-white/5">
          <h2 className="font-black text-base uppercase tracking-widest">{tipo === 'criar' ? 'Nova Turma' : 'Editar Turma'}</h2>
          <button onClick={onClose}><X size={20} className="text-slate-500 hover:text-white" /></button>
        </div>
        <div className="p-6 space-y-4 max-h-[70vh] overflow-y-auto">
          {erro && <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-xs font-bold">{erro}</div>}
          {loadingDeps ? (
            <div className="flex justify-center py-8"><div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" /></div>
          ) : (
            <>
              <div>
                <label className="block text-[9px] font-black text-slate-500 uppercase tracking-widest mb-1.5">Nome da Turma</label>
                <input value={nome} onChange={e => setNome(e.target.value)} className="w-full bg-[#1e1e1e] border border-white/10 rounded-xl p-3 text-sm font-bold text-white placeholder-slate-600 focus:outline-none focus:border-white/20" placeholder="Ex: Turma A" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[9px] font-black text-slate-500 uppercase tracking-widest mb-1.5">Curso</label>
                  <select value={cursoId} onChange={e => setCursoId(e.target.value)} className="w-full bg-[#1e1e1e] border border-white/10 rounded-xl p-3 text-sm font-bold text-white focus:outline-none focus:border-white/20">
                    <option value="">Selecione...</option>
                    {cursos.map(c => <option key={c.id} value={c.id}>{c.nome}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-[9px] font-black text-slate-500 uppercase tracking-widest mb-1.5">Professor</label>
                  <select value={professorId} onChange={e => setProfessorId(e.target.value)} className="w-full bg-[#1e1e1e] border border-white/10 rounded-xl p-3 text-sm font-bold text-white focus:outline-none focus:border-white/20">
                    <option value="">Selecione...</option>
                    {professores.map(p => <option key={p.id} value={p.id}>{p.nomeCompleto}</option>)}
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-[9px] font-black text-slate-500 uppercase tracking-widest mb-1.5">Dia da Semana</label>
                <select value={diaSemana} onChange={e => setDiaSemana(e.target.value)} className="w-full bg-[#1e1e1e] border border-white/10 rounded-xl p-3 text-sm font-bold text-white focus:outline-none focus:border-white/20">
                  {DIAS_SEMANA.map((d, i) => <option key={i} value={i}>{d}</option>)}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[9px] font-black text-slate-500 uppercase tracking-widest mb-1.5">Início</label>
                  <input type="time" value={horarioInicio} onChange={e => setHorarioInicio(e.target.value)} className="w-full bg-[#1e1e1e] border border-white/10 rounded-xl p-3 text-sm font-bold text-white focus:outline-none focus:border-white/20" />
                </div>
                <div>
                  <label className="block text-[9px] font-black text-slate-500 uppercase tracking-widest mb-1.5">Fim</label>
                  <input type="time" value={horarioFim} onChange={e => setHorarioFim(e.target.value)} className="w-full bg-[#1e1e1e] border border-white/10 rounded-xl p-3 text-sm font-bold text-white focus:outline-none focus:border-white/20" />
                </div>
              </div>
              <button onClick={salvar} disabled={saving} className="w-full py-3 rounded-xl text-xs font-black uppercase tracking-widest text-black hover:brightness-110 transition-all disabled:opacity-50 flex items-center justify-center gap-2" style={{ backgroundColor: primaria }}>
                {saving ? <div className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin" /> : <Save size={14} />}
                {tipo === 'criar' ? 'Criar Turma' : 'Salvar'}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
