import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { CreditCard, Calendar, AlertCircle, CheckCircle, Loader2, ExternalLink } from 'lucide-react';
import AppShell from '../components/AppShell';
import { PageHeader } from '../components/ui';
import { BackButton, Card, StatusPill, btnPrimary, btnOutline, btnDanger } from '../components/ui';
import api from '../services/api';

interface SubscriptionStatus {
  status: string;
  trialEndsAt: string | null;
  currentPeriodStart: string | null;
  currentPeriodEnd: string | null;
  cancelAtPeriodEnd: boolean | null;
  canceledAt: string | null;
  daysRemaining: number | null;
  periodEnd: string | null;
  stripeCustomerId: string | null;
  stripeSubscriptionId: string | null;
  billingMode?: 'stripe' | 'free_forever' | null;
}

type PlanId = 'monthly' | 'annual';

const PLANS: { id: PlanId; name: string; price: string; per: string; note: string }[] = [
  { id: 'monthly', name: 'Mensal', price: 'R$ 450', per: '/mês', note: 'Cobrança mensal automática' },
  { id: 'annual', name: 'Anual', price: 'R$ 5.100', per: '/ano', note: 'Equivale a R$ 425/mês' },
];

const STATUS_META: Record<string, { label: string; tone: 'amber' | 'green' | 'red' | 'neutral'; icon: React.ReactNode }> = {
  trialing: { label: 'Trial (1º mês grátis)', tone: 'amber', icon: <Calendar size={13} /> },
  active: { label: 'Ativa', tone: 'green', icon: <CheckCircle size={13} /> },
  past_due: { label: 'Pagamento pendente', tone: 'red', icon: <AlertCircle size={13} /> },
  canceled: { label: 'Cancelada', tone: 'neutral', icon: <AlertCircle size={13} /> },
  incomplete: { label: 'Incompleta', tone: 'amber', icon: <AlertCircle size={13} /> },
  incomplete_expired: { label: 'Expirada (incompleta)', tone: 'red', icon: <AlertCircle size={13} /> },
  unpaid: { label: 'Não paga', tone: 'red', icon: <AlertCircle size={13} /> },
  none: { label: 'Sem assinatura', tone: 'neutral', icon: <CreditCard size={13} /> },
};

const formatDate = (dateStr: string | null): string => {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
};

