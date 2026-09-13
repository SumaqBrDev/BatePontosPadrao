import { useState, useEffect, useCallback } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../contexts/useAuth';
import api from '../services/api';
import AppShell from '../components/AppShell';
import { BackButton, Card, Modal, StatusPill, Spinner, inputCls, labelCls, btnPrimary, btnOutline, btnDanger } from '../components/ui';
import { Save, UserPlus, ToggleLeft, ToggleRight, Trash2, AlertTriangle, RotateCcw, Skull, Pencil } from 'lucide-react';

interface AdminItem {
  id: string;
  nome: string;
  email: string;
  tipo: string;
  ativo: boolean;
}

interface EmpresaFull {
  id: string;
  nome: string;
  slug: string;
  ativo: boolean;
  logoUrl: string | null;
  corPrimaria: string | null;
  cargaHorariaDiaria: number;
  tempoAlmocoMaximo: number;
  fusoHorario: string;
  billingMode: 'stripe' | 'free_forever';
  gracePeriodEndsAt: string | null;
}

// --- Modal Novo Admin ---
function ModalNovoAdmin({ empresaId, onClose, onSaved }: { empresaId: string; onClose: () => void; onSaved: () => void }) {
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [cpf, setCpf] = useState('');
  const [senha, setSenha] = useState('');
  const [loading, setLoading] = useState(false);
  const [erro, setErro] = useState('');

  const validar = (): boolean => {
    if (nome.length < 3) { setErro('Nome deve ter ao menos 3 caracteres.'); return false; }
    if (!email.includes('@')) { setErro('E-mail inválido.'); return false; }
    if (cpf.length !== 11 || !/^\d+$/.test(cpf)) { setErro('CPF deve ter 11 dígitos.'); return false; }
    if (senha.length < 8) { setErro('Senha deve ter ao menos 8 caracteres.'); return false; }
    return true;
  };

  const criar = async () => {
    if (!validar()) return;
    try {
      setErro('');
      setLoading(true);
      await api.post(`/super/empresas/${empresaId}/admins`, { nome, email, cpf, senha });
      onSaved();
      onClose();
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { mensagem?: string } } })?.response?.data?.mensagem;
      setErro(msg || 'Erro ao criar administrador.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal title="Novo Administrador" onClose={onClose}>
      <div className="p-6 space-y-4">
        {erro && <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-xs font-medium">{erro}</div>}
        {[
          { id: 'nome', label: 'Nome Completo', placeholder: 'João da Silva', type: 'text', val: nome, set: setNome },
          { id: 'email', label: 'E-mail', placeholder: 'joao@escola.com.br', type: 'email', val: email, set: setEmail },
          { id: 'cpf', label: 'CPF (só números)', placeholder: '00000000000', type: 'text', val: cpf, set: setCpf },
          { id: 'senha', label: 'Senha Inicial', placeholder: 'Mínimo 8 caracteres', type: 'password', val: senha, set: setSenha },
        ].map(({ id, label, placeholder, type, val, set }) => (
          <div key={id}>
            <label className={labelCls}>{label}</label>
            <input
              value={val}
              onChange={e => {
                const v = id === 'cpf' ? e.target.value.replace(/\D/g, '').slice(0, 11) : e.target.value;
                set(v);
              }}
              type={type}
              placeholder={placeholder}
              className={inputCls}
            />
          </div>
        ))}
        <button
          onClick={criar}
          disabled={loading}
          className={`${btnPrimary} w-full`}
        >
          {loading ? (
            <span className="size-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
          ) : (
            <><UserPlus size={16} /> Criar Administrador</>
          )}
        </button>
      </div>
    </Modal>
  );
}

// --- Modal Editar Admin ---
function ModalEditarAdmin({ admin, empresaId, onClose, onSaved }: { admin: AdminItem; empresaId: string; onClose: () => void; onSaved: () => void }) {
  const [email, setEmail] = useState(admin.email);
  const [loading, setLoading] = useState(false);
  const [erro, setErro] = useState('');

  const salvar = async () => {
    if (!email.includes('@')) { setErro('E-mail inválido.'); return; }
    try {
      setErro('');
      setLoading(true);
      await api.patch(`/super/empresas/${empresaId}/admins/${admin.id}`, { email });
      onSaved();
      onClose();
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { mensagem?: string } } })?.response?.data?.mensagem;
      setErro(msg || 'Erro ao atualizar administrador.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal title="Editar Admin" onClose={onClose} maxWidth="max-w-sm">
      <div className="p-6 space-y-4">
        <p className="text-sm font-medium text-slate-700">{admin.nome}</p>
        {erro && <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-xs font-medium">{erro}</div>}
        <input
          value={email}
          onChange={e => setEmail(e.target.value)}
          type="email"
          placeholder="E-mail"
          className={inputCls}
        />
        <button
          onClick={salvar}
          disabled={loading}
          className={`${btnPrimary} w-full`}
        >
          {loading ? <span className="size-4 border-2 border-current border-t-transparent rounded-full animate-spin" /> : <><Save size={14} /> Salvar</>}
        </button>
      </div>
    </Modal>
  );
}

