import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import api from '../services/api';
import BrandMark from '../components/BrandMark';
import { LogOut, Building2, Plus, Users2, Hash, ChevronRight } from 'lucide-react';

interface EmpresaResumo {
  id: string;
  nome: string;
  slug: string;
  ativo: boolean;
  totalColaboradores: number;
  totalAdmins: number;
  corPrimaria: string | null;
  logoUrl: string | null;
}

export default function SuperAdminDashboard() {
  const navigate = useNavigate();
  const { usuario, logout } = useAuth();
  const [empresas, setEmpresas] = useState<EmpresaResumo[]>([]);
  const [loading, setLoading] = useState(true);
  const [erro, setErro] = useState('');

  const carregar = useCallback(async () => {
    try {
      setErro('');
      const { data } = await api.get('/super/empresas');
      setEmpresas(data.dados);
    } catch {
      setErro('Erro ao carregar lista de empresas.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { carregar(); }, [carregar]);

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,rgba(30,79,214,0.16),transparent_28%),linear-gradient(180deg,#06101d_0%,#0a1427_100%)] text-white pb-12">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-[#101b33]/90 backdrop-blur border-b border-white/10 px-4 py-4">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <BrandMark variant="icon" tone="dark" className="size-9" />
            <div>
              <BrandMark variant="horizontal" tone="dark" className="h-6" />
              <p className="text-[9px] font-bold text-slate-500 uppercase tracking-wider">
                {usuario?.nome || 'Super Admin'}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => navigate('/super/empresas/nova')}
              className="flex items-center gap-2 px-4 py-2 text-black rounded-xl text-[10px] font-black uppercase tracking-widest hover:brightness-110 transition-all active:scale-95"
              style={{ backgroundColor: 'var(--color-primary)' }}
            >
              <Plus size={14} /> Nova Empresa
            </button>
            <button
              onClick={logout}
              className="size-9 flex items-center justify-center rounded-full hover:bg-white/5 text-slate-400 hover:text-red-400 transition-colors"
              title="Encerrar sessão"
            >
              <LogOut size={18} />
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto p-4 pt-8 space-y-6">
        {erro && (
          <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-xs font-bold">
            {erro}
          </div>
        )}

        {loading ? (
          <div className="flex justify-center py-20">
            <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
          </div>
        ) : empresas.length === 0 ? (
          <div className="text-center py-20">
            <Building2 size={40} className="mx-auto mb-4 text-slate-700" />
            <p className="text-slate-500 font-black text-sm uppercase tracking-widest">Nenhuma empresa cadastrada</p>
            <button
              onClick={() => navigate('/super/empresas/nova')}
              className="mt-4 px-5 py-3 text-black rounded-xl text-xs font-black uppercase tracking-widest hover:brightness-110 transition-all"
              style={{ backgroundColor: 'var(--color-primary)' }}
            >
              Criar Primeira Empresa
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {empresas.map(emp => {
              const cor = emp.corPrimaria || 'var(--color-primary)';
              return (
                <div
                  key={emp.id}
                  onClick={() => navigate(`/super/empresas/${emp.id}`)}
                  className="bg-[#161616] rounded-2xl border border-white/5 p-5 cursor-pointer hover:bg-white/[0.04] transition-all active:scale-[0.99] group"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div
                        className="size-11 rounded-xl flex items-center justify-center text-black font-black text-sm flex-shrink-0"
                        style={{ backgroundColor: cor }}
                      >
                        {emp.nome.split(' ').map(n => n[0]).slice(0, 2).join('')}
                      </div>
                      <div>
                        <p className="font-black text-sm">{emp.nome}</p>
                        <p className="text-[10px] font-mono text-slate-600">{emp.slug}</p>
                      </div>
                    </div>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[8px] font-black uppercase tracking-widest border ${
                        emp.ativo
                          ? 'text-primary border-primary'
                          : 'bg-red-500/10 border-red-500/20 text-red-400'
                      }`}
                      style={emp.ativo ? {
                        backgroundColor: 'var(--color-primary-bg)',
                        borderColor: 'var(--color-primary-border)',
                      } : {}}
                    >
                      {emp.ativo ? 'Ativo' : 'Inativo'}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-3 text-[10px]">
                    <div className="flex items-center gap-1.5 text-slate-500">
                      <Users2 size={13} />
                      <span>{emp.totalColaboradores} colaborador{emp.totalColaboradores !== 1 ? 'es' : ''}</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-slate-500">
                      <Hash size={13} />
                      <span>{emp.totalAdmins} admin{emp.totalAdmins !== 1 ? 's' : ''}</span>
                    </div>
                  </div>

                  {emp.logoUrl && (
                    <div className="mt-3 pt-3 border-t border-white/5">
                      <img
                        src={emp.logoUrl}
                        alt={`${emp.nome} logo`}
                        className="h-6 rounded object-contain opacity-60"
                        onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = 'none'; }}
                      />
                    </div>
                  )}

                  <div className="mt-3 flex justify-end text-slate-600 group-hover:text-white transition-colors">
                    <ChevronRight size={16} />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
