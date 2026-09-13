import { useState, useEffect, useCallback, useMemo } from 'react';
import {
  Building2,
  CreditCard,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  Download,
  Filter,
  X,
  Clock,
  DollarSign,
  TrendingDown,
  Eye,
} from 'lucide-react';
import AppShell from '../components/AppShell';
import { BackButton, Card, Modal, StatusPill, Spinner, MetricCard, inputCls, inputCompactCls, btnOutline, theadCls, thCls } from '../components/ui';
import api from '../services/api';

interface EmpresaFinanceira {
  id: string;
  nome: string;
  slug: string;
  adminEmail: string;
  adminNome: string | null;
  status: string;
  trialEndsAt: string | null;
  currentPeriodEnd: string | null;
  nextBillingDate: string | null;
  lastPaymentDate: string | null;
  amountPaid: number;
  stripeCustomerId: string;
  stripeSubscriptionId: string | null;
}

interface FinancialMetrics {
  mrr: number;
  churnRate: number;
  activeTrials: number;
  expiredTrials?: number;
  expiredTrialsNoPayment?: number;
  totalEmpresas: number;
  activeSubscriptions: number;
}

interface StripeEventTimeline {
  id: string;
  type: string;
  processedAt: string;
  payload: Record<string, unknown>;
}

const STATUS_INFO: Record<string, { label: string; tone: 'amber' | 'green' | 'red' | 'neutral' }> = {
  trialing: { label: 'Trial', tone: 'amber' },
  active: { label: 'Ativa', tone: 'green' },
  past_due: { label: 'Pendente', tone: 'red' },
  canceled: { label: 'Cancelada', tone: 'neutral' },
  incomplete: { label: 'Incompleta', tone: 'amber' },
  incomplete_expired: { label: 'Expirada', tone: 'red' },
  unpaid: { label: 'Não paga', tone: 'red' },
};

const formatDate = (dateStr: string | null): string => {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
};

const formatCurrency = (cents: number): string => {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    minimumFractionDigits: 2,
  }).format(cents / 100);
};

