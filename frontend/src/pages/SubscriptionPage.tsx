import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { CreditCard, Calendar, AlertCircle, CheckCircle, Loader2, RotateCcw, ExternalLink } from 'lucide-react';
import BrandMark from '../components/BrandMark';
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
}

const STATUS_LABELS: Record<string, { label: string; color: string; icon: React.ReactNode }> = {
  trialing: { label: 'Trial (15 dias grátis)', color: 'text-amber-400', icon: <Calendar size={16} /> },
  active: { label: 'Ativa', color: 'text-green-400', icon: <CheckCircle size={16} /> },
  past_due: { label: 'Pagamento pendente', color: 'text-red-400', icon: <AlertCircle size={16} /> },
  canceled: { label: 'Cancelada', color: 'text-slate-500', icon: <AlertCircle size={16} /> },
  incomplete: { label: 'Incompleta', color: 'text-amber-400', icon: <AlertCircle size={16} /> },
  incomplete_expired: { label: 'Expirada (incompleta)', color: 'text-red-400', icon: <AlertCircle size={16} /> },
  unpaid: { label: 'Não paga', color: 'text-red-400', icon: <AlertCircle size={16} /> },
  none: { label: 'Sem assinatura', color: 'text-slate-500', icon: <CreditCard size={16} /> },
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
  const { usuario, loadSubscriptionStatus } = useAuth();
  const [status, setStatus] = useState<SubscriptionStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const loadStatus = useCallback(async () => {
    try {
      const { data } = await api.get('/stripe/status');
      if (data.sucesso && data.dados) {
        setStatus(data.dados);
        await loadSubscriptionStatus();
      }
    } catch {
      // Silencioso
    } finally {
      setLoading(false);
    }
  }, [loadSubscriptionStatus]);

  useEffect(() => {
    loadStatus();
  }, [loadStatus]);

  useEffect(() => {
    if (usuario?.subscriptionStatus && !loading) {
      setStatus({
        status: usuario.subscriptionStatus ?? null,
        trialEndsAt: usuario.trialEndsAt ?? null,
        daysRemaining: usuario.daysRemaining ?? null,
        currentPeriodEnd: usuario.currentPeriodEnd ?? null,
        stripeCustomerId: usuario.stripeCustomerId ?? null,
        stripeSubscriptionId: usuario.stripeSubscriptionId ?? null,
        currentPeriodStart: usuario.currentPeriodStart ?? null,
        cancelAtPeriodEnd: usuario.cancelAtPeriodEnd ?? null,
        canceledAt: usuario.canceledAt ?? null,
        periodEnd: usuario.periodEnd ?? null,
      });
    }
  }, [usuario, loading]);

  const handleCheckout = async () => {
    setActionLoading('checkout');
    setError('');
    try {
      const { data } = await api.post('/stripe/checkout');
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
      const { data } = await api.post('/stripe/portal');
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
      <div className="min-h-screen bg-[radial-gradient(circle_at_top,rgba(30,79,214,0.16),transparent_28%),linear-gradient(180deg,#06101d_0%,#0a1427_100%)] text-white flex items-center justify-center">
        <div className="w-10 h-10 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const statusInfo = STATUS_LABELS[status?.status || 'none'] || STATUS_LABELS.none;
  const isTrialExpired = status?.status === 'trialing' && status?.trialEndsAt && new Date(status.trialEndsAt) <= new Date();
  const isActive = ['active', 'trialing'].includes(status?.status || '') && !isTrialExpired;
  const isCanceled = status?.status === 'canceled';
  const isPaymentIssue = ['past_due', 'incomplete', 'incomplete_expired', 'unpaid'].includes(status?.status || '');

  const primaryAction = isTrialExpired || isPaymentIssue || !isActive
    ? { label: 'Assinar R$ 60/mês', onClick: handleCheckout, variant: 'primary' as const }
    : isCanceled
      ? { label: 'Reativar', onClick: handleReactivate, variant: 'secondary' as const }
      : { label: 'Gerenciar no Portal', onClick: handlePortal, variant: 'outline' as const };

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,rgba(30,79,214,0.16),transparent_28%),linear-gradient(180deg,#06101d_0%,#0a1427_100%)] text-white pb-12">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-[#101b33]/90 backdrop-blur border-b border-white/10 px-4 py-4">
        <div className="max-w-3xl mx-auto flex items-center justify-between">
          <button
            onClick={() => navigate('/dashboard')}
            className="text-primary hover:scale-110 transition-transform"
          >
            <RotateCcw size={22} />
          </button>
          <BrandMark variant="horizontal" tone="dark" className="h-5" />
          <button
            onClick={() => navigate('/dashboard')}
            className="size-5"
            aria-label="Voltar"
          >
            <span className="sr-only">Voltar</span>
          </button>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 pt-6 space-y-6">
        {/* Status Card */}
        <div className="bg-[#161616] rounded-2xl border p-6" style={{ borderColor: `var(--color-primary-border)` }}>
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-black text-sm uppercase tracking-widest" style={{ color: `var(--color-primary)` }}>
              Status da Assinatura
            </h2>
            <span
              className={`px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest flex items-center gap-1`}
              style={{
                color: statusInfo.color.replace('text-', ''),
                backgroundColor: statusInfo.color.replace('text-', '').replace('400', '100').replace('500', '100'),
              }}
            >
              {statusInfo.icon} {statusInfo.label}
            </span>
          </div>

          {/* Trial Banner */}
          {status?.status === 'trialing' && status?.daysRemaining !== null && !isTrialExpired && (
            <div className="mb-4 p-4 rounded-xl flex items-center justify-between" style={{ backgroundColor: 'rgba(251, 191, 36, 0.1)', borderColor: 'rgba(251, 191, 36, 0.3)' }}>
              <div className="flex items-center gap-3">
                <Calendar size={24} className="text-amber-400" />
                <div>
                  <p className="font-black text-sm">Trial ativo</p>
                  <p className="text-[10px] text-slate-500 uppercase tracking-wider">
                    {status.daysRemaining} dia{status.daysRemaining !== 1 ? 's' : ''} restante{status.daysRemaining !== 1 ? 's' : ''}
                  </p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-[10px] text-slate-500">Expira em</p>
                <p className="font-bold text-sm" style={{ color: 'var(--color-primary)' }}>
                  {formatDate(status.trialEndsAt)}
                </p>
              </div>
            </div>
          )}

          {/* Trial Expired / Payment Issue Banner */}
          {(isTrialExpired || isPaymentIssue) && (
            <div className="mb-4 p-4 rounded-xl flex items-center justify-between" style={{ backgroundColor: 'rgba(239, 68, 68, 0.1)', borderColor: 'rgba(239, 68, 68, 0.3)' }}>
              <div className="flex items-center gap-3">
                <AlertCircle size={24} className="text-red-400" />
                <div>
                  <p className="font-black text-sm text-red-400">
                    {isTrialExpired ? 'Trial expirado' : 'Pagamento pendente'}
                  </p>
                  <p className="text-[10px] text-slate-500">
                    {isTrialExpired
                      ? 'Seus 15 dias grátis acabaram. Assine para continuar.'
                      : 'Pagamento falhou. Regularize para manter acesso.'}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Cancelado */}
          {isCanceled && status?.currentPeriodEnd && (
            <div className="mb-4 p-4 rounded-xl" style={{ backgroundColor: 'rgba(100, 116, 139, 0.1)', borderColor: 'rgba(100, 116, 139, 0.3)' }}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <AlertCircle size={24} className="text-slate-500" />
                  <div>
                    <p className="font-black text-sm">Assinatura cancelada</p>
                    <p className="text-[10px] text-slate-500">
                      Acesso mantido até {formatDate(status.currentPeriodEnd)}
                    </p>
                  </div>
                </div>
                <button
                  onClick={handleReactivate}
                  disabled={actionLoading === 'reactivate'}
                  className="px-3 py-1.5 text-[9px] font-black uppercase tracking-widest rounded-lg transition-all"
                  style={{
                    backgroundColor: 'var(--color-primary)',
                    color: 'var(--color-primary-text)',
                    boxShadow: '0 4px 6px -1px color-mix(in srgb, var(--color-primary) 20%, transparent)',
                  }}
                >
                  Reativar
                </button>
              </div>
            </div>
          )}

          {/* Details Grid */}
          <div className="grid grid-cols-2 gap-4 mb-4">
            {status?.currentPeriodEnd && (
              <div className="p-3 rounded-xl" style={{ backgroundColor: 'rgba(255,255,255,0.02)', borderColor: 'rgba(255,255,255,0.05)' }}>
                <p className="text-[9px] font-black text-slate-500 uppercase tracking-wider mb-1">Próximo ciclo</p>
                <p className="font-bold text-sm">{formatDate(status.currentPeriodEnd)}</p>
              </div>
            )}
            {status?.stripeSubscriptionId && (
              <div className="p-3 rounded-xl" style={{ backgroundColor: 'rgba(255,255,255,0.02)', borderColor: 'rgba(255,255,255,0.05)' }}>
                <p className="text-[9px] font-black text-slate-500 uppercase tracking-wider mb-1">Stripe Subscription</p>
                <p className="font-mono text-[10px] text-slate-400 truncate">{status.stripeSubscriptionId}</p>
              </div>
            )}
            {status?.stripeCustomerId && (
              <div className="p-3 rounded-xl" style={{ backgroundColor: 'rgba(255,255,255,0.02)', borderColor: 'rgba(255,255,255,0.05)' }}>
                <p className="text-[9px] font-black text-slate-500 uppercase tracking-wider mb-1">Stripe Customer</p>
                <p className="font-mono text-[10px] text-slate-400 truncate">{status.stripeCustomerId}</p>
              </div>
            )}
            {status?.cancelAtPeriodEnd && (
              <div className="p-3 rounded-xl" style={{ backgroundColor: 'rgba(251, 191, 36, 0.1)', borderColor: 'rgba(251, 191, 36, 0.3)' }}>
                <p className="text-[9px] font-black text-amber-400 uppercase tracking-wider mb-1">Cancelada no fim do período</p>
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="space-y-3">
            {primaryAction && (
              <button
                onClick={primaryAction.onClick}
                disabled={actionLoading === primaryAction.onClick.name || actionLoading !== null}
                className="w-full py-3.5 rounded-xl font-black text-sm uppercase tracking-widest transition-all active:scale-[0.98] disabled:opacity-60 flex items-center justify-center gap-2"
                style={
                  primaryAction.variant === 'primary'
                    ? {
                        backgroundColor: 'var(--color-primary)',
                        color: 'var(--color-primary-text)',
                        boxShadow: '0 10px 15px -3px color-mix(in srgb, var(--color-primary) 20%, transparent)',
                      }
                    : primaryAction.variant === 'secondary'
                    ? {
                        backgroundColor: 'var(--color-primary)',
                        color: 'var(--color-primary-text)',
                      }
                    : {
                        backgroundColor: 'transparent',
                        border: '1px solid',
                        borderColor: 'var(--color-primary-border)',
                        color: 'var(--color-primary)',
                      }
                }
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
                className="w-full py-3 rounded-xl font-black text-sm uppercase tracking-widest border transition-all"
                style={{
                  borderColor: 'var(--color-primary-border)',
                  color: 'var(--color-primary)',
                }}
              >
                <ExternalLink size={16} /> Gerenciar no Portal do Cliente
              </button>
            )}

            {/* Cancel (if active and not canceled) */}
            {isActive && !isCanceled && (
              <button
                onClick={handleCancel}
                disabled={actionLoading !== null}
                className="w-full py-3 rounded-xl font-black text-sm uppercase tracking-widest border transition-all"
                style={{
                  borderColor: 'rgba(239, 68, 68, 0.5)',
                  color: 'rgb(239, 68, 68)',
                }}
              >
                Cancelar assinatura (acesso até fim do período)
              </button>
            )}
          </div>
        </div>

        {/* Messages */}
        {error && (
          <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm flex items-center gap-2">
            <AlertCircle size={16} /> {error}
          </div>
        )}
        {success && (
          <div className="p-3 rounded-xl" style={{ backgroundColor: 'rgba(34, 197, 94, 0.1)', borderColor: 'rgba(34, 197, 94, 0.3)' }}>
            <p className="text-green-400 text-sm flex items-center gap-2">
              <CheckCircle size={16} /> {success}
            </p>
          </div>
        )}

        {/* Info */}
        <div className="bg-[#161616] rounded-2xl border border-white/5 p-5">
          <h3 className="font-black text-[10px] text-slate-500 uppercase tracking-widest mb-3">Informações</h3>
          <ul className="text-[11px] text-slate-400 space-y-2">
            <li className="flex items-start gap-2">✓ <strong>R$ 60/mês</strong> — cobrança mensal automática no cartão</li>
            <li className="flex items-start gap-2">✓ <strong>15 dias grátis</strong> — trial começa na criação da empresa</li>
            <li className="flex items-start gap-2">✓ <strong>Cancelamento flexível</strong> — acesso mantido até fim do período pago</li>
            <li className="flex items-start gap-2">✓ <strong>Portal do Cliente</strong> — gerencie cartão, faturas e dados</li>
            <li className="flex items-start gap-2">✓ <strong>Sem multa</strong> — cancele quando quiser</li>
          </ul>
        </div>
      </main>
    </div>
  );
}