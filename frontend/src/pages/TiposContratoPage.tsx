import { useCallback, useEffect, useMemo, useState } from 'react';
import { ClipboardList, Clock, Clock3, Hourglass, Pencil, Plus, Trash2 } from 'lucide-react';
import type { ReactNode } from 'react';
import api from '../services/api';
import AppShell from '../components/AppShell';
import { PageHeader } from '../components/ui';
import { BackButton, Card, Modal, Spinner, btnDanger, btnOutline, btnPrimary, inputCls, labelCls } from '../components/ui';
import { useAuth } from '../contexts/useAuth';
import type { TipoContrato, TipoContratoBase } from '../types/contrato';

const DIAS = [
  ['1', 'Seg'], ['2', 'Ter'], ['3', 'Qua'], ['4', 'Qui'], ['5', 'Sex'], ['6', 'Sáb'],
] as const;

const NOME_TIPO: Record<TipoContratoBase, string> = {
  fulltime: 'Full Time',
  meio_periodo: 'Meio Período',
  por_horas: 'Por Horas',
};

const TIPO_ICONS: Record<TipoContratoBase, ReactNode> = {
  fulltime: <Clock size={14} />,
  meio_periodo: <Clock3 size={14} />,
  por_horas: <Hourglass size={14} />,
};

const DEFAULTS: Record<TipoContratoBase, Record<string, number>> = {
  fulltime: { '1': 8, '2': 8, '3': 8, '4': 8, '5': 8, '6': 4 },
  meio_periodo: { '1': 4, '2': 4, '3': 4, '4': 4, '5': 4, '6': 2 },
  por_horas: {},
};

function horarioResumo(diasConfig: Record<string, number>) {
  return DIAS.map(([dia, nome]) => `${nome} ${diasConfig[dia] ?? 0}h`).join(' · ');
}

function horasDerivadas(tipoBase: TipoContratoBase, diasConfig: Record<string, number>) {
  if (tipoBase === 'fulltime') return 176;
  if (tipoBase === 'meio_periodo') return 88;
  return Math.round(Object.values(diasConfig).reduce((total, horas) => total + horas, 0) * 4.33);
}

type FormState = {
  nome: string;
  tipoBase: TipoContratoBase;
  diasConfig: Record<string, number>;
  horasMensuais: number;
};

function novoForm(): FormState {
  return { nome: '', tipoBase: 'fulltime', diasConfig: DEFAULTS.fulltime, horasMensuais: 176 };
}