const formatDateTime = (dateStr: string): string => {
  return new Date(dateStr).toLocaleString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

export default function FinancialDashboardPage() {
  const [empresas, setEmpresas] = useState<EmpresaFinanceira[]>([]);
  const [metrics, setMetrics] = useState<FinancialMetrics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [filters, setFilters] = useState({
    status: '',
    dateFrom: '',
    dateTo: '',
    search: '',
  });
  const [sortConfig, setSortConfig] = useState<{ key: string; direction: 'asc' | 'desc' } | null>(null);
  const [selectedEmpresa, setSelectedEmpresa] = useState<EmpresaFinanceira | null>(null);
  const [timeline, setTimeline] = useState<StripeEventTimeline[]>([]);
  const [timelineLoading, setTimelineLoading] = useState(false);

  const loadEmpresas = useCallback(async () => {
    try {
      setError('');
      const params = new URLSearchParams({
        page: page.toString(),
        limit: pageSize.toString(),
        ...(filters.status && { status: filters.status }),
        ...(filters.dateFrom && { date_from: filters.dateFrom }),
        ...(filters.dateTo && { date_to: filters.dateTo }),
        ...(filters.search && { search: filters.search }),
        ...(sortConfig && { sort_by: sortConfig.key, sort_dir: sortConfig.direction }),
      });

      const { data } = await api.get(`/super/empresas/financiero?${params}`);
      if (data.sucesso && data.dados) {
        const pagination = data.paginacao || data.dados;
        const rawItems = Array.isArray(data.dados) ? data.dados : data.dados.items || [];
        setEmpresas(rawItems.map((item: Record<string, unknown>) => ({
          id: String(item.id ?? ''),
          nome: String(item.empresaNome ?? item.nome ?? item.empresa_nome ?? 'Sem nome'),
          slug: String(item.empresaSlug ?? item.slug ?? ''),
          adminEmail: String(item.adminEmail ?? item.admin_email ?? ''),
          adminNome: item.adminNome ? String(item.adminNome) : null,
          status: String(item.status ?? 'unknown'),
          trialEndsAt: item.trialEndsAt ? String(item.trialEndsAt) : null,
          currentPeriodEnd: item.currentPeriodEnd ? String(item.currentPeriodEnd) : null,
          nextBillingDate: item.nextChargeDate ? String(item.nextChargeDate) : null,
          lastPaymentDate: item.lastPaymentDate ? String(item.lastPaymentDate) : null,
          amountPaid: Number(item.amountPaid ?? 0),
          stripeCustomerId: String(item.stripeCustomerId ?? ''),
          stripeSubscriptionId: item.stripeSubscriptionId ? String(item.stripeSubscriptionId) : null,
        })));
        setTotalItems(pagination.total || 0);
        setTotalPages(pagination.totalPages || 1);
      }
    } catch (err: unknown) {
      const error = err as { response?: { data?: { mensagem?: string } } };
      setError(error.response?.data?.mensagem || 'Erro ao carregar empresas.');
    } finally {
      setLoading(false);
    }
  }, [page, pageSize, filters, sortConfig]);

  const loadTimeline = useCallback(async (empresaId: string) => {
    setTimelineLoading(true);
    try {
      const { data } = await api.get(`/super/empresas/financiero/${empresaId}/timeline`);
      if (data.sucesso && data.dados) {
        setTimeline(data.dados);
      }
    } catch {
      setTimeline([]);
    } finally {
      setTimelineLoading(false);
    }
  }, []);

  const loadMetrics = useCallback(async () => {
    try {
      const { data } = await api.get('/super/empresas/financiero/metrics');
      if (data.sucesso && data.dados) {
        setMetrics(data.dados);
      }
    } catch {
      // Silencioso
    }
  }, []);

  useEffect(() => {
    loadEmpresas();
    loadMetrics();
  }, [loadEmpresas, loadMetrics]);

  const handleSort = (key: string) => {
    if (sortConfig?.key === key) {
      setSortConfig({ key, direction: sortConfig.direction === 'asc' ? 'desc' : 'asc' });
    } else {
      setSortConfig({ key, direction: 'asc' });
    }
  };

  const handleFilterChange = (key: string, value: string) => {
    setFilters(prev => ({ ...prev, [key]: value }));
    setPage(1);
  };

  const handleExport = async () => {
    try {
      const params = new URLSearchParams({
        ...filters,
        format: 'csv',
      });
      const response = await fetch(
        `${import.meta.env.VITE_API_URL}/api/super/empresas/financiero/export?${params}`,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('accessToken')}`,
          },
        }
      );
      if (!response.ok) throw new Error('Erro ao exportar');
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `financeiro-empresas-${new Date().toISOString().split('T')[0]}.csv`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch {
      setError('Erro ao exportar CSV.');
    }
  };

  const handleRowClick = (empresa: EmpresaFinanceira) => {
    setSelectedEmpresa(empresa);
    loadTimeline(empresa.id);
  };

  const closeTimeline = () => {
    setSelectedEmpresa(null);
    setTimeline([]);
  };

  const sortedEmpresas = useMemo(() => {
    if (!sortConfig) return empresas;
    return [...empresas].sort((a, b) => {
      const aVal = a[sortConfig.key as keyof EmpresaFinanceira];
      const bVal = b[sortConfig.key as keyof EmpresaFinanceira];
      if (aVal === null && bVal === null) return 0;
      if (aVal === null) return 1;
      if (bVal === null) return -1;
      const cmp = aVal > bVal ? 1 : -1;
      return sortConfig.direction === 'asc' ? cmp : -cmp;
    });
  }, [empresas, sortConfig]);

  const activeFilters = Object.values(filters).filter(v => v).length;

  return (
    <AppShell title="Painel Financeiro" subtitle="Super Admin · Controle de assinaturas">
      <div className="space-y-6">
        <BackButton to="/super" label="Voltar às Empresas" />

        {error && (
          <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-center gap-2">
            <AlertCircle size={16} /> {error}
          </div>
        )}

        {/* Metrics Cards */}
        {metrics && (
          <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
            <MetricCard
              label="MRR Mensal"
              value={formatCurrency(metrics.mrr)}
              icon={<DollarSign size={18} />}
              tone="emerald"
            />
            <MetricCard
              label="Churn Rate"
              value={`${metrics.churnRate.toFixed(1)}%`}
              icon={<TrendingDown size={18} />}
              tone="red"
            />
            <MetricCard
              label="Trials Ativos"
              value={metrics.activeTrials.toString()}
              icon={<Clock size={18} />}
              tone="amber"
            />
            <MetricCard
              label="Trials Expirados"
              value={(metrics.expiredTrials ?? metrics.expiredTrialsNoPayment ?? 0).toString()}
              icon={<Clock size={18} />}
              tone="red"
            />
            <MetricCard
              label="Total Empresas"
              value={metrics.totalEmpresas.toString()}
              icon={<Building2 size={18} />}
              tone="blue"
            />
            <MetricCard
              label="Assinaturas Ativas"
              value={metrics.activeSubscriptions.toString()}
              icon={<CreditCard size={18} />}
              tone="violet"
            />
          </div>
        )}

        {/* Filters */}
        <Card className="p-5">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-xs font-semibold text-slate-500">Filtros:</span>
              <div className="relative">
                <Filter size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  placeholder="Buscar empresa, slug, admin..."
                  value={filters.search}
                  onChange={e => handleFilterChange('search', e.target.value)}
                  className={`${inputCls} pl-8 w-64!`}
                />
              </div>
              <select
                value={filters.status}
                onChange={e => handleFilterChange('status', e.target.value)}
                className={inputCompactCls}
              >
                <option value="">Todos os status</option>
                <option value="trialing">Trial</option>
                <option value="active">Ativa</option>
                <option value="past_due">Pendente</option>
                <option value="canceled">Cancelada</option>
                <option value="incomplete">Incompleta</option>
                <option value="incomplete_expired">Expirada</option>
                <option value="unpaid">Não paga</option>
              </select>
              <div className="flex items-center gap-1">
                <span className="text-xs font-semibold text-slate-500">De:</span>
                <input
                  type="date"
                  value={filters.dateFrom}
                  onChange={e => handleFilterChange('dateFrom', e.target.value)}
                  className={inputCompactCls}
                />
                <span className="text-xs font-semibold text-slate-500">Até:</span>
                <input
                  type="date"
                  value={filters.dateTo}
                  onChange={e => handleFilterChange('dateTo', e.target.value)}
                  className={inputCompactCls}
                />
              </div>
              {activeFilters > 0 && (
                <button
                  onClick={() => setFilters({ status: '', dateFrom: '', dateTo: '', search: '' })}
                  className="px-3 py-2 text-xs font-semibold text-red-600 hover:text-red-700"
                >
                  <X size={12} className="inline-block mr-1" /> Limpar
                </button>
              )}
            </div>
            <div className="flex items-center gap-2">
              <select
                value={pageSize}
                onChange={e => { setPageSize(Number(e.target.value)); setPage(1); }}
                className={inputCompactCls}
              >
                <option value={10}>10 por página</option>
                <option value={20}>20 por página</option>
                <option value={50}>50 por página</option>
                <option value={100}>100 por página</option>
              </select>
              <button
                onClick={handleExport}
                disabled={loading}
                className={btnOutline}
              >
                <Download size={16} /> Exportar CSV
              </button>
            </div>
          </div>
        </Card>

        {/* Table */}
        <Card className="overflow-hidden">
          {loading ? (
            <div className="flex justify-center py-16"><Spinner /></div>
          ) : sortedEmpresas.length === 0 ? (
            <div className="text-center py-16">
              <Building2 size={40} className="mx-auto mb-4 text-slate-300" />
              <p className="text-slate-500 font-medium text-sm">Nenhuma empresa encontrada</p>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className={theadCls}>
                      <th className={`${thCls} text-left pl-6 cursor-pointer select-none hover:text-primary`} onClick={() => handleSort('nome')}>
                        Empresa {sortConfig?.key === 'nome' && (sortConfig.direction === 'asc' ? '↑' : '↓')}
                      </th>
                      <th className={`${thCls} text-left cursor-pointer select-none hover:text-primary`} onClick={() => handleSort('adminEmail')}>
                        Admin {sortConfig?.key === 'adminEmail' && (sortConfig.direction === 'asc' ? '↑' : '↓')}
                      </th>
                      <th className={`${thCls} text-center cursor-pointer select-none hover:text-primary`} onClick={() => handleSort('status')}>
                        Status {sortConfig?.key === 'status' && (sortConfig.direction === 'asc' ? '↑' : '↓')}
                      </th>
                      <th className={`${thCls} text-center cursor-pointer select-none hover:text-primary`} onClick={() => handleSort('trialEndsAt')}>
                        Trial / Período {sortConfig?.key === 'trialEndsAt' && (sortConfig.direction === 'asc' ? '↑' : '↓')}
                      </th>
                      <th className={`${thCls} text-center cursor-pointer select-none hover:text-primary`} onClick={() => handleSort('nextBillingDate')}>
                        Próximo / Último {sortConfig?.key === 'nextBillingDate' && (sortConfig.direction === 'asc' ? '↑' : '↓')}
                      </th>
                      <th className={`${thCls} text-right pr-6 cursor-pointer select-none hover:text-primary`} onClick={() => handleSort('amountPaid')}>
                        Total Pago {sortConfig?.key === 'amountPaid' && (sortConfig.direction === 'asc' ? '↑' : '↓')}
                      </th>
                      <th className={`${thCls} pr-6`} />
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200/60">
                    {sortedEmpresas.map(emp => {
                      const statusInfo = STATUS_INFO[emp.status] || { label: emp.status, tone: 'neutral' as const };
                      const isTrialExpired = emp.status === 'trialing' && emp.trialEndsAt && new Date(emp.trialEndsAt) <= new Date();

                      return (
                        <tr
                          key={emp.id}
                          onClick={() => handleRowClick(emp)}
                          className="hover:bg-slate-50 transition-colors cursor-pointer group"
                        >
                          <td className="p-4 pl-6">
                            <div className="flex items-center gap-3">
                              <div className="size-9 rounded-lg flex items-center justify-center text-xs font-bold bg-primary/10 text-primary">
                                {(emp.nome || 'Sem nome').split(' ').filter(Boolean).map(n => n[0]).slice(0, 2).join('') || 'FN'}
                              </div>
                              <div>
                                <p className="text-sm font-medium text-slate-900">{emp.nome}</p>
                                <p className="text-xs text-slate-400 font-mono">{emp.slug}</p>
                              </div>
                            </div>
                          </td>
                          <td className="p-4">
                            <div>
                              <p className="text-sm font-medium text-slate-700">{emp.adminEmail}</p>
                              <p className="text-xs text-slate-400 font-mono">{emp.stripeCustomerId?.slice(0, 20)}...</p>
                            </div>
                          </td>
                          <td className="p-4 text-center">
                            <div className="flex justify-center">
                              <StatusPill tone={statusInfo.tone} dot>
                                {statusInfo.label}
                              </StatusPill>
                            </div>
                          </td>
                          <td className="p-4 text-center text-xs font-mono text-slate-600">
                            {isTrialExpired ? (
                              <span className="text-red-600 font-semibold">Expirado</span>
                            ) : emp.trialEndsAt ? (
                              <span className="text-amber-600 font-semibold">{formatDate(emp.trialEndsAt)}</span>
                            ) : emp.currentPeriodEnd ? (
                              <span className="text-emerald-600 font-semibold">{formatDate(emp.currentPeriodEnd)}</span>
                            ) : (
                              <span className="text-slate-400">—</span>
                            )}
                          </td>
                          <td className="p-4 text-center text-xs font-mono text-slate-600">
                            {emp.nextBillingDate ? formatDate(emp.nextBillingDate) : emp.lastPaymentDate ? formatDate(emp.lastPaymentDate) : '—'}
                          </td>
                          <td className="p-4 pr-6 text-right font-semibold text-slate-900">
                            {formatCurrency(emp.amountPaid)}
                          </td>
                          <td className="p-4 pr-6 text-slate-300 group-hover:text-primary transition-colors text-right">
                            <Eye size={16} />
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="px-6 py-4 border-t border-slate-200 flex items-center justify-between">
                  <p className="text-xs text-slate-500">
                    Página {page} de {totalPages} · {totalItems} empresas
                  </p>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setPage(p => Math.max(1, p - 1))}
                      disabled={page === 1 || loading}
                      className="p-2 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 disabled:opacity-30 disabled:cursor-not-allowed"
                      aria-label="Página anterior"
                    >
                      <ChevronLeft size={16} />
                    </button>
                    <button
                      onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                      disabled={page === totalPages || loading}
                      className="p-2 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 disabled:opacity-30 disabled:cursor-not-allowed"
                      aria-label="Próxima página"
                    >
                      <ChevronRight size={16} />
                    </button>
                  </div>
                </div>
              )}
            </>
          )}

          {/* Timeline Modal */}
          {selectedEmpresa && (
            <Modal
              title={
                <div>
                  <p className="text-base font-semibold text-slate-900">{selectedEmpresa.nome}</p>
                  <p className="text-xs text-slate-500 font-normal">{selectedEmpresa.slug} · {selectedEmpresa.adminEmail}</p>
                </div>
              }
              onClose={closeTimeline}
              maxWidth="max-w-2xl"
            >
              <div className="max-h-[70vh] overflow-y-auto p-6">
                {timelineLoading ? (
                  <div className="flex justify-center py-8"><Spinner /></div>
                ) : timeline.length === 0 ? (
                  <div className="text-center py-8">
                    <Clock size={40} className="mx-auto mb-4 text-slate-300" />
                    <p className="text-slate-500 font-medium text-sm">Nenhum evento Stripe</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {timeline.map((event, index) => (
                      <div
                        key={event.id}
                        className="flex items-start gap-4 p-4 rounded-xl bg-slate-50 border border-slate-200"
                      >
                        <div className="flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold bg-primary/10 text-primary">
                          {index + 1}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-2 mb-1">
                            <span className="font-semibold text-sm text-primary">{event.type}</span>
                            <span className="text-xs text-slate-500 font-mono">{formatDateTime(event.processedAt)}</span>
                          </div>
                          <pre className="text-xs text-slate-500 overflow-x-auto max-h-40 bg-white rounded-lg border border-slate-200 p-3">
                            {JSON.stringify(event.payload, null, 2)}
                          </pre>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </Modal>
          )}
        </Card>
      </div>
    </AppShell>
  );
}
