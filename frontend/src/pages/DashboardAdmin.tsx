import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/useAuth';
import api from '../services/api';
import { Users, Clock, AlertTriangle, TrendingUp, ChevronRight, ChevronLeft, UserCog, Palette, BookOpen, GraduationCap, Briefcase, Calendar, AlertCircle } from 'lucide-react';
import AppShell from '../components/AppShell';
import { PageHeader } from '../components/ui';
import { Card, StatusPill, MetricCard, SectionHeading, quickActionPrimaryCls, thCls } from '../components/ui';

interface ResumoItem {
  id: string;
  nome: string;
  email: string;
  tipo: string;
  totalDias: number;
  completos: number;
  parciais: number;
  irregulares: number;
}

interface EmpresaInfo {
  nome: string;
  slug: string;
  logoUrl: string | null;
  corPrimaria: string | null;
}

const MESES = [
  'janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho',
  'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro',
];

export default function DashboardAdmin() {
  const { empresaBranding, usuario: logado } = useAuth();
  const navigate = useNavigate();
  const [relatorio, setRelatorio] = useState<ResumoItem[]>([]);
  const [totalColaboradores, setTotalColaboradores] = useState(0);
  const [loading, setLoading] = useState(true);
  const [empresaInfo, setEmpresaInfo] = useState<EmpresaInfo | null>(null);
  const [subscriptionStatus, setSubscriptionStatus] = useState<{
    status: string;
    daysRemaining: number | null;
    trialEndsAt: string | null;
    billingMode?: string;
  } | null>(null);

  const hoje = new Date(new Date().toLocaleString('en-US', { timeZone: 'America/Sao_Paulo' }));
  const [mes, setMes] = useState(hoje.getMonth() + 1);
  const [ano, setAno] = useState(hoje.getFullYear());

  const primaria = empresaInfo?.corPrimaria || empresaBranding?.corPrimaria || '#1e4fd6';

  const carregar = useCallback(async (mesSelecionado: number, anoSelecionado: number) => {
    setLoading(true);
    try {
      const [relRes, empRes, subRes] = await Promise.all([
        api.get('/admin/relatorio/geral', { params: { mes: mesSelecionado, ano: anoSelecionado } }),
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
          billingMode: subRes.data.dados.billingMode,
        });
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { carregar(mes, ano); }, [carregar, mes, ano]);

  const totalCompletos = relatorio.reduce((s, r) => s + r.completos, 0);
  const totalIrregulares = relatorio.reduce((s, r) => s + r.irregulares, 0);

  const mesAtualNum = hoje.getMonth() + 1;
  const anoAtualNum = hoje.getFullYear();
  const mesNome = MESES[mes - 1];
  const bloqueiaMesSeguinte = ano > anoAtualNum || (ano === anoAtualNum && mes >= mesAtualNum);

  const irMesAnterior = () => {
    if (mes === 1) {
      setMes(12);
      setAno(a => a - 1);
      return;
    }
    setMes(m => m - 1);
  };

  const irMesSeguinte = () => {
    if (bloqueiaMesSeguinte) return;
    if (mes === 12) {
      setMes(1);
      setAno(a => a + 1);
      return;
    }
    setMes(m => m + 1);
  };

  return (
    <AppShell
      title={empresaInfo?.nome || 'Painel Administrativo'}
      subtitle={`Visão geral · ${mesNome} ${ano}`}
    >
      <PageHeader title="Painel Administrativo" description="Visão geral e acompanhamento da equipe." />
      <div className="mt-6 space-y-6">
        {logado?.alerta?.tipo === 'grace_period_admin' && (
          <div className="bg-red-50 border border-red-300 rounded-xl p-4 flex items-start gap-3" role="alert">
            <AlertCircle size={22} className="text-red-600 shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-red-800">Regularize sua assinatura</p>
              <p className="text-xs text-red-700 mt-1">
                Sua empresa foi migrada para o plano pago. Você tem{' '}
                <strong>{logado.alerta.diasRestantes} dia{logado.alerta.diasRestantes !== 1 ? 's' : ''}</strong>{' '}
                para regularizar antes que o acesso seja bloqueado.{' '}
                <button
                  type="button"
                  onClick={() => navigate('/admin/assinatura')}
                  className="underline font-semibold"
                >
                  Assinar agora
                </button>
              </p>
            </div>
          </div>
        )}

        {/* Subscription Status Banner — hidden for free_forever companies */}
        {subscriptionStatus && subscriptionStatus.billingMode !== 'free_forever' && (
          <>
            {subscriptionStatus.status === 'trialing' && subscriptionStatus.daysRemaining !== null && subscriptionStatus.daysRemaining > 0 && (
              <div key="trial-banner" className="bg-amber-600 rounded-xl p-4 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <Calendar size={22} className="text-white" />
                  <div>
                    <p className="text-sm font-semibold text-white">Trial ativo</p>
                    <p className="text-xs text-white/70">
                      {subscriptionStatus.daysRemaining} dia{subscriptionStatus.daysRemaining !== 1 ? 's' : ''} restante{subscriptionStatus.daysRemaining !== 1 ? 's' : ''}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => navigate('/admin/assinatura')}
                  className="px-4 py-2 rounded-lg bg-primary text-primary-text text-xs font-semibold hover:bg-primary-hover transition-colors shrink-0"
                >
                  Assinar R$ 450/mês
                </button>
              </div>
            )}
            {subscriptionStatus.status === 'trialing' && subscriptionStatus.daysRemaining !== null && subscriptionStatus.daysRemaining <= 0 && (
              <div key="trial-expired" className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <AlertCircle size={22} className="text-red-600" />
                  <div>
                    <p className="text-sm font-semibold text-red-700">Trial expirado</p>
                    <p className="text-xs text-slate-500">Seu 1º mês grátis acabou. Assine para continuar.</p>
                  </div>
                </div>
                <button
                  onClick={() => navigate('/admin/assinatura')}
                  className="px-4 py-2 rounded-lg bg-primary text-primary-text text-xs font-semibold hover:bg-primary-hover transition-colors shrink-0"
                >
                  Assinar R$ 450/mês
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
          <MetricCard
            label="Colaboradores"
            value={totalColaboradores}
            sub="ativos"
            icon={<Users size={18} />}
            tone="blue"
          />
          <MetricCard
            label="Dias Completos"
            value={totalCompletos}
            sub="no período"
            icon={<TrendingUp size={18} />}
            tone="emerald"
          />
          <MetricCard
            label="Irregulares"
            value={totalIrregulares}
            sub="no período"
            icon={<AlertTriangle size={18} />}
            tone="amber"
          />
          <MetricCard
            label="Período"
            value={mesNome}
            sub={String(ano)}
            icon={<Clock size={18} />}
            tone="slate"
          />
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <button
            onClick={() => navigate('/admin/usuarios')}
            className={quickActionPrimaryCls}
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
            className={quickActionPrimaryCls}
          >
            <div className="flex items-center gap-4">
              <div className="bg-white/15 p-3 rounded-lg"><Palette size={22} /></div>
              <div>
                <p className="font-semibold text-sm">Config. Empresa</p>
                <p className="text-xs opacity-80">Logo, cores e horários</p>
              </div>
            </div>
            <ChevronRight size={20} className="opacity-80" />
          </button>
        </div>

        {/* Gestão Pedagógica */}
        <div>
          <SectionHeading
            title="Gestão Pedagógica"
            description="Cursos, turmas e cargos"
            className="mb-3"
          />
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <button
              onClick={() => navigate('/admin/cursos')}
              className={quickActionPrimaryCls}
            >
              <div className="flex items-center gap-4">
                <div className="bg-white/15 p-3 rounded-lg"><BookOpen size={22} /></div>
                <div>
                  <p className="font-semibold text-sm">Cursos</p>
                  <p className="text-xs opacity-80">Cadastro e aulas</p>
                </div>
              </div>
              <ChevronRight size={20} className="opacity-80" />
            </button>
            <button
              onClick={() => navigate('/admin/turmas')}
              className={quickActionPrimaryCls}
            >
              <div className="flex items-center gap-4">
                <div className="bg-white/15 p-3 rounded-lg"><GraduationCap size={22} /></div>
                <div>
                  <p className="font-semibold text-sm">Turmas</p>
                  <p className="text-xs opacity-80">Agrupamento de alunos</p>
                </div>
              </div>
              <ChevronRight size={20} className="opacity-80" />
            </button>
            <button
              onClick={() => navigate('/admin/cargos')}
              className={quickActionPrimaryCls}
            >
              <div className="flex items-center gap-4">
                <div className="bg-white/15 p-3 rounded-lg"><Briefcase size={22} /></div>
                <div>
                  <p className="font-semibold text-sm">Cargos</p>
                  <p className="text-xs opacity-80">Funções da equipe</p>
                </div>
              </div>
              <ChevronRight size={20} className="opacity-80" />
            </button>
          </div>
        </div>

        {/* Team Table */}
        <Card className="overflow-hidden">
          <div
            className="px-6 py-4 flex items-center justify-between gap-3"
            style={{ backgroundColor: primaria }}
          >
            <p className="text-sm font-bold text-white capitalize">
              Equipe — {mesNome} {ano}
            </p>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={irMesAnterior}
                className="p-1.5 rounded-lg text-white/80 hover:text-white hover:bg-white/15 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50"
                aria-label="Mês anterior"
              >
                <ChevronLeft size={18} />
              </button>
              <button
                type="button"
                onClick={irMesSeguinte}
                disabled={bloqueiaMesSeguinte}
                className="p-1.5 rounded-lg text-white/80 hover:text-white hover:bg-white/15 transition-colors disabled:opacity-30 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50"
                aria-label="Mês seguinte"
              >
                <ChevronRight size={18} />
              </button>
            </div>
          </div>

          {loading ? (
            <div className="flex justify-center py-16">
              <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr style={{ backgroundColor: `${primaria}18` }}>
                    <th className={`${thCls} text-left pl-6`} style={{ color: primaria }}>Colaborador</th>
                    <th className={`${thCls} text-center`} style={{ color: primaria }}>Dias Reg.</th>
                    <th className={`${thCls} text-center`} style={{ color: primaria }}>Completos</th>
                    <th className={`${thCls} text-center`} style={{ color: primaria }}>Parciais</th>
                    <th className={`${thCls} text-center`} style={{ color: primaria }}>Irregular</th>
                    <th className={`${thCls} pr-6`} style={{ color: primaria }} />
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/60">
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
                          {r.parciais}
                        </span>
                      </td>
                      <td className="p-4 text-center">
                        <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-red-700">
                          <span className="size-1.5 rounded-full bg-red-500" />
                          {r.irregulares}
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
                        Nenhum registro encontrado para {mesNome} {ano}.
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