function ModalContrato({ contrato, onClose, onSaved }: { contrato: TipoContrato | null; onClose: () => void; onSaved: () => void }) {
  const [form, setForm] = useState<FormState>(() => contrato
    ? { nome: contrato.nome, tipoBase: contrato.tipoBase, diasConfig: contrato.diasConfig ?? {}, horasMensuais: contrato.horasMensuais }
    : novoForm());
  const [loading, setLoading] = useState(false);
  const [erro, setErro] = useState('');
  const mensalDerivado = useMemo(() => horasDerivadas(form.tipoBase, form.diasConfig), [form.diasConfig, form.tipoBase]);
  const mensalExibido = form.tipoBase === 'por_horas' ? form.horasMensuais : mensalDerivado;
  const editando = contrato !== null;

  const alterarTipo = (tipoBase: TipoContratoBase) => {
    const diasConfig = DEFAULTS[tipoBase];
    setForm((atual) => ({
      ...atual,
      tipoBase,
      diasConfig,
      horasMensuais: tipoBase === 'fulltime' ? 176 : tipoBase === 'meio_periodo' ? 88 : 0,
    }));
  };

  const salvar = async () => {
    if (form.nome.trim().length < 2) {
      setErro('Informe um nome com pelo menos 2 caracteres.');
      return;
    }
    try {
      setLoading(true);
      setErro('');
      if (contrato) {
        await api.put(`/admin/contratos/${contrato.id}`, {
          nome: form.nome.trim(),
          diasConfig: form.diasConfig,
          ...(form.tipoBase === 'por_horas' ? { horasMensuais: form.horasMensuais } : {}),
        });
      } else {
        await api.post('/admin/contratos', {
          nome: form.nome.trim(),
          tipoBase: form.tipoBase,
          diasConfig: form.diasConfig,
          ...(form.tipoBase === 'por_horas' ? { horasMensuais: form.horasMensuais } : {}),
        });
      }
      onSaved();
      onClose();
    } catch (err: unknown) {
      setErro((err as { response?: { data?: { mensagem?: string } } })?.response?.data?.mensagem || 'Não foi possível salvar o tipo de contrato.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal title={editando ? 'Editar tipo de contrato' : 'Novo tipo de contrato'} onClose={onClose} maxWidth="max-w-2xl">
      <div className="p-6 space-y-4">
        {erro && <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-xs font-medium text-red-700" role="alert">{erro}</div>}
        <div>
          <label className={labelCls}>Nome</label>
          <input value={form.nome} onChange={(event) => setForm((atual) => ({ ...atual, nome: event.target.value }))} className={inputCls} placeholder="Ex.: Jornada especial" />
        </div>
        <div>
          <label className={labelCls}>Tipo base</label>
          <select value={form.tipoBase} disabled={editando} onChange={(event) => alterarTipo(event.target.value as TipoContratoBase)} className={inputCls}>
            <option value="fulltime">Full Time</option>
            <option value="meio_periodo">Meio Período</option>
            <option value="por_horas">Por Horas</option>
          </select>
          {editando && <p className="mt-1 text-xs text-slate-500">O tipo base não pode ser alterado após a criação.</p>}
        </div>
        {form.tipoBase !== 'por_horas' && (
          <div>
            <p className={labelCls}>Jornada diária</p>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {DIAS.map(([dia, nome]) => (
                <label key={dia} className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                  <span className="mb-1 block text-xs font-semibold text-slate-600">{nome}</span>
                  <input type="number" min="0" max="24" step="0.5" value={form.diasConfig[dia] ?? 0} onChange={(event) => setForm((atual) => ({ ...atual, diasConfig: { ...atual.diasConfig, [dia]: Number(event.target.value) || 0 } }))} className={inputCls} aria-label={`Horas de ${nome}`} />
                </label>
              ))}
            </div>
          </div>
        )}
        {form.tipoBase === 'por_horas' && (
          <div>
            <label className={labelCls}>Teto mensal (opcional)</label>
            <input type="number" min="0" max="744" step="1" value={form.horasMensuais} onChange={(event) => setForm((atual) => ({ ...atual, horasMensuais: Number(event.target.value) || 0 }))} className={inputCls} />
            <p className="mt-1 text-xs text-slate-500">Use 0 para não limitar as horas mensais.</p>
          </div>
        )}
        <div className="rounded-xl border border-primary/20 bg-primary/[0.06] p-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Horas mensais</p>
          <p className="mt-1 text-2xl font-bold text-primary">{mensalExibido}h</p>
          {form.tipoBase !== 'por_horas' && <p className="mt-1 text-xs text-slate-500">Calculado automaticamente para o tipo base selecionado.</p>}
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <button type="button" onClick={onClose} className={btnOutline}>Cancelar</button>
          <button type="button" onClick={() => void salvar()} disabled={loading} className={btnPrimary}>{loading ? <Spinner className="size-4" /> : 'Salvar tipo de contrato'}</button>
        </div>
      </div>
    </Modal>
  );
}

export default function TiposContratoPage() {
  const { empresaBranding } = useAuth();
  const primaria = empresaBranding?.corPrimaria || '#1e4fd6';
  const [contratos, setContratos] = useState<TipoContrato[]>([]);
  const [loading, setLoading] = useState(true);
  const [erro, setErro] = useState('');
  const [formTarget, setFormTarget] = useState<TipoContrato | null | undefined>(undefined);
  const [deleteTarget, setDeleteTarget] = useState<TipoContrato | null>(null);
  const [deleteError, setDeleteError] = useState('');
  const [deleting, setDeleting] = useState(false);

  const carregar = useCallback(async () => {
    setLoading(true);
    setErro('');
    try {
      const { data } = await api.get('/admin/contratos');
      setContratos(data.dados ?? []);
    } catch (err: unknown) {
      setErro((err as { response?: { data?: { mensagem?: string } } })?.response?.data?.mensagem || 'Não foi possível carregar os tipos de contrato.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void carregar(); }, [carregar]);

  const grupos = (['fulltime', 'meio_periodo', 'por_horas'] as TipoContratoBase[])
    .map(tipoBase => ({
      tipoBase,
      label: NOME_TIPO[tipoBase],
      icon: TIPO_ICONS[tipoBase],
      items: contratos.filter(contrato => contrato.tipoBase === tipoBase),
    }))
    .filter(grupo => grupo.items.length > 0);

  const excluir = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    setDeleteError('');
    try {
      await api.delete(`/admin/contratos/${deleteTarget.id}`);
      setContratos((atual) => atual.filter((contrato) => contrato.id !== deleteTarget.id));
      setDeleteTarget(null);
    } catch (err: unknown) {
      setDeleteError((err as { response?: { data?: { mensagem?: string } } })?.response?.data?.mensagem || 'Não foi possível desativar o tipo de contrato.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <AppShell title="Tipos de Contrato" subtitle="Modelos de jornada e configuração de dias">
      {formTarget !== undefined && <ModalContrato contrato={formTarget} onClose={() => setFormTarget(undefined)} onSaved={() => void carregar()} />}
      {deleteTarget && (
        <Modal title="Desativar tipo de contrato" onClose={() => { setDeleteTarget(null); setDeleteError(''); }}>
          <div className="space-y-4 p-6">
            {deleteError && <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-xs font-medium text-red-700" role="alert">{deleteError}</div>}
            <p className="text-sm text-slate-600">Deseja desativar o tipo de contrato <strong className="text-slate-900">{deleteTarget.nome}</strong>?</p>
            <p className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">Se houver colaboradores ativos atribuídos, a exclusão será bloqueada e os nomes serão mostrados aqui para que sejam reatribuídos primeiro.</p>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => { setDeleteTarget(null); setDeleteError(''); }} className={btnOutline}>Cancelar</button>
              <button type="button" onClick={() => void excluir()} disabled={deleting} className={btnDanger}>{deleting ? <Spinner className="size-4" /> : 'Desativar'}</button>
            </div>
          </div>
        </Modal>
      )}
      <div className="space-y-5">
        <PageHeader title="Tipos de Contrato" description="Modelos de jornada e configuração de dias." />
        <div className="flex flex-wrap items-center justify-between gap-3">
          <BackButton to="/admin" label="Voltar ao Dashboard" />
          <button type="button" onClick={() => setFormTarget(null)} className={btnPrimary}><Plus size={16} /> Novo tipo de contrato</button>
        </div>
        {erro && <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm font-medium text-red-700" role="alert">{erro}</div>}
        {loading ? (
          <div className="flex justify-center py-16"><Spinner /></div>
        ) : contratos.length === 0 ? (
          <Card className="text-center py-16">
            <ClipboardList className="mx-auto mb-3 text-slate-300" size={32} />
            <p className="text-slate-500 font-semibold text-sm">Nenhum tipo de contrato cadastrado.</p>
            <p className="text-xs text-slate-400 mt-2">Crie modelos de jornada para classificar pontos e métricas corretamente.</p>
          </Card>
        ) : (
          <div className="space-y-6">
            {grupos.map(grupo => (
              <section key={grupo.tipoBase} aria-labelledby={`contrato-grupo-${grupo.tipoBase}`}>
                <div className="mb-3 flex items-center gap-3">
                  <span className="inline-flex size-7 flex-shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    {grupo.icon}
                  </span>
                  <h2 id={`contrato-grupo-${grupo.tipoBase}`} className="text-xs font-bold uppercase tracking-widest text-primary">
                    {grupo.label}
                    <span className="ml-2 font-normal normal-case tracking-normal text-slate-400">
                      {grupo.items.length} tipo{grupo.items.length !== 1 ? 's' : ''}
                    </span>
                  </h2>
                  <div className="h-px flex-1 bg-primary/15" />
                </div>

                <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
                  {grupo.items.map(contrato => (
                    <Card key={contrato.id} className={`p-5 ${contrato.ativo ? 'border-primary/20' : 'border-slate-200'} hover:-translate-y-0.5 hover:shadow-md transition-all`}>
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex items-center gap-4 min-w-0">
                          <div
                            className="size-11 rounded-xl flex items-center justify-center text-white font-bold text-sm flex-shrink-0"
                            style={{ backgroundColor: primaria }}
                          >
                            {contrato.nome.charAt(0).toUpperCase()}
                          </div>
                          <div className="min-w-0">
                            <p className="font-semibold text-sm text-slate-900">{contrato.nome}</p>
                            <p className="text-xs text-slate-500 mt-0.5">{contrato.horasMensuais}h/mês</p>
                            <p className="text-xs text-slate-400 mt-1 truncate">{horarioResumo(contrato.diasConfig ?? {})}</p>
                            <div className="flex flex-wrap gap-2 mt-2">
                              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-slate-600 text-white">
                                {NOME_TIPO[contrato.tipoBase]}
                              </span>
                              {!contrato.ativo && (
                                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-red-100 text-red-700">
                                  Inativo
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 flex-shrink-0">
                          <button
                            type="button"
                            onClick={() => setFormTarget(contrato)}
                            className="size-8 flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
                            aria-label={`Editar ${contrato.nome}`}
                          >
                            <Pencil size={14} />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(contrato)}
                            className="size-8 flex items-center justify-center rounded-lg text-red-500/70 hover:text-red-600 hover:bg-red-50 transition-colors"
                            aria-label={`Desativar ${contrato.nome}`}
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>
              </section>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
