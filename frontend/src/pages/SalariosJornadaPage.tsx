import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, ExternalLink } from 'lucide-react';
import AppShell from '../components/AppShell';
import { PageHeader } from '../components/ui';
import { Card, SectionHeading } from '../components/ui';
import api from '../services/api';
import type { SalarioMensalColaborador } from '../types/contrato';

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

function classificarDias(salario: SalarioMensalColaborador) {
  return [
    { label: 'Completo', count: salario.diasCompletos, bg: 'bg-emerald-50', text: 'text-emerald-700' },
    { label: 'Parcial', count: salario.diasParciais, bg: 'bg-amber-50', text: 'text-amber-700' },
    { label: 'Irregular', count: salario.diasIrregulares, bg: 'bg-red-50', text: 'text-red-700' },
    { label: 'Falta', count: salario.diasFalta, bg: 'bg-slate-100', text: 'text-slate-700' },
    { label: 'Não lab.', count: salario.diasNaoLaborais, bg: 'bg-slate-50', text: 'text-slate-500' },
  ];
}

export default function SalariosJornadaPage() {
  const hoje = useMemo(() => new Date(new Date().toLocaleString('en-US', { timeZone: 'America/Sao_Paulo' })), []);
  const [salarios, setSalarios] = useState<SalarioMensalColaborador[]>([]);
  const [loading, setLoading] = useState(true);
  const [mes, setMes] = useState(hoje.getMonth() + 1);
  const [ano, setAno] = useState(hoje.getFullYear());

  const mesAtualNum = hoje.getMonth() + 1;
  const anoAtualNum = hoje.getFullYear();
  const mesNome = MESES[mes - 1];
  const bloqueiaMesSeguinte = ano > anoAtualNum || (ano === anoAtualNum && mes >= mesAtualNum);

  const carregar = useCallback(async (mesSelecionado: number, anoSelecionado: number) => {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/salario-mensal', {
        params: { mes: mesSelecionado, ano: anoSelecionado },
      });
      setSalarios(data.dados ?? []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    carregar(mes, ano);
  }, [carregar, mes, ano]);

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
    <AppShell title="Salários e Jornada" subtitle={`Referência de pagamento para ${mesNome} ${ano}`}>
      <PageHeader title="Salários e Jornada" description="Referência de pagamento e jornada." />
      <div className="space-y-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <SectionHeading
            title="Salários e jornada"
            description="Acompanhe horas contratadas, excedentes e classificação dos dias por colaborador."
          />
          <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white p-1 shadow-sm">
            <button
              type="button"
              onClick={irMesAnterior}
              className="rounded-lg p-2 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
              aria-label="Mês anterior"
            >
              <ChevronLeft size={18} />
            </button>
            <p className="min-w-32 text-center text-sm font-semibold capitalize text-slate-900">
              {mesNome} {ano}
            </p>
            <button
              type="button"
              onClick={irMesSeguinte}
              disabled={bloqueiaMesSeguinte}
              className="rounded-lg p-2 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-800 disabled:cursor-not-allowed disabled:opacity-30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
              aria-label="Mês seguinte"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>

        {loading && (
          <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
            {[0, 1, 2, 3].map(item => (
              <Card key={item} className="overflow-hidden border-primary/15">
                <div className="border-b border-primary/15 bg-primary/[0.06] px-5 py-4">
                  <div className="h-4 w-40 animate-pulse rounded bg-primary/15" />
                  <div className="mt-2 h-3 w-56 animate-pulse rounded bg-primary/10" />
                </div>
                <div className="space-y-4 p-5">
                  <div className="grid grid-cols-2 gap-3">
                    <div className="h-16 animate-pulse rounded-lg bg-slate-100" />
                    <div className="h-16 animate-pulse rounded-lg bg-slate-100" />
                  </div>
                  <div className="h-14 animate-pulse rounded-lg bg-slate-100" />
                  <div className="h-20 animate-pulse rounded-lg bg-slate-100" />
                </div>
              </Card>
            ))}
          </div>
        )}

        {!loading && salarios.length === 0 && (
          <Card className="p-6 text-sm text-slate-500">
            Nenhum colaborador com salário configurado neste período.
          </Card>
        )}

        {!loading && salarios.length > 0 && (
          <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
            {salarios.map((salario) => {
              const horasEfetivas = Math.max(0, salario.horasTotaisMin - salario.horasExcedenteMin);
              return (
                <Card key={salario.usuarioId} className="overflow-hidden border-primary/15">
                  <div className="flex items-start gap-3 border-b border-primary/15 bg-primary/[0.06] px-5 py-4">
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold text-slate-900">{salario.nome}</p>
                      <p className="mt-0.5 text-xs text-slate-500">
                        {salario.tipoContrato ?? 'Sem contrato'} · teto {salario.horasContratoMes > 0 ? `${salario.horasContratoMes}h` : 'sem limite'}
                      </p>
                    </div>
                    <Link
                      to={`/admin/relatorio?userId=${salario.usuarioId}&mes=${mes}&ano=${ano}`}
                      className="inline-flex shrink-0 items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-primary transition-colors hover:bg-primary/10 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
                    >
                      <ExternalLink size={12} />
                      Ver relatorio
                    </Link>
                  </div>
                  <div className="space-y-4 p-5">
                    <div className="grid grid-cols-2 gap-3 text-sm">
                      <div className="rounded-lg bg-emerald-50 px-3 py-2.5">
                        <p className="text-xs font-medium text-emerald-700">Pagamento normal</p>
                        <p className="mt-0.5 font-semibold text-emerald-800">{formatarMoeda(salario.pagamentoNormal)}</p>
                        <p className="mt-0.5 text-xs text-emerald-700/80">{formatarHoras(salario.horasNormaisMin)}</p>
                      </div>
                      <div className="rounded-lg bg-lime-50 px-3 py-2.5">
                        <p className="text-xs font-medium text-lime-700">Horas efetivas</p>
                        <p className="mt-0.5 font-semibold text-lime-900">{formatarHoras(horasEfetivas)}</p>
                        <p className="mt-0.5 text-xs text-lime-700/80">de {salario.horasContratoMes || '∞'}h</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3 text-sm">
                      <div className="rounded-lg bg-red-50 px-3 py-2.5">
                        <p className="text-xs font-medium text-red-700">Excedente não pago</p>
                        <p className="mt-0.5 font-semibold text-red-800">
                          {formatarHoras(salario.horasExcedenteMin)} · {formatarMoeda(salario.valorExcedente)}
                        </p>
                      </div>
                      <div className="rounded-lg bg-primary/[0.08] px-3 py-2.5">
                        <p className="text-xs font-medium text-primary/80">Pagamento estimado</p>
                        <p className="mt-0.5 font-semibold text-primary">{formatarMoeda(salario.pagamentoTotal)}</p>
                      </div>
                    </div>

                    <div className="border-t border-slate-100 pt-3">
                      <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
                        Classificação dos dias
                      </p>
                      <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
                        {classificarDias(salario).map(({ label, count, bg, text }) => (
                          <div key={label} className={`${bg} ${text} flex items-center justify-between rounded-lg px-2.5 py-2 sm:block sm:text-center`}>
                            <p className="text-[11px] font-medium leading-tight">{label}</p>
                            <p className="text-sm font-bold tabular-nums">{count}</p>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="rounded-lg bg-amber-50 px-3 py-2.5 text-xs text-amber-900">
                      <strong>Horas extras: {formatarHoras(salario.horasExtrasMin)} · {formatarMoeda(salario.pagamentoExtras)}</strong>
                      <p className="mt-0.5 font-medium text-amber-800">Referência apenas. A empresa não paga horas extras.</p>
                    </div>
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