// --- Página Principal ---
export default function SuperAdminEmpresaDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  useAuth();

  const [empresa, setEmpresa] = useState<EmpresaFull | null>(null);
  const [admins, setAdmins] = useState<AdminItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [erro, setErro] = useState('');

  // Edit nome/slug
  const [editNome, setEditNome] = useState('');
  const [editSlug, setEditSlug] = useState('');
  const [editing, setEditing] = useState(false);
  const [saveLoading, setSaveLoading] = useState(false);
  const [billingMode, setBillingMode] = useState<'stripe' | 'free_forever'>('stripe');
  const [billingLoading, setBillingLoading] = useState(false);

  // Modals
  const [showNewAdmin, setShowNewAdmin] = useState(false);
  const [editAdminTarget, setEditAdminTarget] = useState<AdminItem | null>(null);

  // Delete confirmation
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);

  // Hard delete confirmation
  const [showHardDeleteConfirm, setShowHardDeleteConfirm] = useState(false);
  const [hardDeleteLoading, setHardDeleteLoading] = useState(false);

  const carregar = useCallback(async () => {
    if (!id) return;
    try {
      setErro('');
      setLoading(true);
      const { data } = await api.get(`/super/empresas/${id}`);
      const d = data.dados;
      const emp: EmpresaFull = {
        id: d.id,
        nome: d.nome,
        slug: d.slug,
        ativo: d.ativo,
        logoUrl: d.logoUrl,
        corPrimaria: d.corPrimaria,
        cargaHorariaDiaria: d.configuracoes?.cargaHorariaDiaria ?? 480,
        tempoAlmocoMaximo: d.configuracoes?.tempoAlmocoMaximo ?? 60,
        fusoHorario: d.configuracoes?.fusoHorario ?? 'America/Sao_Paulo',
        billingMode: d.billingMode ?? 'stripe',
        gracePeriodEndsAt: d.gracePeriodEndsAt ?? null,
      };
      const adm = d.admins as AdminItem[];
      setEmpresa(emp);
      setAdmins(adm);
      setEditNome(emp.nome);
      setEditSlug(emp.slug);
      setBillingMode(emp.billingMode);
    } catch {
      setErro('Erro ao carregar dados da empresa.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => { carregar(); }, [carregar]);

  const handleCancelEdits = () => {
    if (!empresa) return;
    setEditing(false);
    setEditNome(empresa.nome);
    setEditSlug(empresa.slug);
    setBillingMode(empresa.billingMode);
    setErro('');
  };

  const salvarAlteracoesVisiveis = async () => {
    if (editing) await salvarDados();
    if (empresa && billingMode !== empresa.billingMode) await salvarBillingMode();
  };

  const salvarDados = async () => {
    if (!id || !empresa) return;
    try {
      setErro('');
      setSaveLoading(true);
      await api.patch(`/super/empresas/${id}`, {
        nome: editNome.trim(),
        slug: editSlug.trim(),
      });
      setEmpresa(prev => prev ? { ...prev, nome: editNome.trim(), slug: editSlug.trim() } : prev);
      setEditing(false);
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { mensagem?: string } } })?.response?.data?.mensagem;
      setErro(msg || 'Erro ao salvar dados.');
    } finally {
      setSaveLoading(false);
    }
  };

  const salvarBillingMode = async () => {
    if (!id) return;
    try {
      setErro('');
      setBillingLoading(true);
      await api.patch(`/super/empresas/${id}/billing-mode`, { billingMode });
      await carregar();
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { mensagem?: string } } })?.response?.data?.mensagem;
      setErro(msg || 'Erro ao atualizar modo de faturamento.');
    } finally {
      setBillingLoading(false);
    }
  };

  const toggleAdminAtivo = async (admin: AdminItem) => {
    if (!id) return;
    try {
      await api.patch(`/super/empresas/${id}/admins/${admin.id}`, { ativo: !admin.ativo });
      carregar();
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { mensagem?: string } } })?.response?.data?.mensagem;
      setErro(msg || 'Erro ao alterar status do administrador.');
    }
  };

  const desativarEmpresa = async () => {
    if (!id) return;
    try {
      setErro('');
      setDeleteLoading(true);
      await api.delete(`/super/empresas/${id}`);
      navigate('/super');
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { mensagem?: string } } })?.response?.data?.mensagem;
      setErro(msg || 'Erro ao desativar empresa.');
      setShowDeleteConfirm(false);
    } finally {
      setDeleteLoading(false);
    }
  };

  const reativarEmpresa = async () => {
    if (!id) return;
    try {
      setErro('');
      await api.patch(`/super/empresas/${id}`, { ativo: true });
      carregar();
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { mensagem?: string } } })?.response?.data?.mensagem;
      setErro(msg || 'Erro ao reativar empresa.');
    }
  };

  const excluirEmpresa = async () => {
    if (!id) return;
    try {
      setErro('');
      setHardDeleteLoading(true);
      await api.delete(`/super/empresas/${id}/permanente`);
      navigate('/super');
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { mensagem?: string } } })?.response?.data?.mensagem;
      setErro(msg || 'Erro ao excluir empresa.');
      setShowHardDeleteConfirm(false);
    } finally {
      setHardDeleteLoading(false);
    }
  };

  const cor = empresa?.corPrimaria || '#1e4fd6';

  return (
    <AppShell title={empresa?.nome || 'Detalhes da Empresa'} subtitle="Dados, administradores e ciclo de vida">
      {/* Modals */}
      {showNewAdmin && id && (
        <ModalNovoAdmin empresaId={id} onClose={() => setShowNewAdmin(false)} onSaved={carregar} />
      )}
      {editAdminTarget && id && (
        <ModalEditarAdmin
          admin={editAdminTarget}
          empresaId={id}
          onClose={() => setEditAdminTarget(null)}
          onSaved={carregar}
        />
      )}

      {/* Delete Confirmation */}
      {showDeleteConfirm && empresa && (
        <Modal title="Desativar Empresa?" onClose={() => setShowDeleteConfirm(false)} maxWidth="max-w-sm">
          <div className="p-6 text-center space-y-4">
            <AlertTriangle size={40} className="mx-auto text-red-500" />
            <p className="text-sm text-slate-500">
              A empresa <strong className="text-slate-900">{empresa.nome}</strong> será desativada.
              Todos os colaboradores perderão acesso.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowDeleteConfirm(false)}
                className={`${btnOutline} flex-1`}
              >
                Cancelar
              </button>
              <button
                onClick={desativarEmpresa}
                disabled={deleteLoading}
                className={`${btnDanger} flex-1`}
              >
                {deleteLoading ? (
                  <span className="size-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <><Trash2 size={14} /> Desativar</>
                )}
              </button>
            </div>
          </div>
        </Modal>
      )}

      {/* Hard Delete Confirmation */}
      {showHardDeleteConfirm && empresa && (
        <Modal title="Excluir Permanentemente?" onClose={() => setShowHardDeleteConfirm(false)} maxWidth="max-w-sm">
          <div className="p-6 text-center space-y-4">
            <Skull size={40} className="mx-auto text-red-500" />
            <p className="text-sm text-slate-500">
              <strong className="text-red-600">Esta ação é irreversível.</strong>
              Todos os dados de <strong className="text-slate-900">{empresa.nome}</strong> serão
              excluídos permanentemente: colaboradores, registros de ponto, cursos, turmas,
              aulas, configurações. Não será possível recuperar.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowHardDeleteConfirm(false)}
                className={`${btnOutline} flex-1`}
              >
                Cancelar
              </button>
              <button
                onClick={excluirEmpresa}
                disabled={hardDeleteLoading}
                className={`${btnDanger} flex-1`}
              >
                {hardDeleteLoading ? (
                  <span className="size-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <><Skull size={14} /> Excluir Tudo</>
                )}
              </button>
            </div>
          </div>
        </Modal>
      )}

      <div className="max-w-2xl space-y-6 pb-24">
        <BackButton to="/super" label="Voltar às Empresas" />

        {loading ? (
          <div className="flex justify-center py-20"><Spinner /></div>
        ) : erro && !empresa ? (
          <Card className="p-8 text-center space-y-4">
            <p className="text-red-600 font-semibold text-sm">{erro}</p>
            <button
              onClick={() => navigate('/super')}
              className={btnPrimary}
            >
              Voltar
            </button>
          </Card>
        ) : !empresa ? null : (
          <>
            {erro && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-xs font-medium">{erro}</div>
            )}

            {/* Dados da Empresa */}
            <Card className="p-6 space-y-5">
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-sm font-semibold text-slate-900">Dados da Empresa</h2>
                <StatusPill tone={empresa.ativo ? 'green' : 'red'} dot>
                  {empresa.ativo ? 'Ativo' : 'Inativo'}
                </StatusPill>
              </div>

              {/* Logo + Nome preview */}
              <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
                {empresa.logoUrl ? (
                  <img src={empresa.logoUrl} alt="" className="h-10 rounded-lg object-contain"
                    onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = 'none'; }}
                  />
                ) : (
                  <div className="size-10 rounded-lg flex items-center justify-center text-white font-bold text-xs flex-shrink-0"
                    style={{ backgroundColor: cor }}>
                    {empresa.nome.split(' ').map(n => n[0]).slice(0, 2).join('')}
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-sm text-slate-900 truncate">{empresa.nome}</p>
                  <p className="text-xs font-mono text-slate-400 truncate">{empresa.slug}</p>
                </div>
                {!editing ? (
                  <button
                    onClick={() => setEditing(true)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline"
                  >
                    <Pencil size={13} /> Editar
                  </button>
                ) : (
                  <p className="text-xs font-medium text-primary">Use a barra fixa para cancelar ou salvar.</p>
                )}
              </div>

              {/* Editable fields */}
              <div className="space-y-4">
                <div>
                  <label className={labelCls}>Nome</label>
                  <input
                    value={editNome}
                    onChange={e => setEditNome(e.target.value)}
                    disabled={!editing}
                    className={`${inputCls} disabled:bg-slate-50 disabled:text-slate-500 disabled:cursor-not-allowed`}
                  />
                </div>
                <div>
                  <label className={labelCls}>Slug</label>
                  <input
                    value={editSlug}
                    onChange={e => setEditSlug(e.target.value)}
                    disabled={!editing}
                    className={`${inputCls} font-mono disabled:bg-slate-50 disabled:text-slate-500 disabled:cursor-not-allowed`}
                  />
                </div>
              </div>

              {/* Info fields (read-only) */}
              {empresa.corPrimaria && (
                <div className="flex items-center gap-3 pt-3 border-t border-slate-100">
                  <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Cor:</span>
                  <div className="size-6 rounded-md border border-slate-200" style={{ backgroundColor: empresa.corPrimaria }} />
                  <span className="font-mono text-xs text-slate-500">{empresa.corPrimaria}</span>
                </div>
              )}

              <div className="grid grid-cols-2 gap-4 text-sm pt-2">
                <div>
                  <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block">Carga Horária</span>
                  <span className="font-semibold text-slate-900">{Math.floor(empresa.cargaHorariaDiaria / 60)}h{empresa.cargaHorariaDiaria % 60 > 0 ? (empresa.cargaHorariaDiaria % 60).toString().padStart(2, '0') : '00'}</span>
                </div>
                <div>
                  <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block">Almoço Máx</span>
                  <span className="font-semibold text-slate-900">{empresa.tempoAlmocoMaximo === 0 ? 'Sem pausa' : `${empresa.tempoAlmocoMaximo}min`}</span>
                </div>
                <div>
                  <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block">Fuso Horário</span>
                  <span className="font-semibold text-slate-900">{empresa.fusoHorario}</span>
                </div>
                <div>
                  <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block">ID</span>
                  <span className="font-mono text-xs text-slate-400">{empresa.id}</span>
                </div>
              </div>
            </Card>

            {/* Faturamento */}
            <Card className="p-6 space-y-4">
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-sm font-semibold text-slate-900">Faturamento</h2>
                <StatusPill tone={empresa.billingMode === 'free_forever' ? 'green' : 'amber'} dot>
                  {empresa.billingMode === 'free_forever' ? 'Gratuito permanente' : 'Stripe'}
                </StatusPill>
              </div>

              <div>
                <label className={labelCls}>Modo de faturamento</label>
                <select
                  value={billingMode}
                  onChange={e => setBillingMode(e.target.value as 'stripe' | 'free_forever')}
                  className={inputCls}
                >
                  <option value="stripe">Stripe (pago)</option>
                  <option value="free_forever">Gratuito permanente</option>
                </select>
                <p className="mt-2 text-xs text-slate-500">
                  Ao mudar de gratuito permanente para Stripe, a empresa recebe 7 dias para regularizar.
                  Durante esse prazo admins e colaboradores veem o aviso em cada entrada.
                </p>
              </div>

              {empresa.gracePeriodEndsAt && (
                <div className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-700">
                  Prazo de regularização ativo até{' '}
                  <strong>{new Date(empresa.gracePeriodEndsAt).toLocaleDateString('pt-BR')}</strong>.
                </div>
              )}

              {billingMode !== empresa.billingMode && (
                <p className="text-xs font-medium text-primary">Use a barra fixa para cancelar ou salvar o faturamento.</p>
              )}
            </Card>

            {/* Administradores */}
            <Card className="p-6 space-y-4">
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-sm font-semibold text-slate-900">Administradores</h2>
                <button
                  onClick={() => setShowNewAdmin(true)}
                  className={btnPrimary}
                >
                  <UserPlus size={14} /> Novo Admin
                </button>
              </div>

              {admins.length === 0 ? (
                <p className="text-sm text-slate-500 text-center py-6">
                  Nenhum administrador cadastrado.
                </p>
              ) : (
                <div className="space-y-3">
                  {admins.map(admin => (
                    <div
                      key={admin.id}
                      className={`bg-slate-50 rounded-xl border border-slate-200 p-4 ${admin.ativo ? '' : 'opacity-60'}`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <div
                            className="size-9 rounded-full flex items-center justify-center text-xs font-bold text-white flex-shrink-0"
                            style={{ backgroundColor: admin.ativo ? cor : '#94a3b8' }}
                          >
                            {admin.nome.split(' ').map(n => n[0]).slice(0, 2).join('')}
                          </div>
                          <div className="min-w-0">
                            <p className="font-semibold text-sm text-slate-900 truncate">{admin.nome}</p>
                            <p className="text-xs text-slate-500 truncate">{admin.email}</p>
                          </div>
                        </div>
                        <StatusPill tone={admin.ativo ? 'green' : 'red'} dot>
                          {admin.ativo ? 'Ativo' : 'Inativo'}
                        </StatusPill>
                      </div>

                      <div className="flex items-center gap-2 mt-3 pt-3 border-t border-slate-100">
                        <button
                          onClick={() => setEditAdminTarget(admin)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-slate-600 bg-white border border-slate-300 hover:bg-slate-50 transition-all"
                        >
                          <Save size={12} /> Editar
                        </button>
                        <button
                          onClick={() => toggleAdminAtivo(admin)}
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-all ${
                            admin.ativo
                              ? 'bg-red-50 border-red-200 text-red-600 hover:bg-red-100'
                              : 'bg-primary/10 border-primary/25 text-primary hover:bg-primary/15'
                          }`}
                        >
                          {admin.ativo ? <><ToggleLeft size={12} /> Desativar</> : <><ToggleRight size={12} /> Ativar</>}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </Card>

            {(editing || billingMode !== empresa.billingMode) && (
              <div className="sticky bottom-0 z-20 -mx-4 sm:-mx-6 lg:-mx-8 px-4 sm:px-6 lg:px-8 py-3 bg-white/95 backdrop-blur border-t border-slate-200 flex items-center justify-end gap-3 shadow-[0_-2px_8px_rgba(15,23,42,0.06)]">
                <button
                  type="button"
                  onClick={handleCancelEdits}
                  disabled={saveLoading || billingLoading}
                  className={btnOutline}
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={salvarAlteracoesVisiveis}
                  disabled={saveLoading || billingLoading}
                  className={btnPrimary}
                >
                  {saveLoading || billingLoading ? (
                    <span className="size-3.5 border-2 border-current border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <><Save size={13} /> Salvar</>
                  )}
                </button>
              </div>
            )}

            {/* Danger Zone */}
            <Card className="p-6 space-y-4 border-red-200">
              <h2 className="text-sm font-semibold text-red-600 flex items-center gap-2">
                <AlertTriangle size={16} /> Zona de Perigo
              </h2>
              <p className="text-xs text-slate-500">
                Gerencie o ciclo de vida da empresa: desative para bloquear acesso ou exclua
                permanentemente todos os dados.
              </p>
              <div className="flex flex-wrap gap-3">
                {empresa.ativo ? (
                  <button
                    onClick={() => setShowDeleteConfirm(true)}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-xs font-semibold bg-red-50 border border-red-200 text-red-600 hover:bg-red-100 transition-all"
                  >
                    <Trash2 size={14} /> Desativar Empresa
                  </button>
                ) : (
                  <button
                    onClick={reativarEmpresa}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-xs font-semibold bg-emerald-50 border border-emerald-200 text-emerald-700 hover:bg-emerald-100 transition-all"
                  >
                    <RotateCcw size={14} /> Reativar Empresa
                  </button>
                )}
                <button
                  onClick={() => setShowHardDeleteConfirm(true)}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-xs font-semibold bg-red-50 border border-red-200 text-red-600 hover:bg-red-100 transition-all"
                >
                  <Skull size={14} /> Excluir Permanentemente
                </button>
              </div>
            </Card>
          </>
        )}
      </div>
    </AppShell>
  );
}
