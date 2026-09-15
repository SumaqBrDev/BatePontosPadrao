import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../contexts/useAuth';
import api from '../services/api';
import AppShell from '../components/AppShell';
import { PageHeader } from '../components/ui';
import { BackButton, Card, StatusPill, Modal, inputCls, labelCls, btnPrimary, Spinner } from '../components/ui';
import { Plus, Briefcase, Pencil, Trash2, Save, Shield } from 'lucide-react';

interface Cargo {
  id: number;
  nome: string;
  descricao: string | null;
  isProtegido: boolean;
  _count: { funcionarios: number };
}

export default function CargosPage() {
  const { empresaBranding } = useAuth();
  const primaria = empresaBranding?.corPrimaria || '#1e4fd6';
  const [cargos, setCargos] = useState<Cargo[]>([]);
  const [loading, setLoading] = useState(true);
  const [erro, setErro] = useState('');
  const [modal, setModal] = useState<{ tipo: 'criar' | 'editar'; cargo?: Cargo } | null>(null);

  const carregar = useCallback(async () => {
    try {
      setErro('');
      const { data } = await api.get('/admin/cargos');
      setCargos(data.dados);
    } catch {
      setErro('Erro ao carregar cargos.');
    } finally { setLoading(false); }
  }, []);

  useEffect(() => { carregar(); }, [carregar]);

  const handleDelete = async (cargo: Cargo) => {
    if (cargo.isProtegido) { setErro('Cargos protegidos não podem ser removidos.'); return; }
    if (!confirm(`Remover o cargo "${cargo.nome}"?`)) return;
    try {
      await api.delete(`/admin/cargos/${cargo.id}`);
      carregar();
    } catch {
      setErro('Erro ao remover cargo.');
    }
  };

  const grupos = [
    { key: 'protegidos', label: 'Protegidos', icon: <Shield size={14} />, items: cargos.filter(cargo => cargo.isProtegido) },
    { key: 'personalizados', label: 'Personalizados', icon: <Briefcase size={14} />, items: cargos.filter(cargo => !cargo.isProtegido) },
  ].filter(grupo => grupo.items.length > 0);

  return (
    <AppShell title="Cargos" subtitle="Funções da equipe">
      <PageHeader title="Cargos" description="Funções e responsabilidades da equipe." />
      <div className="space-y-5">
        <BackButton to="/admin" label="Voltar ao Dashboard" />

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <p className="text-sm text-slate-500">{cargos.length} cargo{cargos.length !== 1 ? 's' : ''} cadastrado{cargos.length !== 1 ? 's' : ''}</p>
          <button onClick={() => setModal({ tipo: 'criar' })} className={btnPrimary}>
            <Plus size={16} /> Novo Cargo
          </button>
        </div>

        {erro && <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-xs font-medium">{erro}</div>}

        {loading ? (
          <div className="flex justify-center py-20"><Spinner /></div>
        ) : cargos.length === 0 ? (
          <Card className="text-center py-16">
            <Briefcase size={40} className="mx-auto mb-4 text-slate-300" />
            <p className="text-slate-500 font-semibold text-sm">Nenhum cargo cadastrado</p>
            <p className="text-xs text-slate-400 mt-2">Crie cargos personalizados para organizar a equipe.</p>
          </Card>
        ) : (
          <div className="space-y-6">
            {grupos.map(grupo => (
              <section key={grupo.key} aria-labelledby={`cargo-grupo-${grupo.key}`}>
                <div className="mb-3 flex items-center gap-3">
                  <span className="inline-flex size-7 flex-shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    {grupo.icon}
                  </span>
                  <h2 id={`cargo-grupo-${grupo.key}`} className="text-xs font-bold uppercase tracking-widest text-primary">
                    {grupo.label}
                    <span className="ml-2 font-normal normal-case tracking-normal text-slate-400">
                      {grupo.items.length} cargo{grupo.items.length !== 1 ? 's' : ''}
                    </span>
                  </h2>
                  <div className="h-px flex-1 bg-primary/15" />
                </div>

                <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
                  {grupo.items.map(cargo => (
                    <Card key={cargo.id} className="p-5 border-primary/20 hover:-translate-y-0.5 hover:shadow-md transition-all">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex items-center gap-4 min-w-0">
                          <div
                            className="size-11 rounded-xl flex items-center justify-center text-white font-bold text-sm flex-shrink-0"
                            style={{ backgroundColor: primaria }}
                          >
                            {cargo.nome.charAt(0).toUpperCase()}
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <p className="font-semibold text-sm text-slate-900">{cargo.nome}</p>
                              {cargo.isProtegido && (
                                <StatusPill tone="amber">
                                  <Shield size={11} /> Protegido
                                </StatusPill>
                              )}
                            </div>
                            <p className="text-xs text-slate-500 mt-0.5 truncate">{cargo.descricao || 'Sem descrição'}</p>
                            <div className="flex flex-wrap gap-2 mt-2">
                              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-slate-600 text-white">
                                {cargo._count.funcionarios} funcionário{cargo._count.funcionarios !== 1 ? 's' : ''}
                              </span>
                            </div>
                          </div>
                        </div>
                        {!cargo.isProtegido && (
                          <div className="flex items-center gap-2 flex-shrink-0">
                            <button onClick={() => setModal({ tipo: 'editar', cargo })} className="size-8 flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors" aria-label={`Editar ${cargo.nome}`}>
                              <Pencil size={14} />
                            </button>
                            <button onClick={() => handleDelete(cargo)} className="size-8 flex items-center justify-center rounded-lg text-red-500/70 hover:text-red-600 hover:bg-red-50 transition-colors" aria-label={`Remover ${cargo.nome}`}>
                              <Trash2 size={14} />
                            </button>
                          </div>
                        )}
                      </div>
                    </Card>
                  ))}
                </div>
              </section>
            ))}
          </div>
        )}
      </div>

      {modal && <CargoModal tipo={modal.tipo} cargo={modal.cargo} primaria={primaria} onClose={() => setModal(null)} onSaved={carregar} />}
    </AppShell>
  );
}

function CargoModal({ tipo, cargo, primaria, onClose, onSaved }: {
  tipo: 'criar' | 'editar'; cargo?: Cargo; primaria: string;
  onClose: () => void; onSaved: () => void;
}) {
  const [nome, setNome] = useState(cargo?.nome || '');
  const [descricao, setDescricao] = useState(cargo?.descricao || '');
  const [saving, setSaving] = useState(false);
  const [erro, setErro] = useState('');

  const salvar = async () => {
    setErro('');
    if (nome.length < 2) { setErro('Nome deve ter ao menos 2 caracteres.'); return; }
    try {
      setSaving(true);
      const payload = { nome, descricao: descricao || null };
      if (tipo === 'criar') {
        await api.post('/admin/cargos', payload);
      } else {
        await api.patch(`/admin/cargos/${cargo!.id}`, payload);
      }
      onSaved();
      onClose();
    } catch (err: unknown) {
      setErro((err as { response?: { data?: { mensagem?: string } } })?.response?.data?.mensagem || 'Erro ao salvar cargo.');
    } finally { setSaving(false); }
  };

  return (
    <Modal title={tipo === 'criar' ? 'Novo Cargo' : 'Editar Cargo'} onClose={onClose}>
      <div className="p-6 space-y-4">
        {erro && <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-xs font-medium">{erro}</div>}
        <div>
          <label className={labelCls}>Nome do Cargo</label>
          <input value={nome} onChange={e => setNome(e.target.value)} className={inputCls} placeholder="Ex: Professor" />
        </div>
        <div>
          <label className={labelCls}>Descrição</label>
          <textarea value={descricao} onChange={e => setDescricao(e.target.value)} rows={2} className={`${inputCls} resize-none`} />
        </div>
        <button onClick={salvar} disabled={saving} className={`${btnPrimary} w-full`} style={{ backgroundColor: primaria }}>
          {saving ? <Spinner className="size-4" /> : <Save size={14} />}
          {tipo === 'criar' ? 'Criar Cargo' : 'Salvar'}
        </button>
      </div>
    </Modal>
  );
}
