import { useState, useEffect, useCallback } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import api from '../services/api';
import { ArrowLeft, Plus, BookOpen, Pencil, Trash2, X, Save, Check, GraduationCap } from 'lucide-react';

interface Aula {
  id: number;
  numero: number;
  titulo: string;
  descricao: string | null;
}

interface CursoFull {
  id: number;
  nome: string;
  descricao: string | null;
  aulas: Aula[];
  turmas: { id: number; nome: string; professor: { id: string; nomeCompleto: string } }[];
}

interface Professor {
  id: string;
  nomeCompleto: string;
  email: string;
  tipo: string;
}

export default function AulasPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { empresaBranding } = useAuth();
  const primaria = empresaBranding?.corPrimaria || '#1e4fd6';
  const [curso, setCurso] = useState<CursoFull | null>(null);
  const [professores, setProfessores] = useState<Professor[]>([]);
  const [loading, setLoading] = useState(true);
  const [erro, setErro] = useState('');
  const [modalAula, setModalAula] = useState<{ tipo: 'criar' | 'editar'; aula?: Aula } | null>(null);
  const [modalProf, setModalProf] = useState(false);

  const carregar = useCallback(async () => {
    try {
      setErro('');
      const [cursoRes, profRes] = await Promise.all([
        api.get(`/admin/cursos/${id}`),
        api.get('/admin/professores').catch(() => ({ data: { dados: [] } })),
      ]);
      setCurso(cursoRes.data.dados);
      setProfessores(profRes.data.dados);
    } catch {
      setErro('Erro ao carregar curso.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => { carregar(); }, [carregar]);

  const handleDeleteAula = async (aulaId: number) => {
    if (!confirm('Remover esta aula?')) return;
    try {
      await api.delete(`/admin/aulas/${aulaId}`);
      carregar();
    } catch { setErro('Erro ao remover aula.'); }
  };

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,rgba(30,79,214,0.16),transparent_28%),linear-gradient(180deg,#06101d_0%,#0a1427_100%)] text-white pb-12">
      <header className="sticky top-0 z-40 bg-[#101b33]/90 backdrop-blur border-b border-white/10 px-4 py-4">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button onClick={() => navigate('/admin/cursos')} className="size-9 flex items-center justify-center rounded-full hover:bg-white/5 text-slate-400 hover:text-white transition-colors">
              <ArrowLeft size={18} />
            </button>
            <BookOpen size={20} style={{ color: primaria }} />
            <h1 className="font-black text-sm uppercase tracking-widest">{curso?.nome || 'Carregando...'}</h1>
          </div>
          <button onClick={() => setModalAula({ tipo: 'criar' })} className="flex items-center gap-2 px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest hover:brightness-110 transition-all active:scale-95 text-black" style={{ backgroundColor: primaria }}>
            <Plus size={14} /> Nova Aula
          </button>
        </div>
      </header>

      <main className="max-w-5xl mx-auto p-4 pt-6 space-y-6">
        {erro && <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-xs font-bold">{erro}</div>}

        {loading ? (
          <div className="flex justify-center py-20"><div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" /></div>
        ) : (
          <>
            {/* Professores atribuídos */}
            {curso && (
              <div className="bg-[#161616] rounded-2xl border border-white/5 p-5">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Professores</h2>
                  <button onClick={() => setModalProf(true)} className="flex items-center gap-1.5 text-[9px] font-black uppercase tracking-widest hover:brightness-110 transition-colors" style={{ color: primaria }}>
                    <Plus size={12} /> Atribuir
                  </button>
                </div>
                {curso.turmas.length === 0 ? (
                  <p className="text-slate-600 text-xs font-bold">Nenhum professor atribuído a este curso.</p>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {curso.turmas.map(t => (
                      <div key={t.id} className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-[11px] font-bold"
                        style={{ backgroundColor: primaria + '15', color: primaria }}>
                        <GraduationCap size={12} />
                        {t.professor.nomeCompleto}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Lista de Aulas */}
            <div className="bg-[#161616] rounded-2xl border border-white/5 overflow-hidden">
              <div className="px-6 py-4 border-b border-white/5">
                <h2 className="font-black text-xs uppercase tracking-widest text-slate-400">
                  Aulas do Curso {curso && `(${curso.aulas.length})`}
                </h2>
              </div>

              {curso && curso.aulas.length === 0 ? (
                <div className="text-center py-16">
                  <BookOpen size={32} className="mx-auto mb-3 text-slate-700" />
                  <p className="text-slate-500 font-black text-xs uppercase tracking-widest">Nenhuma aula cadastrada</p>
                </div>
              ) : (
                <div className="divide-y divide-white/5">
                  {curso?.aulas.map(aula => (
                    <div key={aula.id} className="flex items-center justify-between p-4 px-6 hover:bg-white/5 transition-colors">
                      <div className="flex items-center gap-4">
                        <div className="size-8 rounded-lg flex items-center justify-center text-xs font-black" style={{ backgroundColor: primaria + '20', color: primaria }}>
                          {String(aula.numero).padStart(2, '0')}
                        </div>
                        <div>
                          <p className="text-sm font-bold">{aula.titulo}</p>
                          {aula.descricao && <p className="text-[10px] text-slate-500 mt-0.5">{aula.descricao}</p>}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <button onClick={() => setModalAula({ tipo: 'editar', aula })} className="size-8 flex items-center justify-center rounded-lg hover:bg-white/10 text-slate-500 hover:text-white transition-colors">
                          <Pencil size={14} />
                        </button>
                        <button onClick={() => handleDeleteAula(aula.id)} className="size-8 flex items-center justify-center rounded-lg hover:bg-red-500/10 text-slate-500 hover:text-red-400 transition-colors">
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        )}
      </main>

      {modalAula && <AulaModal tipo={modalAula.tipo} aula={modalAula.aula} cursoId={Number(id)} primaria={primaria} onClose={() => setModalAula(null)} onSaved={carregar} />}
      {modalProf && curso && <ProfessorModal cursoId={curso.id} professores={professores} primaria={primaria} onClose={() => setModalProf(false)} onSaved={carregar} />}
    </div>
  );
}

function AulaModal({ tipo, aula, cursoId, primaria, onClose, onSaved }: {
  tipo: 'criar' | 'editar'; aula?: Aula; cursoId: number; primaria: string;
  onClose: () => void; onSaved: () => void;
}) {
  const [numero, setNumero] = useState(aula?.numero.toString() || '');
  const [titulo, setTitulo] = useState(aula?.titulo || '');
  const [descricao, setDescricao] = useState(aula?.descricao || '');
  const [saving, setSaving] = useState(false);
  const [erro, setErro] = useState('');

  const salvar = async () => {
    setErro('');
    const num = parseInt(numero);
    if (isNaN(num) || num < 1) { setErro('Número da aula deve ser positivo.'); return; }
    if (titulo.length < 2) { setErro('Título deve ter ao menos 2 caracteres.'); return; }
    try {
      setSaving(true);
      const payload = { numero: num, titulo, descricao: descricao || null };
      if (tipo === 'criar') {
        await api.post(`/admin/cursos/${cursoId}/aulas`, payload);
      } else {
        await api.patch(`/admin/aulas/${aula!.id}`, payload);
      }
      onSaved();
      onClose();
    } catch (err: any) {
      setErro(err?.response?.data?.mensagem || 'Erro ao salvar aula.');
    } finally { setSaving(false); }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/80 backdrop-blur-sm p-4" onClick={onClose}>
      <div className="w-full max-w-md bg-[#161616] rounded-2xl border border-white/10 shadow-2xl" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between p-6 border-b border-white/5">
          <h2 className="font-black text-base uppercase tracking-widest">{tipo === 'criar' ? 'Nova Aula' : 'Editar Aula'}</h2>
          <button onClick={onClose}><X size={20} className="text-slate-500 hover:text-white" /></button>
        </div>
        <div className="p-6 space-y-4">
          {erro && <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-xs font-bold">{erro}</div>}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[9px] font-black text-slate-500 uppercase tracking-widest mb-1.5">Nº</label>
              <input type="number" min="1" value={numero} onChange={e => setNumero(e.target.value)} className="w-full bg-[#1e1e1e] border border-white/10 rounded-xl p-3 text-sm font-bold text-white placeholder-slate-600 focus:outline-none focus:border-white/20" placeholder="1" />
            </div>
            <div>
              <label className="block text-[9px] font-black text-slate-500 uppercase tracking-widest mb-1.5">Título</label>
              <input value={titulo} onChange={e => setTitulo(e.target.value)} className="w-full bg-[#1e1e1e] border border-white/10 rounded-xl p-3 text-sm font-bold text-white placeholder-slate-600 focus:outline-none focus:border-white/20" placeholder="Ex: Introdução" />
            </div>
          </div>
          <div>
            <label className="block text-[9px] font-black text-slate-500 uppercase tracking-widest mb-1.5">Descrição</label>
            <textarea value={descricao} onChange={e => setDescricao(e.target.value)} rows={2} className="w-full bg-[#1e1e1e] border border-white/10 rounded-xl p-3 text-sm font-bold text-white placeholder-slate-600 focus:outline-none focus:border-white/20 resize-none" />
          </div>
          <button onClick={salvar} disabled={saving} className="w-full py-3 rounded-xl text-xs font-black uppercase tracking-widest text-black hover:brightness-110 transition-all disabled:opacity-50 flex items-center justify-center gap-2" style={{ backgroundColor: primaria }}>
            {saving ? <div className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin" /> : <Save size={14} />}
            {tipo === 'criar' ? 'Criar Aula' : 'Salvar'}
          </button>
        </div>
      </div>
    </div>
  );
}

function ProfessorModal({ cursoId, professores, primaria, onClose, onSaved }: {
  cursoId: number; professores: Professor[]; primaria: string;
  onClose: () => void; onSaved: () => void;
}) {
  const [profId, setProfId] = useState('');
  const [saving, setSaving] = useState(false);
  const [erro, setErro] = useState('');

  const atribuir = async () => {
    if (!profId) return;
    try {
      setSaving(true);
      setErro('');
      await api.post(`/admin/professores/${profId}/cursos/${cursoId}`);
      onSaved();
      onClose();
    } catch (err: any) {
      setErro(err?.response?.data?.mensagem || 'Erro ao atribuir professor.');
    } finally { setSaving(false); }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/80 backdrop-blur-sm p-4" onClick={onClose}>
      <div className="w-full max-w-md bg-[#161616] rounded-2xl border border-white/10 shadow-2xl" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between p-6 border-b border-white/5">
          <h2 className="font-black text-base uppercase tracking-widest">Atribuir Professor</h2>
          <button onClick={onClose}><X size={20} className="text-slate-500 hover:text-white" /></button>
        </div>
        <div className="p-6 space-y-4">
          {erro && <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-xs font-bold">{erro}</div>}
          <div>
            <label className="block text-[9px] font-black text-slate-500 uppercase tracking-widest mb-1.5">Professor</label>
            <select value={profId} onChange={e => setProfId(e.target.value)} className="w-full bg-[#1e1e1e] border border-white/10 rounded-xl p-3 text-sm font-bold text-white focus:outline-none focus:border-white/20">
              <option value="">Selecione...</option>
              {professores.map(p => (
                <option key={p.id} value={p.id}>{p.nomeCompleto} ({p.email})</option>
              ))}
            </select>
          </div>
          <button onClick={atribuir} disabled={saving || !profId} className="w-full py-3 rounded-xl text-xs font-black uppercase tracking-widest text-black hover:brightness-110 transition-all disabled:opacity-50 flex items-center justify-center gap-2" style={{ backgroundColor: primaria }}>
            {saving ? <div className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin" /> : <Check size={14} />}
            Atribuir
          </button>
        </div>
      </div>
    </div>
  );
}
