import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import api from '../services/api';
import { LogOut, Users, Clock, AlertTriangle, TrendingUp, ChevronRight, Settings, UserCog, Palette, BookOpen, GraduationCap, Briefcase, Calendar, AlertCircle, CalendarDays } from 'lucide-react';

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
  const { logout, empresaBranding } = useAuth();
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

  const primaria = empresaInfo?.corPrimaria || empresaBranding?.corPrimaria || '#a6d63d';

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
    <div className="min-h-screen bg-[#0a0a0a] text-white">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-[#161616]/95 backdrop-blur border-b border-white/5 px-4 py-3">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            {empresaInfo?.logoUrl ? (
              <img
                src={empresaInfo.logoUrl}
                alt={empresaInfo.nome}
                className="h-8 rounded-lg object-contain"
                onError={(e) => { e.currentTarget.style.display = 'none'; }}
              />
            ) : (
              <div className="flex items-center gap-2">
                <div className="p-1.5 rounded-lg text-black font-black text-sm" style={{ backgroundColor: primaria }}>
                  {empresaInfo?.nome?.charAt(0) || 'A'}
                </div>
              </div>
            )}
            <div>
              <h1 className="font-black text-lg tracking-tight">
                {empresaInfo?.nome || 'AdminPortal'}
              </h1>
              <span className="px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-widest border"
                style={{ backgroundColor: primaria + '20', color: primaria, borderColor: primaria + '40' }}>
                Administrador
              </span>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate('/admin/empresa/config')}
              className="size-9 flex items-center justify-center rounded-full hover:bg-white/5 transition-colors"
              style={{ color: primaria }}
            >
              <Palette size={18} />
            </button>
            <button onClick={() => navigate('/admin/usuarios')} className="size-9 flex items-center justify-center rounded-full hover:bg-white/5 text-slate-400 hover:text-white transition-colors">
              <UserCog size={18} />
            </button>
            <button onClick={() => navigate('/trocar-senha')} className="size-9 flex items-center justify-center rounded-full hover:bg-white/5 text-slate-400 hover:text-white transition-colors">
              <Settings size={18} />
            </button>
            <button onClick={logout} className="size-9 flex items-center justify-center rounded-full hover:bg-white/5 text-slate-400 hover:text-red-400 transition-colors">
              <LogOut size={18} />
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 pt-8 pb-12 space-y-8">
        {/* Summary Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: 'Colaboradores',  value: totalColaboradores, icone: <Users size={18} />,         sub: 'ativos' },
            { label: 'Dias Completos', value: totalCompletos,    icone: <TrendingUp size={18} />,    sub: 'este mês' },
            { label: 'Irregulares',    value: totalProblemas,    icone: <AlertTriangle size={18} />, sub: 'este mês' },
            { label: 'Período',        value: mesAtual,           icone: <Clock size={18} />,         sub: String(anoAtual) },
          ].map(c => (
            <div key={c.label} className="bg-[#161616] p-5 rounded-2xl border border-white/5 transition-colors"
              style={{ '--hover-border': primaria + '40' } as React.CSSProperties}
              onMouseEnter={(e) => { e.currentTarget.style.borderColor = primaria + '40'; }}
              onMouseLeave={(e) => { e.currentTarget.style.borderColor = 'rgba(255,255,255,0.05)'; }}
            >
              <div className="flex items-center justify-between mb-3">
                <p className="text-[9px] font-black text-slate-600 uppercase tracking-widest">{c.label}</p>
                <span style={{ color: primaria }}>{c.icone}</span>
              </div>
              <p className="text-3xl font-black italic truncate">{c.value}</p>
              <p className="text-[9px] text-slate-700 mt-1 uppercase tracking-wider">{c.sub}</p>
            </div>
          ))}
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div
            onClick={() => navigate('/admin/usuarios')}
            className="p-5 rounded-2xl flex items-center justify-between cursor-pointer hover:brightness-110 transition-all active:scale-[0.98]"
            style={{ backgroundColor: primaria, boxShadow: `0 10px 15px -3px ${primaria}20` }}
          >
            <div className="flex items-center gap-4">
              <div className="bg-black/10 p-3 rounded-xl"><UserCog size={22} /></div>
              <div>
                <p className="font-black uppercase tracking-tight text-sm text-black">Gerir Equipe</p>
                <p className="text-[10px] font-bold opacity-70 text-black">Usuários, acessos e senhas</p>
              </div>
            </div>
            <ChevronRight size={20} className="text-black" />
          </div>
          <div
            onClick={() => navigate('/admin/empresa/config')}
            className="p-5 bg-[#161616] rounded-2xl border border-white/5 flex items-center justify-between cursor-pointer hover:bg-white/5 transition-all active:scale-[0.98]"
          >
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-xl" style={{ backgroundColor: primaria + '20' }}>
                <Palette size={22} style={{ color: primaria }} />
              </div>
              <div>
                <p className="font-black uppercase tracking-tight text-sm text-white">Config. Empresa</p>
                <p className="text-[10px] font-bold text-slate-500">Logo, cores e horários</p>
              </div>
            </div>
            <ChevronRight size={20} className="text-slate-500" />
          </div>
        </div>

        {/* Subscription Status Banner */}
        {subscriptionStatus && (
          <>
            {subscriptionStatus.status === 'trialing' && subscriptionStatus.daysRemaining !== null && subscriptionStatus.daysRemaining > 0 && (
              <div key="trial-banner" className="mb-8 p-5 rounded-2xl flex items-center justify-between" style={{
                backgroundColor: 'rgba(251, 191, 36, 0.1)',
                borderColor: 'rgba(251, 191, 36, 0.3)',
                borderWidth: 1,
                borderStyle: 'solid'
              }}>
                <div className="flex items-center gap-3">
                  <Calendar size={24} className="text-amber-400" />
                  <div>
                    <p className="font-black text-sm">Trial ativo</p>
                    <p className="text-[10px] text-slate-500 uppercase tracking-wider">
                      {subscriptionStatus.daysRemaining} dia{subscriptionStatus.daysRemaining !== 1 ? 's' : ''} restante{subscriptionStatus.daysRemaining !== 1 ? 's' : ''}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => navigate('/admin/assinatura')}
                  className="px-4 py-2 text-black rounded-xl text-[10px] font-black uppercase tracking-widest hover:brightness-110 transition-all active:scale-[0.98]"
                  style={{
                    backgroundColor: 'var(--color-primary)',
                    boxShadow: '0 4px 6px -1px color-mix(in srgb, var(--color-primary) 20%, transparent)'
                  }}
                >
                  Assinar R$ 60/mês
                </button>
              </div>
            )}
            {subscriptionStatus.status === 'trialing' && subscriptionStatus.daysRemaining !== null && subscriptionStatus.daysRemaining <= 0 && (
              <div key="trial-expired" className="mb-8 p-5 rounded-2xl flex items-center justify-between" style={{
                backgroundColor: 'rgba(239, 68, 68, 0.1)',
                borderColor: 'rgba(239, 68, 68, 0.3)',
                borderWidth: 1,
                borderStyle: 'solid'
              }}>
                <div className="flex items-center gap-3">
                  <AlertCircle size={24} className="text-red-400" />
                  <div>
                    <p className="font-black text-sm text-red-400">Trial expirado</p>
                    <p className="text-[10px] text-slate-500">Seus 15 dias grátis acabaram. Assine para continuar.</p>
                  </div>
                </div>
                <button
                  onClick={() => navigate('/admin/assinatura')}
                  className="px-4 py-2 text-black rounded-xl text-[10px] font-black uppercase tracking-widest hover:brightness-110 transition-all active:scale-[0.98]"
                  style={{
                    backgroundColor: 'var(--color-primary)',
                    boxShadow: '0 4px 6px -1px color-mix(in srgb, var(--color-primary) 20%, transparent)'
                  }}
                >
                  Assinar R$ 60/mês
                </button>
              </div>
            )}
            {['canceled', 'incomplete', 'incomplete_expired', 'unpaid', 'past_due'].includes(subscriptionStatus.status) && (
              <div key="payment-issue" className="mb-8 p-5 rounded-2xl flex items-center justify-between" style={{
                backgroundColor: 'rgba(239, 68, 68, 0.1)',
                borderColor: 'rgba(239, 68, 68, 0.3)',
                borderWidth: 1,
                borderStyle: 'solid'
              }}>
                <div className="flex items-center gap-3">
                  <AlertCircle size={24} className="text-red-400" />
                  <div>
                    <p className="font-black text-sm text-red-400">
                      {subscriptionStatus.status === 'canceled' ? 'Assinatura cancelada' : 'Pagamento pendente'}
                    </p>
                    <p className="text-[10px] text-slate-500">
                      {subscriptionStatus.status === 'canceled'
                        ? 'Sua assinatura foi cancelada. Renove para reativar.'
                        : 'Pagamento falhou. Regularize para manter acesso.'}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => navigate('/admin/assinatura')}
                  className="px-4 py-2 text-black rounded-xl text-[10px] font-black uppercase tracking-widest hover:brightness-110 transition-all active:scale-[0.98]"
                  style={{
                    backgroundColor: 'var(--color-primary)',
                    boxShadow: '0 4px 6px -1px color-mix(in srgb, var(--color-primary) 20%, transparent)'
                  }}
                >
                  {subscriptionStatus.status === 'canceled' ? 'Reativar' : 'Regularizar pagamento'}
                </button>
              </div>
            )}
          </>
        )}        {/* Gestão Pedagógica */}
        <div>
          <h3 className="text-[9px] font-black text-slate-600 uppercase tracking-widest mb-4 px-1">
            Gestão Pedagógica
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div
              onClick={() => navigate('/admin/cursos')}
              className="p-5 bg-[#161616] rounded-2xl border border-white/5 flex items-center justify-between cursor-pointer hover:bg-white/5 transition-all active:scale-[0.98]"
            >
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-xl" style={{ backgroundColor: primaria + '20' }}>
                  <BookOpen size={22} style={{ color: primaria }} />
                </div>
                <div>
                  <p className="font-black uppercase tracking-tight text-sm text-white">Cursos</p>
                  <p className="text-[10px] font-bold text-slate-500">Cadastro e aulas</p>
                </div>
              </div>
              <ChevronRight size={20} className="text-slate-500" />
            </div>
            <div
              onClick={() => navigate('/admin/turmas')}
              className="p-5 bg-[#161616] rounded-2xl border border-white/5 flex items-center justify-between cursor-pointer hover:bg-white/5 transition-all active:scale-[0.98]"
            >
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-xl" style={{ backgroundColor: primaria + '20' }}>
                  <GraduationCap size={22} style={{ color: primaria }} />
                </div>
                <div>
                  <p className="font-black uppercase tracking-tight text-sm text-white">Turmas</p>
                  <p className="text-[10px] font-bold text-slate-500">Agrupamento de alunos</p>
                </div>
              </div>
              <ChevronRight size={20} className="text-slate-500" />
            </div>
            <div
              onClick={() => navigate('/admin/cargos')}
              className="p-5 bg-[#161616] rounded-2xl border border-white/5 flex items-center justify-between cursor-pointer hover:bg-white/5 transition-all active:scale-[0.98]"
            >
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-xl" style={{ backgroundColor: primaria + '20' }}>
                  <Briefcase size={22} style={{ color: primaria }} />
                </div>
                <div>
                  <p className="font-black uppercase tracking-tight text-sm text-white">Cargos</p>
                  <p className="text-[10px] font-bold text-slate-500">Funções da equipe</p>
                </div>
              </div>
              <ChevronRight size={20} className="text-slate-500" />
            </div>
          </div>
        </div>

        {/* Team Table */}
        <div className="bg-[#161616] rounded-2xl border border-white/5 overflow-hidden">
          <div className="px-6 py-5 border-b border-white/5 flex justify-between items-center">
            <h2 className="font-black text-sm uppercase tracking-widest text-slate-400">Equipe — {mesAtual} {anoAtual}</h2>
          </div>

          {loading ? (
            <div className="flex justify-center py-16">
              <div className="w-8 h-8 border-2 rounded-full animate-spin"
                style={{ borderColor: primaria, borderTopColor: 'transparent' }} />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-white/5 text-[9px] font-black uppercase tracking-widest text-slate-600">
                    <th className="text-left p-4 pl-6">Colaborador</th>
                    <th className="text-center p-4">Dias Reg.</th>
                    <th className="text-center p-4">✅ Completos</th>
                    <th className="text-center p-4">⚠ Parciais</th>
                    <th className="text-center p-4">❌ Irregular</th>
                    <th className="p-4 pr-6" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {relatorio.map(r => (
                    <tr
                      key={r.id}
                      className="hover:bg-white/5 transition-colors cursor-pointer group"
                      onClick={() => navigate(`/admin/relatorio?userId=${r.id}`)}
                    >
                      <td className="p-4 pl-6">
                        <div className="flex items-center gap-3">
                          <div className="size-8 rounded-full flex items-center justify-center text-xs font-black"
                            style={{ backgroundColor: primaria + '20', color: primaria }}>
                            {r.nome.split(' ').map(n => n[0]).slice(0, 2).join('')}
                          </div>
                          <div>
                            <p className="text-sm font-bold">{r.nome}</p>
                            <p className="text-[10px] text-slate-500">{r.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="p-4 text-center text-sm font-bold">{r.totalDias}</td>
                      <td className="p-4 text-center"><span className="text-sm font-black" style={{ color: primaria }}>{r.completos}</span></td>
                      <td className="p-4 text-center"><span className="text-sm font-black text-amber-400">{r.incompletos}</span></td>
                      <td className="p-4 text-center"><span className="text-sm font-black text-red-400">{r.problemas}</span></td>
                      <td className="p-4 pr-6 text-slate-600 group-hover:text-white transition-colors text-right">
                        <ChevronRight size={16} />
                      </td>
                    </tr>
                  ))}
                  {relatorio.length === 0 && (
                    <tr>
                      <td colSpan={6} className="text-center py-16 text-slate-600 font-black">
                        Nenhum colaborador encontrado para este mês.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>

      {/* Bottom Navigation — Admin version: Espelho, Equipe, Conta */}
      <nav className="fixed bottom-0 left-0 right-0 bg-[#161616]/95 backdrop-blur border-t border-white/5 pb-6 pt-3 z-40">
        <div className="max-w-7xl mx-auto flex items-center justify-around px-8">
          <button onClick={() => navigate('/espelho')} className="flex flex-col items-center gap-1"
            style={{ color: 'var(--color-primary)' }}>
            <CalendarDays size={20} />
            <span className="text-[9px] font-black uppercase tracking-widest">Espelho</span>
          </button>
          <button onClick={() => navigate('/admin/usuarios')} className="flex flex-col items-center gap-1 text-slate-500 hover:text-primary transition-colors">
            <UserCog size={20} />
            <span className="text-[9px] font-black uppercase tracking-widest">Equipe</span>
          </button>
          <button onClick={() => navigate('/trocar-senha')} className="flex flex-col items-center gap-1 text-slate-500 hover:text-primary transition-colors">
            <Settings size={20} />
            <span className="text-[9px] font-black uppercase tracking-widest">Conta</span>
          </button>
        </div>
      </nav>
    </div>
  );
}