export default function SubscriptionPage() {
  const navigate = useNavigate();
  const [status, setStatus] = useState<SubscriptionStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [plan, setPlan] = useState<PlanId>('monthly');

  const loadStatus = useCallback(async () => {
    try {
      const { data } = await api.get('/stripe/status');
      if (data.sucesso && data.dados) {
        setStatus(data.dados);
      }
    } catch (err: unknown) {
      const requestError = err as { response?: { data?: { mensagem?: string } } };
      setError(requestError.response?.data?.mensagem || 'Não foi possível carregar o status da assinatura.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadStatus();
  }, [loadStatus]);

  const handleCheckout = async () => {
    setActionLoading('checkout');
    setError('');
    try {
      const { data } = await api.post('/stripe/checkout', { plan });
      if (data.sucesso && data.dados?.url) {
        window.location.href = data.dados.url;
      }
    } catch (err: unknown) {
      const error = err as { response?: { data?: { mensagem?: string } } };
      setError(error.response?.data?.mensagem || 'Erro ao iniciar checkout. Tente novamente.');
    } finally {
      setActionLoading(null);
    }
  };

  const handlePortal = async () => {
    setActionLoading('portal');
    setError('');
    try {
      const { data } = await api.get('/stripe/portal');
      if (data.sucesso && data.dados?.url) {
        window.location.href = data.dados.url;
      }
    } catch (err: unknown) {
      const error = err as { response?: { data?: { mensagem?: string } } };
      setError(error.response?.data?.mensagem || 'Erro ao abrir portal. Tente novamente.');
    } finally {
      setActionLoading(null);
    }
  };

  const handleCancel = async () => {
    if (!confirm('Tem certeza? A assinatura será cancelada ao final do período atual.')) return;

    setActionLoading('cancel');
    setError('');
    try {
      await api.patch('/stripe/cancel', { cancelAtPeriodEnd: true });
      setSuccess('Assinatura agendada para cancelamento no final do período.');
      loadStatus();
    } catch (err: unknown) {
      const error = err as { response?: { data?: { mensagem?: string } } };
      setError(error.response?.data?.mensagem || 'Erro ao cancelar.');
    } finally {
      setActionLoading(null);
    }
  };

  const handleReactivate = async () => {
    setActionLoading('reactivate');
    setError('');
    try {
      await api.patch('/stripe/cancel', { cancelAtPeriodEnd: false });
      setSuccess('Cancelamento removido. Assinatura continuará ativa.');
      loadStatus();
    } catch (err: unknown) {
      const error = err as { response?: { data?: { mensagem?: string } } };
      setError(error.response?.data?.mensagem || 'Erro ao reativar.');
    } finally {
      setActionLoading(null);
    }
  };

  if (loading) {
    return (
      <AppShell title="Assinatura" subtitle="Plano e faturamento">
      <PageHeader title="Assinatura" description="Plano e faturamento." />
      <div className="flex justify-center py-20">
          <div className="size-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
        </div>
      </AppShell>
    );
  }

  if (status?.billingMode === 'free_forever') {
    return (
      <AppShell title="Assinatura" subtitle="Plano e faturamento">
      <PageHeader title="Assinatura" description="Plano e faturamento." />
      <div className="max-w-3xl mx-auto space-y-6">
          <BackButton to="/admin" label="Voltar ao Dashboard" />
          <Card className="p-8 text-center">
            <div className="mx-auto mb-4 flex size-16 items-center justify-center rounded-2xl bg-emerald-50">
              <CheckCircle size={32} className="text-emerald-600" />
            </div>
            <h2 className="text-xl font-bold text-slate-900">Plano Gratuito Ativo</h2>
            <p className="mt-2 text-sm text-slate-500 max-w-sm mx-auto">
              Esta empresa possui acesso gratuito permanente ao sistema.
              Não é necessário nenhum plano de assinatura.
            </p>
            <div className="mt-6 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm font-semibold">
              <CheckCircle size={14} />
              Sem cobrança — acesso ilimitado
            </div>
            <p className="mt-4 text-xs text-slate-400">
              Somente o administrador do sistema pode alterar este benefício.
            </p>
          </Card>
        </div>
      </AppShell>
    );
  }

  const statusMeta = STATUS_META[status?.status || 'none'] || STATUS_META.none;
  const isTrialExpired = status?.status === 'trialing' && status?.trialEndsAt && new Date(status.trialEndsAt) <= new Date();
  const isActive = ['active', 'trialing'].includes(status?.status || '') && !isTrialExpired;
  const isCanceled = status?.status === 'canceled';
  const isPaymentIssue = ['past_due', 'incomplete', 'incomplete_expired', 'unpaid'].includes(status?.status || '');

  const planLabel = plan === 'annual' ? 'Assinar R$ 5.100/ano' : 'Assinar R$ 450/mês';

  const primaryAction = isTrialExpired || isPaymentIssue || !isActive
    ? { label: planLabel, onClick: handleCheckout, variant: 'primary' as const }
    : isCanceled
      ? { label: 'Reativar', onClick: handleReactivate, variant: 'primary' as const }
      : { label: 'Gerenciar no Portal', onClick: handlePortal, variant: 'outline' as const };

  return (
    <AppShell title="Assinatura" subtitle="Plano e faturamento">
      <PageHeader title="Assinatura" description="Plano e faturamento." />
      <div className="max-w-3xl mx-auto space-y-6">
        <BackButton to="/admin" label="Voltar ao Dashboard" />

        {/* Status Card */}
        <Card className="p-6">
          <div className="flex items-center justify-between mb-4 gap-3">
            <h2 className="text-sm font-semibold text-slate-900">Status da Assinatura</h2>
            <StatusPill tone={statusMeta.tone} dot>
              {statusMeta.icon} {statusMeta.label}
            </StatusPill>
          </div>

          {/* Trial Banner */}
          {status?.status === 'trialing' && status?.daysRemaining !== null && !isTrialExpired && (
            <div className="mb-4 p-4 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <Calendar size={20} className="text-amber-600" />
                <div>
                  <p className="text-sm font-semibold text-slate-900">Trial ativo</p>
                  <p className="text-xs text-slate-500">
                    {status.daysRemaining} dia{status.daysRemaining !== 1 ? 's' : ''} restante{status.daysRemaining !== 1 ? 's' : ''}
                  </p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-xs text-slate-500">Expira em</p>
                <p className="text-sm font-semibold text-primary">{formatDate(status.trialEndsAt)}</p>
              </div>
            </div>
          )}

          {/* Trial Expired / Payment Issue Banner */}
          {(isTrialExpired || isPaymentIssue) && (
            <div className="mb-4 p-4 rounded-xl bg-red-50 border border-red-200 flex items-center gap-3">
              <AlertCircle size={20} className="text-red-600" />
              <div>
                <p className="text-sm font-semibold text-red-700">
                  {isTrialExpired ? 'Trial expirado' : 'Pagamento pendente'}
                </p>
                <p className="text-xs text-slate-500">
                  {isTrialExpired
                    ? 'Seu 1º mês grátis acabou. Assine para continuar.'
                    : 'Pagamento falhou. Regularize para manter acesso.'}
                </p>
              </div>
            </div>
          )}

          {/* Cancelado */}
          {isCanceled && status?.currentPeriodEnd && (
            <div className="mb-4 p-4 rounded-xl bg-slate-50 border border-slate-200">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <AlertCircle size={20} className="text-slate-500" />
                  <div>
                    <p className="text-sm font-semibold text-slate-900">Assinatura cancelada</p>
                    <p className="text-xs text-slate-500">
                      Acesso mantido até {formatDate(status.currentPeriodEnd)}
                    </p>
                  </div>
                </div>
                <button
                  onClick={handleReactivate}
                  disabled={actionLoading === 'reactivate'}
                  className={btnPrimary}
                >
                  Reativar
                </button>
              </div>
            </div>
          )}

          {/* Details Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
            {status?.currentPeriodEnd && (
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-1">Próximo ciclo</p>
                <p className="text-sm font-semibold text-slate-900">{formatDate(status.currentPeriodEnd)}</p>
              </div>
            )}
            {status?.stripeSubscriptionId && (
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-1">Stripe Subscription</p>
                <p className="font-mono text-xs text-slate-500 truncate">{status.stripeSubscriptionId}</p>
              </div>
            )}
            {status?.stripeCustomerId && (
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-1">Stripe Customer</p>
                <p className="font-mono text-xs text-slate-500 truncate">{status.stripeCustomerId}</p>
              </div>
            )}
            {status?.cancelAtPeriodEnd && (
              <div className="p-3 rounded-xl bg-amber-50 border border-amber-200">
                <p className="text-[11px] font-semibold text-amber-700 uppercase tracking-wider mb-1">Cancelada no fim do período</p>
              </div>
            )}
          </div>

          {/* Plan Selector (only when subscription is needed) */}
          {(isTrialExpired || isPaymentIssue || !isActive) && (
            <div className="mb-4">
              <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-2">Escolha seu plano</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {PLANS.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setPlan(p.id)}
                    className={`p-4 rounded-xl border text-left transition-all cursor-pointer ${
                      plan === p.id
                        ? 'border-primary bg-primary/5 ring-2 ring-primary/25'
                        : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    <p className="text-sm font-semibold text-slate-900">{p.name}</p>
                    <p className="text-lg font-bold text-primary">
                      {p.price}
                      <span className="text-sm font-semibold text-slate-500">{p.per}</span>
                    </p>
                    <p className="text-xs text-slate-500">{p.note}</p>
                  </button>
                ))}
              </div>
              <p className="text-xs text-slate-500 mt-2">
                ✓ Primeiro mês grátis em qualquer plano — sem cobrança durante o trial.
              </p>
            </div>
          )}

          {/* Actions */}
          <div className="space-y-3">
            {primaryAction && (
              <button
                onClick={primaryAction.onClick}
                disabled={actionLoading !== null}
                className={primaryAction.variant === 'outline' ? `${btnOutline} w-full` : `${btnPrimary} w-full`}
              >
                {actionLoading && (
                  <Loader2 size={18} className="animate-spin" />
                )}
                {primaryAction.label}
              </button>
            )}

            {/* Secondary: Portal (if active) */}
            {isActive && status?.stripeSubscriptionId && (
              <button
                onClick={handlePortal}
                disabled={actionLoading !== null}
                className={`${btnOutline} w-full`}
              >
                <ExternalLink size={16} /> Gerenciar no Portal do Cliente
              </button>
            )}

            {/* Cancel (if active and not canceled) */}
            {isActive && !isCanceled && (
              <button
                onClick={handleCancel}
                disabled={actionLoading !== null}
                className={`${btnDanger} w-full`}
              >
                Cancelar assinatura (acesso até fim do período)
              </button>
            )}
          </div>
        </Card>

        {/* Messages */}
        {error && (
          <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-center gap-2">
            <AlertCircle size={16} /> {error}
          </div>
        )}
        {success && (
          <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200">
            <p className="text-emerald-700 text-sm flex items-center gap-2">
              <CheckCircle size={16} /> {success}
            </p>
          </div>
        )}

        {/* Info */}
        <Card className="p-5">
          <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">Informações</h3>
          <ul className="text-sm text-slate-600 space-y-2">
            <li className="flex items-start gap-2">✓ <strong>R$ 450/mês</strong> ou <strong>R$ 5.100/ano</strong> — cobrança automática no cartão</li>
            <li className="flex items-start gap-2">✓ <strong>1º mês grátis</strong> — trial de 30 dias, sem cobrança</li>
            <li className="flex items-start gap-2">✓ <strong>Cancelamento flexível</strong> — acesso mantido até fim do período pago</li>
            <li className="flex items-start gap-2">✓ <strong>Portal do Cliente</strong> — gerencie cartão, faturas e dados</li>
            <li className="flex items-start gap-2">✓ <strong>Sem multa</strong> — cancele quando quiser</li>
          </ul>
        </Card>

        <div className="flex justify-center">
          <button onClick={() => navigate('/admin')} className={btnOutline}>
            Voltar
          </button>
        </div>
      </div>
    </AppShell>
  );
}
