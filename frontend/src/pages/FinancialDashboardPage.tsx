import { useState, useEffect, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import BrandMark from '../components/BrandMark';
import { 
  Building2, 
  Calendar, 
  CreditCard, 
  AlertCircle, 
  CheckCircle, 
  ChevronLeft, 
  ChevronRight, 
  Download, 
  Filter, 
  X,
  Clock,
  DollarSign,
  TrendingDown,
  Eye
} from 'lucide-react';
import api from '../services/api';

interface EmpresaFinanceira {
  id: string;
  nome: string;
  slug: string;
  adminEmail: string;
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
  expiredTrials: number;
  totalEmpresas: number;
  activeSubscriptions: number;
}

interface StripeEventTimeline {
  id: string;
  type: string;
  processedAt: string;
  payload: Record<string, unknown>;
}

const STATUS_INFO: Record<string, { label: string; color: string; icon: React.ReactNode }> = {
  trialing: { label: 'Trial', color: 'text-amber-400', icon: <Calendar size={14} /> },
  active: { label: 'Ativa', color: 'text-green-400', icon: <CheckCircle size={14} /> },
  past_due: { label: 'Pendente', color: 'text-red-400', icon: <AlertCircle size={14} /> },
  canceled: { label: 'Cancelada', color: 'text-slate-500', icon: <AlertCircle size={14} /> },
  incomplete: { label: 'Incompleta', color: 'text-amber-400', icon: <AlertCircle size={14} /> },
  incomplete_expired: { label: 'Expirada', color: 'text-red-400', icon: <AlertCircle size={14} /> },
  unpaid: { label: 'Não paga', color: 'text-red-400', icon: <AlertCircle size={14} /> },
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
  const navigate = useNavigate();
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
        setEmpresas(data.dados.items || data.dados);
        setTotalItems(data.dados.total || 0);
        setTotalPages(data.dados.totalPages || 1);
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
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,rgba(30,79,214,0.16),transparent_28%),linear-gradient(180deg,#06101d_0%,#0a1427_100%)] text-white pb-12">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-[#101b33]/90 backdrop-blur border-b border-white/10 px-4 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <BrandMark variant="icon" tone="dark" className="size-7" />
            <div>
              <h1 className="font-black text-sm uppercase tracking-widest">Painel Financeiro</h1>
              <p className="text-[9px] font-bold text-slate-500 uppercase tracking-wider">
                Super Admin · Controle de assinaturas
              </p>
            </div>
          </div>
          <button
            onClick={() => navigate('/super')}
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-widest hover:bg-white/5 transition-colors"
          >
            <ChevronLeft size={14} /> Voltar
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto p-4 pt-6 space-y-6">
        {error && (
          <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm flex items-center gap-2">
            <AlertCircle size={16} /> {error}
          </div>
        )}

        {/* Metrics Cards */}
        {metrics && (
          <div className="grid grid-cols-2 lg:grid-cols-6 gap-4">
            <MetricCard 
              label="MRR Mensal" 
              value={formatCurrency(metrics.mrr)} 
              icon={<DollarSign size={22} />} 
              color="text-green-400" 
              bg="rgba(34, 197, 94, 0.1)"
            />
            <MetricCard 
              label="Churn Rate" 
              value={`${metrics.churnRate.toFixed(1)}%`} 
              icon={<TrendingDown size={22} />} 
              color="text-red-400" 
              bg="rgba(239, 68, 68, 0.1)"
            />
            <MetricCard 
              label="Trials Ativos" 
              value={metrics.activeTrials.toString()} 
              icon={<Clock size={22} />} 
              color="text-amber-400" 
              bg="rgba(251, 191, 36, 0.1)"
            />
            <MetricCard 
              label="Trials Expirados" 
              value={metrics.expiredTrials.toString()} 
              icon={<Clock size={22} />} 
              color="text-red-400" 
              bg="rgba(239, 68, 68, 0.1)"
            />
            <MetricCard 
              label="Total Empresas" 
              value={metrics.totalEmpresas.toString()} 
              icon={<Building2 size={22} />} 
              color="text-primary" 
              bg="rgba(166, 214, 61, 0.1)"
            />
            <MetricCard 
              label="Assinaturas Ativas" 
              value={metrics.activeSubscriptions.toString()} 
              icon={<CreditCard size={22} />} 
              color="text-blue-400" 
              bg="rgba(59, 130, 246, 0.1)"
            />
          </div>
        )}

        {/* Filters */}
        <div className="bg-[#161616] rounded-2xl border border-white/5 p-5">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Filtros:</span>
              <div className="relative">
                <Filter size={14} className="absolute left-2 top-1/2 -translate-y-1/2 text-slate-600" />
                <input
                  type="text"
                  placeholder="Buscar empresa, slug, admin..."
                  value={filters.search}
                  onChange={e => handleFilterChange('search', e.target.value)}
                  className="pl-8 pr-4 py-2 bg-[#0a0a0a] border border-white/10 rounded-xl text-sm text-white placeholder:text-slate-700 outline-none w-64"
                />
              </div>
              <select
                value={filters.status}
                onChange={e => handleFilterChange('status', e.target.value)}
                className="px-3 py-2 bg-[#0a0a0a] border border-white/10 rounded-xl text-sm text-white outline-none"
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
                <span className="text-[9px] font-black text-slate-500 uppercase tracking-wider">De:</span>
                <input
                  type="date"
                  value={filters.dateFrom}
                  onChange={e => handleFilterChange('dateFrom', e.target.value)}
                  className="px-3 py-2 bg-[#0a0a0a] border border-white/10 rounded-xl text-sm text-white outline-none"
                />
                <span className="text-[9px] font-black text-slate-500 uppercase tracking-wider">Até:</span>
                <input
                  type="date"
                  value={filters.dateTo}
                  onChange={e => handleFilterChange('dateTo', e.target.value)}
                  className="px-3 py-2 bg-[#0a0a0a] border border-white/10 rounded-xl text-sm text-white outline-none"
                />
              </div>
              {activeFilters > 0 && (
                <button
                  onClick={() => setFilters({ status: '', dateFrom: '', dateTo: '', search: '' })}
                  className="px-3 py-2 text-[9px] font-black uppercase tracking-widest text-red-400 hover:text-red-300"
                >
                  <X size={12} className="inline-block mr-1" /> Limpar
                </button>
              )}
            </div>
            <div className="flex items-center gap-2">
              <select
                value={pageSize}
                onChange={e => { setPageSize(Number(e.target.value)); setPage(1); }}
                className="px-3 py-2 bg-[#0a0a0a] border border-white/10 rounded-xl text-sm text-white outline-none"
              >
                <option value={10}>10 por página</option>
                <option value={20}>20 por página</option>
                <option value={50}>50 por página</option>
                <option value={100}>100 por página</option>
              </select>
              <button
                onClick={handleExport}
                disabled={loading}
                className="flex items-center gap-2 px-4 py-2 bg-[#0a0a0a] border border-white/10 rounded-xl text-sm text-white outline-none hover:bg-white/5"
              >
                <Download size={16} /> Exportar CSV
              </button>
            </div>
          </div>
        </div>

        {/* Table */}
        <div className="bg-[#161616] rounded-2xl border border-white/5 overflow-hidden">
          {loading ? (
            <div className="flex justify-center py-16">
              <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
            </div>
          ) : sortedEmpresas.length === 0 ? (
            <div className="text-center py-16">
              <Building2 size={40} className="mx-auto mb-4 text-slate-700" />
              <p className="text-slate-500 font-black text-sm uppercase tracking-widest">Nenhuma empresa encontrada</p>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-white/5 text-[9px] font-black uppercase tracking-widest text-slate-600">
                      <th className="text-left p-4 pl-6 cursor-pointer hover:text-primary" onClick={() => handleSort('nome')}>
                        Empresa {sortConfig?.key === 'nome' && (sortConfig.direction === 'asc' ? '↑' : '↓')}
                      </th>
                      <th className="text-left p-4 cursor-pointer hover:text-primary" onClick={() => handleSort('adminEmail')}>
                        Admin {sortConfig?.key === 'adminEmail' && (sortConfig.direction === 'asc' ? '↑' : '↓')}
                      </th>
                      <th className="text-center p-4 cursor-pointer hover:text-primary" onClick={() => handleSort('status')}>
                        Status {sortConfig?.key === 'status' && (sortConfig.direction === 'asc' ? '↑' : '↓')}
                      </th>
                      <th className="text-center p-4 cursor-pointer hover:text-primary" onClick={() => handleSort('trialEndsAt')}>
                        Trial / Período {sortConfig?.key === 'trialEndsAt' && (sortConfig.direction === 'asc' ? '↑' : '↓')}
                      </th>
                      <th className="text-center p-4 cursor-pointer hover:text-primary" onClick={() => handleSort('nextBillingDate')}>
                        Próximo / Último {sortConfig?.key === 'nextBillingDate' && (sortConfig.direction === 'asc' ? '↑' : '↓')}
                      </th>
                      <th className="text-right p-4 pr-6 cursor-pointer hover:text-primary" onClick={() => handleSort('amountPaid')}>
                        Total Pago {sortConfig?.key === 'amountPaid' && (sortConfig.direction === 'asc' ? '↑' : '↓')}
                      </th>
                      <th className="p-4 pr-6" />
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {sortedEmpresas.map(emp => {
                      const statusInfo = STATUS_INFO[emp.status] || { label: emp.status, color: 'text-slate-500', icon: <CreditCard size={14} /> };
                      const isTrialExpired = emp.status === 'trialing' && emp.trialEndsAt && new Date(emp.trialEndsAt) <= new Date();
                      
                      return (
                        <tr
                          key={emp.id}
                          onClick={() => handleRowClick(emp)}
                          className="hover:bg-white/5 transition-colors cursor-pointer group"
                        >
                          <td className="p-4 pl-6">
                            <div className="flex items-center gap-3">
                              <div className="size-9 rounded-xl flex items-center justify-center text-xs font-black" style={{ backgroundColor: 'var(--color-primary-bg)', color: 'var(--color-primary)' }}>
                                {emp.nome.split(' ').map(n => n[0]).slice(0, 2).join('')}
                              </div>
                              <div>
                                <p className="text-sm font-bold">{emp.nome}</p>
                                <p className="text-[10px] text-slate-500 font-mono">{emp.slug}</p>
                              </div>
                            </div>
                          </td>
                          <td className="p-4">
                            <div>
                              <p className="text-sm font-medium">{emp.adminEmail}</p>
                              <p className="text-[10px] text-slate-500 font-mono">{emp.stripeCustomerId?.slice(0, 20)}...</p>
                            </div>
                          </td>
                          <td className="p-4 text-center">
                            <span
                              className={`px-2 py-0.5 rounded-full text-[8px] font-black uppercase tracking-widest flex items-center justify-center gap-1 mx-auto`}
                              style={{ color: statusInfo.color, backgroundColor: statusInfo.color.replace('text-', '').replace('400', '100').replace('500', '100') }}
                            >
                              {statusInfo.icon} {statusInfo.label}
                            </span>
                          </td>
                          <td className="p-4 text-center text-[10px] font-mono">
                            {isTrialExpired ? (
                              <span className="text-red-400">Expirado</span>
                            ) : emp.trialEndsAt ? (
                              <span className="text-amber-400">{formatDate(emp.trialEndsAt)}</span>
                            ) : emp.currentPeriodEnd ? (
                              <span className="text-green-400">{formatDate(emp.currentPeriodEnd)}</span>
                            ) : (
                              <span className="text-slate-500">—</span>
                            )}
                          </td>
                          <td className="p-4 text-center text-[10px] font-mono">
                            {emp.nextBillingDate ? formatDate(emp.nextBillingDate) : emp.lastPaymentDate ? formatDate(emp.lastPaymentDate) : '—'}
                          </td>
                          <td className="p-4 pr-6 text-right font-bold" style={{ color: 'var(--color-primary)' }}>
                            {formatCurrency(emp.amountPaid)}
                          </td>
                          <td className="p-4 pr-6 text-slate-600 group-hover:text-white transition-colors text-right">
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
                <div className="px-6 py-4 border-t border-white/5 flex items-center justify-between">
                  <p className="text-[10px] text-slate-500">
                    Página {page} de {totalPages} · {totalItems} empresas
                  </p>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setPage(p => Math.max(1, p - 1))}
                      disabled={page === 1 || loading}
                      className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/5 disabled:opacity-30 disabled:cursor-not-allowed"
                    >
                      <ChevronLeft size={16} />
                    </button>
                    <button
                      onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                      disabled={page === totalPages || loading}
                      className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/5 disabled:opacity-30 disabled:cursor-not-allowed"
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
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80">
              <div className="bg-[#161616] rounded-2xl border border-white/5 max-w-2xl w-full max-h-[80vh] overflow-hidden flex flex-col">
                <div className="px-6 py-4 border-b border-white/5 flex items-center justify-between">
                  <div>
                    <p className="font-black text-sm">{selectedEmpresa.nome}</p>
                    <p className="text-[10px] text-slate-500">{selectedEmpresa.slug} · {selectedEmpresa.adminEmail}</p>
                  </div>
                  <button
                    onClick={closeTimeline}
                    className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-white/5"
                  >
                    <X size={20} />
                  </button>
                </div>
                <div className="flex-1 overflow-y-auto p-6">
                  {timelineLoading ? (
                    <div className="flex justify-center py-8">
                      <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                    </div>
                  ) : timeline.length === 0 ? (
                    <div className="text-center py-8">
                      <Clock size={40} className="mx-auto mb-4 text-slate-700" />
                      <p className="text-slate-500 font-black text-sm uppercase tracking-widest">Nenhum evento Stripe</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {timeline.map((event, index) => (
                        <div
                          key={event.id}
                          className="flex items-start gap-4 p-4 rounded-xl"
                          style={{ backgroundColor: 'rgba(255,255,255,0.02)', borderColor: 'rgba(255,255,255,0.05)' }}
                        >
                          <div className="flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-xs font-black" style={{ backgroundColor: 'var(--color-primary-bg)', color: 'var(--color-primary)' }}>
                            {index + 1}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between gap-2 mb-1">
                              <span className="font-black text-sm text-primary">{event.type}</span>
                              <span className="text-[10px] text-slate-500 font-mono">{formatDateTime(event.processedAt)}</span>
                            </div>
                            <pre className="text-[9px] text-slate-400 overflow-x-auto max-h-40">
                              {JSON.stringify(event.payload, null, 2)}
                            </pre>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

function MetricCard({ label, value, icon, color, bg }: { label: string; value: string; icon: React.ReactNode; color: string; bg: string }) {
  return (
    <div className="bg-[#161616] rounded-2xl border border-white/5 p-5" style={{ backgroundColor: bg }}>
      <div className="flex items-center justify-between mb-3">
        <p className="text-[9px] font-black text-slate-600 uppercase tracking-widest">{label}</p>
        <span style={{ color }}>{icon}</span>
      </div>
      <p className="text-2xl font-black">{value}</p>
    </div>
  );
}