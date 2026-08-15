import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import api from '../services/api';
import { Users, Clock, AlertTriangle, TrendingUp, ChevronRight, UserCog, Palette, BookOpen, GraduationCap, Briefcase, Calendar, AlertCircle } from 'lucide-react';
import AppShell from '../components/AppShell';
import { Card, StatusPill } from '../components/ui';

interface ResumoItem {
  id: string;
  nome: string;
  email: string;
  tipo: string;
  totalDias: number;
  completos: number;
  incompletos: number;
  problemas: number;
}

interface EmpresaInfo {
  nome: string;
  slug: string;
  logoUrl: string | null;
  corPrimaria: string | null;
}

export default function DashboardAdmin() {
  const { empresaBranding } = useAuth();
  const navigate = useNavigate();
  const [relatorio, setRelatorio] = useState<ResumoItem[]>([]);
  const [totalColaboradores, setTotalColaboradores] = useState(0);
  const [loading, setLoading] = useState(true);
  const [empresaInfo, setEmpresaInfo] = useState<EmpresaInfo | null>(null);
  const [subscriptionStatus, setSubscriptionStatus] = useState<{
    status: string;
    daysRemaining: number | null;
    trialEndsAt: string | null;
  } | null>(null);

  const primaria = empresaInfo?.corPrimaria || empresaBranding?.corPrimaria || '#1e4fd6';

  const carregar = useCallback(async () => {
    try {
      const [relRes, empRes, subRes] = await Promise.all([
        api.get('/admin/relatorio/geral'),
        api.get('/admin/empresa').catch(() => null),
        api.get('/stripe/status').catch(() => null),
      ]);
      // Filtrar apenas colaboradores (excluir administradores do relatório)
      const apenasColaboradores = relRes.data.dados.filter((r: ResumoItem) => r.tipo === 'colaborador');
      setRelatorio(apenasColaboradores);
      setTotalColaboradores(relRes.data.totalColaboradores ?? apenasColaboradores.length);
      if (empRes?.data?.dados) {
        setEmpresaInfo(empRes.data.dados);
      }
      if (subRes?.data?.sucesso && subRes.data.dados) {
        setSubscriptionStatus({
          status: subRes.data.dados.status,
          daysRemaining: subRes.data.dados.daysRemaining,
          trialEndsAt: subRes.data.dados.trialEndsAt,
        });
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { carregar(); }, [carregar]);

  const totalCompletos = relatorio.reduce((s, r) => s + r.completos, 0);
  const totalProblemas = relatorio.reduce((s, r) => s + r.problemas, 0);

  const mesAtual = new Date().toLocaleDateString('pt-BR', { month: 'long' });
  const anoAtual = new Date().getFullYear();

  return (
    <AppShell
      title={empresaInfo?.nome || 'Painel Administrativo'}
      subtitle={`Visão geral · ${mesAtual} ${anoAtual}`}
    >
      <div className="space-y-6">
        {/* Subscription Status Banner */}
        {subscriptionStatus && (
          <>
            {subscriptionStatus.status === 'trialing' && subscriptionStatus.daysRemaining !== null && subscriptionStatus.daysRemaining > 0 && (
              <div key="trial-banner" className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <Calendar size={22} className="text-amber-600" />
                  <div>
                    <p className="text-sm font-semibold text-slate-900">Trial ativo</p>
                    <p className="text-xs text-slate-500">
                      {subscriptionStatus.daysRemaining} dia{subscriptionStatus.daysRemaining !== 1 ? 's' : ''} restante{subscriptionStatus.daysRemaining !== 1 ? 's' : ''}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => navigate('/admin/assinatura')}
                  className="px-4 py-2 rounded-lg bg-primary text-primary-text text-xs font-semibold hover:bg-primary-hover transition-colors shrink-0"
                >
                  Assinar R$ 60/mês
                </button>
              </div>
            )}
            {subscriptionStatus.status === 'trialing' && subscriptionStatus.daysRemaining !== null && subscriptionStatus.daysRemaining <= 0 && (
              <div key="trial-expired" className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <AlertCircle size={22} className="text-red-600" />
                  <div>
                    <p className="text-sm font-semibold text-red-700">Trial expirado</p>
                    <p className="text-xs text-slate-500">Seus 15 dias grátis acabaram. Assine para continuar.</p>
                  </div>
                </div>
                <button
                  onClick={() => navigate('/admin/assinatura')}
                  className="px-4 py-2 rounded-lg bg-primary text-primary-text text-xs font-semibold hover:bg-primary-hover transition-colors shrink-0"
                >
                  Assinar R$ 60/mês
                </button>
              </div>
            )}
            {['canceled', 'incomplete', 'incomplete_expired', 'unpaid', 'past_due'].includes(subscriptionStatus.status) && (
              <div key="payment-issue" className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <AlertCircle size={22} className="text-red-600" />
                  <div>
                    <p className="text-sm font-semibold text-red-700">
                      {subscriptionStatus.status === 'canceled' ? 'Assinatura cancelada' : 'Pagamento pendente'}
                    </p>
                    <p className="text-xs text-slate-500">
                      {subscriptionStatus.status === 'canceled'
                        ? 'Sua assinatura foi cancelada. Renove para reativar.'
                        : 'Pagamento falhou. Regularize para manter acesso.'}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => navigate('/admin/assinatura')}
                  className="px-4 py-2 rounded-lg bg-primary text-primary-text text-xs font-semibold hover:bg-primary-hover transition-colors shrink-0"
                >
                  {subscriptionStatus.status === 'canceled' ? 'Reativar' : 'Regularizar pagamento'}
                </button>
              </div>
            )}
          </>
        )}

        {/* Summary Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: 'Colaboradores',  value: totalColaboradores, icone: <Users size={18} />,         sub: 'ativos' },
            { label: 'Dias Completos', value: totalCompletos,    icone: <TrendingUp size={18} />,    sub: 'este mês' },
            { label: 'Irregulares',    value: totalProblemas,    icone: <AlertTriangle size={18} />, sub: 'este mês' },
            { label: 'Período',        value: mesAtual,          icone: <Clock size={18} />,         sub: String(anoAtual) },
          ].map(c => (
            <Card key={c.label} className="p-5">
              <div className="flex items-center justify-between mb-3">
                <p className="text-xs font-medium text-slate-500">{c.label}</p>
                <span className="size-8 rounded-lg flex items-center justify-center" style={{ backgroundColor: primaria + '18', color: primaria }}>
                  {c.icone}
                </span>
              </div>
              <p className="text-2xl font-bold text-slate-900 capitalize truncate">{c.value}</p>
              <p className="text-xs text-slate-400 mt-1">{c.sub}</p>
            </Card>
          ))}
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <button
            onClick={() => navigate('/admin/usuarios')}
            className="p-5 rounded-xl flex items-center justify-between cursor-pointer bg-primary text-primary-text hover:bg-primary-hover transition-all active:scale-[0.99] text-left"
          >
            <div className="flex items-center gap-4">
              <div className="bg-white/15 p-3 rounded-lg"><UserCog size={22} /></div>
              <div>
                <p className="font-semibold text-sm">Gerir Equipe</p>
                <p className="text-xs opacity-80">Usuários, acessos e senhas</p>
              </div>
            </div>
            <ChevronRight size={20} className="opacity-80" />
          </button>
          <button
            onClick={() => navigate('/admin/empresa/config')}
            className="p-5 bg-white border border-slate-200 rounded-xl flex items-center justify-between cursor-pointer hover:bg-slate-50 transition-all active:scale-[0.99] text-left"
          >
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-lg" style={{ backgroundColor: primaria + '18' }}>
                <Palette size={22} style={{ color: primaria }} />
              </div>
              <div>
                <p className="font-semibold text-sm text-slate-900">Config. Empresa</p>
                <p className="text-xs text-slate-500">Logo, cores e horários</p>
              </div>
            </div>
            <ChevronRight size={20} className="text-slate-400" />
          </button>
        </div>

        {/* Gestão Pedagógica */}
        <div>
          <h3 className="text-sm font-semibold text-slate-700 mb-3">Gestão Pedagógica</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <button
              onClick={() => navigate('/admin/cursos')}
              className="p-5 bg-white border border-slate-200 rounded-xl flex items-center justify-between cursor-pointer hover:bg-slate-50 transition-all active:scale-[0.99] text-left"
            >
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-lg" style={{ backgroundColor: primaria + '18' }}>
                  <BookOpen size={22} style={{ color: primaria }} />
                </div>
                <div>
                  <p className="font-semibold text-sm text-slate-900">Cursos</p>
                  <p className="text-xs text-slate-500">Cadastro e aulas</p>
                </div>
              </div>
              <ChevronRight size={20} className="text-slate-400" />
            </button>
            <button
              onClick={() => navigate('/admin/turmas')}
              className="p-5 bg-white border border-slate-200 rounded-xl flex items-center justify-between cursor-pointer hover:bg-slate-50 transition-all active:scale-[0.99] text-left"
            >
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-lg" style={{ backgroundColor: primaria + '18' }}>
                  <GraduationCap size={22} style={{ color: primaria }} />
                </div>
                <div>
                  <p className="font-semibold text-sm text-slate-900">Turmas</p>
                  <p className="text-xs text-slate-500">Agrupamento de alunos</p>
                </div>
              </div>
              <ChevronRight size={20} className="text-slate-400" />
            </button>
            <button
              onClick={() => navigate('/admin/cargos')}
              className="p-5 bg-white border border-slate-200 rounded-xl flex items-center justify-between cursor-pointer hover:bg-slate-50 transition-all active:scale-[0.99] text-left"
            >
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-lg" style={{ backgroundColor: primaria + '18' }}>
                  <Briefcase size={22} style={{ color: primaria }} />
                </div>
                <div>
                  <p className="font-semibold text-sm text-slate-900">Cargos</p>
                  <p className="text-xs text-slate-500">Funções da equipe</p>
                </div>
              </div>
              <ChevronRight size={20} className="text-slate-400" />
            </button>
          </div>
        </div>

        {/* Team Table */}
        <Card className="overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200 flex justify-between items-center">
            <h2 className="text-sm font-semibold text-slate-900">Equipe — {mesAtual} {anoAtual}</h2>
          </div>

          {loading ? (
            <div className="flex justify-center py-16">
              <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-slate-200 text-xs font-semibold text-slate-500">
                    <th className="text-left p-4 pl-6">Colaborador</th>
                    <th className="text-center p-4">Dias Reg.</th>
                    <th className="text-center p-4">Completos</th>
                    <th className="text-center p-4">Parciais</th>
                    <th className="text-center p-4">Irregular</th>
                    <th className="p-4 pr-6" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {relatorio.map(r => (
                    <tr
                      key={r.id}
                      className="hover:bg-slate-50 transition-colors cursor-pointer group"
                      onClick={() => navigate(`/admin/relatorio?userId=${r.id}`)}
                    >
                      <td className="p-4 pl-6">
                        <div className="flex items-center gap-3">
                          <div className="size-8 rounded-full flex items-center justify-center text-xs font-bold"
                            style={{ backgroundColor: primaria + '18', color: primaria }}>
                            {r.nome.split(' ').map(n => n[0]).slice(0, 2).join('')}
                          </div>
                          <div>
                            <p className="text-sm font-medium text-slate-900">{r.nome}</p>
                            <p className="text-xs text-slate-500">{r.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="p-4 text-center text-sm font-medium text-slate-700">{r.totalDias}</td>
                      <td className="p-4 text-center">
                        <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-700">
                          <span className="size-1.5 rounded-full bg-emerald-500" />
                          {r.completos}
                        </span>
                      </td>
                      <td className="p-4 text-center">
                        <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-amber-700">
                          <span className="size-1.5 rounded-full bg-amber-500" />
                          {r.incompletos}
                        </span>
                      </td>
                      <td className="p-4 text-center">
                        <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-red-700">
                          <span className="size-1.5 rounded-full bg-red-500" />
                          {r.problemas}
                        </span>
                      </td>
                      <td className="p-4 pr-6 text-slate-400 group-hover:text-slate-600 transition-colors text-right">
                        <ChevronRight size={16} />
                      </td>
                    </tr>
                  ))}
                  {relatorio.length === 0 && (
                    <tr>
                      <td colSpan={6} className="text-center py-16 text-slate-500 font-medium">
                        Nenhum colaborador encontrado para este mês.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </Card>

        {subscriptionStatus && !['trialing', 'canceled', 'incomplete', 'incomplete_expired', 'unpaid', 'past_due'].includes(subscriptionStatus.status) && (
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <StatusPill tone="green" dot>Assinatura ativa</StatusPill>
          </div>
        )}
      </div>
    </AppShell>
  );
}
