import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/useAuth';
import api from '../services/api';
import { Users, Clock, AlertTriangle, TrendingUp, ChevronRight, ChevronLeft, UserCog, Palette, BookOpen, GraduationCap, Briefcase, Calendar, AlertCircle } from 'lucide-react';
import AppShell from '../components/AppShell';
import { Card, StatusPill, MetricCard, SectionHeading, quickActionPrimaryCls, thCls } from '../components/ui';
import type { SalarioMensalColaborador } from '../types/contrato';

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

const MESES = [
  'janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho',
  'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro',
];

function formatarHoras(minutos: number) {
  return `${Math.floor(minutos / 60)}h${String(minutos % 60).padStart(2, '0')}`;
}

function formatarMoeda(valor: number) {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(valor);
}

export default function DashboardAdmin() {
  const { empresaBranding, usuario: logado } = useAuth();
  const navigate = useNavigate();
  const [relatorio, setRelatorio] = useState<ResumoItem[]>([]);
  const [salarios, setSalarios] = useState<SalarioMensalColaborador[]>([]);
  const [totalColaboradores, setTotalColaboradores] = useState(0);
  const [loading, setLoading] = useState(true);
  const [empresaInfo, setEmpresaInfo] = useState<EmpresaInfo | null>(null);
  const [subscriptionStatus, setSubscriptionStatus] = useState<{
    status: string;
    daysRemaining: number | null;
    trialEndsAt: string | null;
  } | null>(null);

  const hoje = new Date(new Date().toLocaleString('en-US', { timeZone: 'America/Sao_Paulo' }));
  const [mes, setMes] = useState(hoje.getMonth() + 1);
  const [ano, setAno] = useState(hoje.getFullYear());

  const primaria = empresaInfo?.corPrimaria || empresaBranding?.corPrimaria || '#1e4fd6';

  const carregar = useCallback(async (mesSelecionado: number, anoSelecionado: number) => {
    setLoading(true);
    try {
      const [relRes, salarioRes, empRes, subRes] = await Promise.all([
        api.get('/admin/relatorio/geral', { params: { mes: mesSelecionado, ano: anoSelecionado } }),
        api.get('/admin/salario-mensal', { params: { mes: mesSelecionado, ano: anoSelecionado } }).catch(() => ({ data: { dados: [] } })),
        api.get('/admin/empresa').catch(() => null),
        api.get('/stripe/status').catch(() => null),
      ]);
      // Filtrar apenas colaboradores (excluir administradores do relatório)
      const apenasColaboradores = relRes.data.dados.filter((r: ResumoItem) => r.tipo === 'colaborador');
      setRelatorio(apenasColaboradores);
      setSalarios(salarioRes.data.dados ?? []);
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

  useEffect(() => { carregar(mes, ano); }, [carregar, mes, ano]);

  const totalCompletos = relatorio.reduce((s, r) => s + r.completos, 0);
  const totalProblemas = relatorio.reduce((s, r) => s + r.problemas, 0);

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
      <div className="space-y-6">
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
            value={totalProblemas}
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

        {/* Salary breakdown and daily classifications */}
        <section className="space-y-3">
          <SectionHeading title="Salários e jornada" description={`Referência de pagamento para ${mesNome} ${ano}`} />
          {!loading && salarios.length === 0 && <Card className="p-6 text-sm text-slate-500">Nenhum colaborador com salário configurado neste período.</Card>}
          <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
            {salarios.map((salario) => {
              const horasEfetivas = Math.max(0, salario.horasTotaisMin - salario.horasExcedenteMin);
              return <Card key={salario.usuarioId} className="overflow-hidden border-primary/15">
                <div className="border-b border-primary/15 bg-primary/[0.06] px-5 py-4">
                  <p className="font-semibold text-slate-900">{salario.nome}</p>
                  <p className="mt-0.5 text-xs text-slate-500">{salario.tipoContrato ?? 'Sem contrato'} · teto {salario.horasContratoMes > 0 ? `${salario.horasContratoMes}h` : 'sem limite'}</p>
                </div>
                <div className="space-y-4 p-5">
                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div><p className="text-xs text-slate-500">Pagamento normal</p><p className="font-semibold text-emerald-700">{formatarMoeda(salario.pagamentoNormal)}</p><p className="text-xs text-slate-500">{formatarHoras(salario.horasNormaisMin)}</p></div>
                    <div><p className="text-xs text-slate-500">Horas efetivas</p><p className="font-semibold text-slate-900">{formatarHoras(horasEfetivas)}</p><p className="text-xs text-slate-500">de {salario.horasContratoMes || '∞'}h</p></div>
                  </div>
                  <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900"><strong>Horas extras: {formatarHoras(salario.horasExtrasMin)} · {formatarMoeda(salario.pagamentoExtras)}</strong><br /><span className="font-medium">Referência apenas — a empresa não paga horas extras.</span></div>
                  <div className="grid grid-cols-2 gap-3 text-sm"><div><p className="text-xs text-slate-500">Excedente não pago</p><p className="font-semibold text-red-700">{formatarHoras(salario.horasExcedenteMin)} · {formatarMoeda(salario.valorExcedente)}</p></div><div><p className="text-xs text-slate-500">Pagamento estimado</p><p className="font-semibold text-primary">{formatarMoeda(salario.pagamentoTotal)}</p></div></div>
                  <div className="border-t border-slate-100 pt-3"><p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500">Classificação dos dias</p><div className="grid grid-cols-5 gap-1 text-center text-[10px]"><span title="Completo" className="rounded bg-emerald-50 p-2 text-emerald-700">✅<br />{salario.diasCompletos}</span><span title="Parcial" className="rounded bg-amber-50 p-2 text-amber-700">🟡<br />{salario.diasParciais}</span><span title="Irregular" className="rounded bg-red-50 p-2 text-red-700">🔴<br />{salario.diasIrregulares}</span><span title="Falta" className="rounded bg-slate-100 p-2 text-slate-700">⚫<br />{salario.diasFalta}</span><span title="Não laboral" className="rounded bg-slate-50 p-2 text-slate-600">—<br />{salario.diasNaoLaborais}</span></div></div>
                </div>
              </Card>;
            })}
          </div>
        </section>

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
