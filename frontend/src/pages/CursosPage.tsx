import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import api from '../services/api';
import BrandMark from '../components/BrandMark';
import { ArrowLeft, Plus, BookOpen, ChevronRight, Pencil, X, Save } from 'lucide-react';

interface Curso {
  id: number;
  nome: string;
  descricao: string | null;
  ativo: boolean;
  _count: { aulas: number; turmas: number };
}

export default function CursosPage() {
  const navigate = useNavigate();
  const { empresaBranding } = useAuth();
  const primaria = empresaBranding?.corPrimaria || '#1e4fd6';
  const [cursos, setCursos] = useState<Curso[]>([]);
  const [loading, setLoading] = useState(true);
  const [erro, setErro] = useState('');
  const [modal, setModal] = useState<{ tipo: 'criar' | 'editar'; curso?: Curso } | null>(null);

  const carregar = useCallback(async () => {
    try {
      setErro('');
      const { data } = await api.get('/admin/cursos');
      setCursos(data.dados);
    } catch {
      setErro('Erro ao carregar cursos.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { carregar(); }, [carregar]);

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,rgba(30,79,214,0.16),transparent_28%),linear-gradient(180deg,#06101d_0%,#0a1427_100%)] text-white pb-12">
      <header className="sticky top-0 z-40 bg-[#101b33]/90 backdrop-blur border-b border-white/10 px-4 py-4">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button onClick={() => navigate('/admin')} className="size-9 flex items-center justify-center rounded-full hover:bg-white/5 text-slate-400 hover:text-white transition-colors">
              <ArrowLeft size={18} />
            </button>
            <BookOpen size={20} style={{ color: primaria }} />
            <BrandMark variant="horizontal" tone="dark" className="h-6" />
          </div>
          <button onClick={() => setModal({ tipo: 'criar' })} className="flex items-center gap-2 px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest hover:brightness-110 transition-all active:scale-95 text-black" style={{ backgroundColor: primaria }}>
            <Plus size={14} /> Novo Curso
          </button>
        </div>
      </header>

      <main className="max-w-5xl mx-auto p-4 pt-6 space-y-3">
        {erro && <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-xs font-bold">{erro}</div>}

        {loading ? (
          <div className="flex justify-center py-20"><div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" /></div>
        ) : cursos.length === 0 ? (
          <div className="text-center py-20"><BookOpen size={40} className="mx-auto mb-4 text-slate-700" /><p className="text-slate-500 font-black text-sm uppercase tracking-widest">Nenhum curso cadastrado</p></div>
        ) : (
          cursos.map(curso => (
            <div key={curso.id} className="bg-[#161616] rounded-2xl border border-white/5 p-5 hover:bg-white/[0.03] transition-all cursor-pointer" onClick={() => navigate(`/admin/cursos/${curso.id}`)}>
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-4">
                  <div className="size-11 rounded-xl flex items-center justify-center text-black font-black text-sm flex-shrink-0" style={{ backgroundColor: primaria }}>
                    {curso.nome.charAt(0)}
                  </div>
                  <div>
                    <p className="font-black text-sm">{curso.nome}</p>
                    <p className="text-[10px] text-slate-500 mt-0.5">{curso.descricao || 'Sem descrição'}</p>
                    <div className="flex gap-3 mt-2 text-[9px] font-bold text-slate-600">
                      <span>{curso._count.aulas} aula{curso._count.aulas !== 1 ? 's' : ''}</span>
                      <span>{curso._count.turmas} turma{curso._count.turmas !== 1 ? 's' : ''}</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={e => { e.stopPropagation(); setModal({ tipo: 'editar', curso }); }} className="size-8 flex items-center justify-center rounded-lg hover:bg-white/10 text-slate-500 hover:text-white transition-colors">
                    <Pencil size={14} />
                  </button>
                  <ChevronRight size={16} className="text-slate-600" />
                </div>
              </div>
            </div>
          ))
        )}
      </main>

      {/* Modal Criar/Editar */}
      {modal && <CursoModal tipo={modal.tipo} curso={modal.curso} primaria={primaria} onClose={() => setModal(null)} onSaved={carregar} />}
    </div>
  );
}

function CursoModal({ tipo, curso, primaria, onClose, onSaved }: {
  tipo: 'criar' | 'editar'; curso?: Curso; primaria: string;
  onClose: () => void; onSaved: () => void;
}) {
  const [nome, setNome] = useState(curso?.nome || '');
  const [descricao, setDescricao] = useState(curso?.descricao || '');
  const [saving, setSaving] = useState(false);
  const [erro, setErro] = useState('');

  const salvar = async () => {
    setErro('');
    if (nome.length < 2) { setErro('Nome deve ter ao menos 2 caracteres.'); return; }
    try {
      setSaving(true);
      if (tipo === 'criar') {
        await api.post('/admin/cursos', { nome, descricao: descricao || null });
      } else {
        await api.patch(`/admin/cursos/${curso!.id}`, { nome, descricao: descricao || null });
      }
      onSaved();
      onClose();
    } catch (err: any) {
      setErro(err?.response?.data?.mensagem || 'Erro ao salvar curso.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/80 backdrop-blur-sm p-4" onClick={onClose}>
      <div className="w-full max-w-md bg-[#161616] rounded-2xl border border-white/10 shadow-2xl" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between p-6 border-b border-white/5">
          <h2 className="font-black text-base uppercase tracking-widest">{tipo === 'criar' ? 'Novo Curso' : 'Editar Curso'}</h2>
          <button onClick={onClose} className="text-slate-500 hover:text-white transition-colors"><X size={20} /></button>
        </div>
        <div className="p-6 space-y-4">
          {erro && <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-xs font-bold">{erro}</div>}
          <div>
            <label className="block text-[9px] font-black text-slate-500 uppercase tracking-widest mb-1.5">Nome do Curso</label>
            <input value={nome} onChange={e => setNome(e.target.value)} className="w-full bg-[#1e1e1e] border border-white/10 rounded-xl p-3 text-sm font-bold text-white placeholder-slate-600 focus:outline-none focus:border-white/20 transition-colors" placeholder="Ex: Inglês Básico" />
          </div>
          <div>
            <label className="block text-[9px] font-black text-slate-500 uppercase tracking-widest mb-1.5">Descrição</label>
            <textarea value={descricao} onChange={e => setDescricao(e.target.value)} rows={3} className="w-full bg-[#1e1e1e] border border-white/10 rounded-xl p-3 text-sm font-bold text-white placeholder-slate-600 focus:outline-none focus:border-white/20 transition-colors resize-none" placeholder="Descrição opcional do curso" />
          </div>
          <button onClick={salvar} disabled={saving} className="w-full py-3 rounded-xl text-xs font-black uppercase tracking-widest text-black hover:brightness-110 transition-all disabled:opacity-50 flex items-center justify-center gap-2" style={{ backgroundColor: primaria }}>
            {saving ? <div className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin" /> : <Save size={14} />}
            {tipo === 'criar' ? 'Criar Curso' : 'Salvar Alterações'}
          </button>
        </div>
      </div>
    </div>
  );
}
