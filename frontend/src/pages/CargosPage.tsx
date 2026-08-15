import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import api from '../services/api';
import BrandMark from '../components/BrandMark';
import { ArrowLeft, Plus, Briefcase, Pencil, Trash2, X, Save, Shield } from 'lucide-react';

interface Cargo {
  id: number;
  nome: string;
  descricao: string | null;
  isProtegido: boolean;
  _count: { funcionarios: number };
}

export default function CargosPage() {
  const navigate = useNavigate();
  const { empresaBranding } = useAuth();
  const primaria = empresaBranding?.corPrimaria || '#1e4fd6';
  const [cargos, setCargos] = useState<Cargo[]>([]);
  const [loading, setLoading] = useState(true);
  const [erro, setErro] = useState('');
  const [modal, setModal] = useState<{ tipo: 'criar' | 'editar'; cargo?: Cargo } | null>(null);

  const carregar = useCallback(async () => {
    try {
      setErro('');
      const { data } = await api.get('/admin/cargos');
      setCargos(data.dados);
    } catch {
      setErro('Erro ao carregar cargos.');
    } finally { setLoading(false); }
  }, []);

  useEffect(() => { carregar(); }, [carregar]);

  const handleDelete = async (cargo: Cargo) => {
    if (cargo.isProtegido) { setErro('Cargos protegidos não podem ser removidos.'); return; }
    if (!confirm(`Remover o cargo "${cargo.nome}"?`)) return;
    try {
      await api.delete(`/admin/cargos/${cargo.id}`);
      carregar();
    } catch {
      setErro('Erro ao remover cargo.');
    }
  };

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,rgba(30,79,214,0.16),transparent_28%),linear-gradient(180deg,#06101d_0%,#0a1427_100%)] text-white pb-12">
      <header className="sticky top-0 z-40 bg-[#101b33]/90 backdrop-blur border-b border-white/10 px-4 py-4">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button onClick={() => navigate('/admin')} className="size-9 flex items-center justify-center rounded-full hover:bg-white/5 text-slate-400 hover:text-white transition-colors"><ArrowLeft size={18} /></button>
            <Briefcase size={20} style={{ color: primaria }} />
            <BrandMark variant="horizontal" tone="dark" className="h-5" />
          </div>
          <button onClick={() => setModal({ tipo: 'criar' })} className="flex items-center gap-2 px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest hover:brightness-110 transition-all active:scale-95 text-black" style={{ backgroundColor: primaria }}>
            <Plus size={14} /> Novo Cargo
          </button>
        </div>
      </header>

      <main className="max-w-5xl mx-auto p-4 pt-6 space-y-3">
        {erro && <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-xs font-bold">{erro}</div>}

        {loading ? (
          <div className="flex justify-center py-20"><div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" /></div>
        ) : cargos.length === 0 ? (
          <div className="text-center py-20"><Briefcase size={40} className="mx-auto mb-4 text-slate-700" /><p className="text-slate-500 font-black text-sm uppercase tracking-widest">Nenhum cargo cadastrado</p></div>
        ) : (
          cargos.map(cargo => (
            <div key={cargo.id} className="bg-[#161616] rounded-2xl border border-white/5 p-5">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-4">
                  <div className="size-11 rounded-xl flex items-center justify-center text-black font-black text-sm flex-shrink-0" style={{ backgroundColor: primaria }}>
                    {cargo.nome.charAt(0)}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="font-black text-sm">{cargo.nome}</p>
                      {cargo.isProtegido && (
                        <span className="flex items-center gap-1 px-2 py-0.5 rounded-full text-[8px] font-black uppercase tracking-widest bg-amber-500/15 text-amber-400 border border-amber-500/20">
                          <Shield size={9} /> Protegido
                        </span>
                      )}
                    </div>
                    <p className="text-[10px] text-slate-500 mt-0.5">{cargo.descricao || 'Sem descrição'}</p>
                    <p className="text-[9px] font-bold text-slate-600 mt-1.5">{cargo._count.funcionarios} funcionário{cargo._count.funcionarios !== 1 ? 's' : ''}</p>
                  </div>
                </div>
                {!cargo.isProtegido && (
                  <div className="flex items-center gap-2">
                    <button onClick={() => setModal({ tipo: 'editar', cargo })} className="size-8 flex items-center justify-center rounded-lg hover:bg-white/10 text-slate-500 hover:text-white transition-colors">
                      <Pencil size={14} />
                    </button>
                    <button onClick={() => handleDelete(cargo)} className="size-8 flex items-center justify-center rounded-lg hover:bg-red-500/10 text-slate-500 hover:text-red-400 transition-colors">
                      <Trash2 size={14} />
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))
        )}
      </main>

      {modal && <CargoModal tipo={modal.tipo} cargo={modal.cargo} primaria={primaria} onClose={() => setModal(null)} onSaved={carregar} />}
    </div>
  );
}

function CargoModal({ tipo, cargo, primaria, onClose, onSaved }: {
  tipo: 'criar' | 'editar'; cargo?: Cargo; primaria: string;
  onClose: () => void; onSaved: () => void;
}) {
  const [nome, setNome] = useState(cargo?.nome || '');
  const [descricao, setDescricao] = useState(cargo?.descricao || '');
  const [saving, setSaving] = useState(false);
  const [erro, setErro] = useState('');

  const salvar = async () => {
    setErro('');
    if (nome.length < 2) { setErro('Nome deve ter ao menos 2 caracteres.'); return; }
    try {
      setSaving(true);
      const payload = { nome, descricao: descricao || null };
      if (tipo === 'criar') {
        await api.post('/admin/cargos', payload);
      } else {
        await api.patch(`/admin/cargos/${cargo!.id}`, payload);
      }
      onSaved();
      onClose();
    } catch (err: any) {
      setErro(err?.response?.data?.mensagem || 'Erro ao salvar cargo.');
    } finally { setSaving(false); }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/80 backdrop-blur-sm p-4" onClick={onClose}>
      <div className="w-full max-w-md bg-[#161616] rounded-2xl border border-white/10 shadow-2xl" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between p-6 border-b border-white/5">
          <h2 className="font-black text-base uppercase tracking-widest">{tipo === 'criar' ? 'Novo Cargo' : 'Editar Cargo'}</h2>
          <button onClick={onClose}><X size={20} className="text-slate-500 hover:text-white" /></button>
        </div>
        <div className="p-6 space-y-4">
          {erro && <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-xs font-bold">{erro}</div>}
          <div>
            <label className="block text-[9px] font-black text-slate-500 uppercase tracking-widest mb-1.5">Nome do Cargo</label>
            <input value={nome} onChange={e => setNome(e.target.value)} className="w-full bg-[#1e1e1e] border border-white/10 rounded-xl p-3 text-sm font-bold text-white placeholder-slate-600 focus:outline-none focus:border-white/20" placeholder="Ex: Professor" />
          </div>
          <div>
            <label className="block text-[9px] font-black text-slate-500 uppercase tracking-widest mb-1.5">Descrição</label>
            <textarea value={descricao} onChange={e => setDescricao(e.target.value)} rows={2} className="w-full bg-[#1e1e1e] border border-white/10 rounded-xl p-3 text-sm font-bold text-white placeholder-slate-600 focus:outline-none focus:border-white/20 resize-none" />
          </div>
          <button onClick={salvar} disabled={saving} className="w-full py-3 rounded-xl text-xs font-black uppercase tracking-widest text-black hover:brightness-110 transition-all disabled:opacity-50 flex items-center justify-center gap-2" style={{ backgroundColor: primaria }}>
            {saving ? <div className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin" /> : <Save size={14} />}
            {tipo === 'criar' ? 'Criar Cargo' : 'Salvar'}
          </button>
        </div>
      </div>
    </div>
  );
}
