import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import api from '../services/api';
import AppShell from '../components/AppShell';
import { Card, StatusPill, Spinner, btnPrimary } from '../components/ui';
import { Building2, Plus, Users2, Hash, ChevronRight } from 'lucide-react';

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
  const { usuario } = useAuth();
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
    <AppShell title="Empresas" subtitle={usuario?.nome || 'Super Admin'}>
      <div className="space-y-6">
        {/* Action row */}
        <div className="flex items-center justify-between gap-3">
          <p className="text-sm text-slate-500">{empresas.length} empresa{empresas.length !== 1 ? 's' : ''} cadastrada{empresas.length !== 1 ? 's' : ''}</p>
          <button onClick={() => navigate('/super/empresas/nova')} className={btnPrimary}>
            <Plus size={16} /> Nova Empresa
          </button>
        </div>

        {erro && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-xs font-medium">{erro}</div>
        )}

        {loading ? (
          <div className="flex justify-center py-20"><Spinner /></div>
        ) : empresas.length === 0 ? (
          <Card className="text-center py-20">
            <Building2 size={40} className="mx-auto mb-4 text-slate-300" />
            <p className="text-slate-500 font-semibold text-sm">Nenhuma empresa cadastrada</p>
            <button
              onClick={() => navigate('/super/empresas/nova')}
              className={`${btnPrimary} mt-4`}
            >
              Criar Primeira Empresa
            </button>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {empresas.map(emp => {
              const cor = emp.corPrimaria || '#1e4fd6';
              return (
                <Card
                  key={emp.id}
                  className="p-5 cursor-pointer hover:shadow-sm hover:border-slate-300 transition-all group"
                  onClick={() => navigate(`/super/empresas/${emp.id}`)}
                >
                  <div className="flex items-start justify-between mb-4 gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className="size-11 rounded-xl flex items-center justify-center text-white font-bold text-sm flex-shrink-0"
                        style={{ backgroundColor: cor }}
                      >
                        {emp.nome.split(' ').map(n => n[0]).slice(0, 2).join('')}
                      </div>
                      <div className="min-w-0">
                        <p className="font-semibold text-sm text-slate-900 truncate">{emp.nome}</p>
                        <p className="text-xs font-mono text-slate-400 truncate">{emp.slug}</p>
                      </div>
                    </div>
                    <StatusPill tone={emp.ativo ? 'green' : 'red'} dot>
                      {emp.ativo ? 'Ativo' : 'Inativo'}
                    </StatusPill>
                  </div>

                  <div className="grid grid-cols-2 gap-3 text-xs text-slate-500">
                    <div className="flex items-center gap-1.5">
                      <Users2 size={14} className="text-slate-400" />
                      <span>{emp.totalColaboradores} colaborador{emp.totalColaboradores !== 1 ? 'es' : ''}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Hash size={14} className="text-slate-400" />
                      <span>{emp.totalAdmins} admin{emp.totalAdmins !== 1 ? 's' : ''}</span>
                    </div>
                  </div>

                  {emp.logoUrl && (
                    <div className="mt-3 pt-3 border-t border-slate-100">
                      <img
                        src={emp.logoUrl}
                        alt={`${emp.nome} logo`}
                        className="h-6 rounded object-contain opacity-70"
                        onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = 'none'; }}
                      />
                    </div>
                  )}

                  <div className="mt-3 flex justify-end text-slate-300 group-hover:text-primary transition-colors">
                    <ChevronRight size={16} />
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </AppShell>
  );
}
