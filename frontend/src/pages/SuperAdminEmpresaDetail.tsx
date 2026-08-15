import { useState, useEffect, useCallback } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import api from '../services/api';
import BrandMark from '../components/BrandMark';
import { ArrowLeft, Save, UserPlus, X, ToggleLeft, ToggleRight, Trash2, AlertTriangle, RotateCcw, Skull } from 'lucide-react';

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
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="w-full max-w-md bg-[#161616] rounded-2xl border border-white/10 shadow-2xl">
        <div className="flex items-center justify-between p-6 border-b border-white/5">
          <h2 className="font-black text-base uppercase tracking-widest">Novo Administrador</h2>
          <button onClick={onClose} className="text-slate-500 hover:text-white transition-colors"><X size={20} /></button>
        </div>
        <div className="p-6 space-y-4">
          {erro && <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-xs font-bold">{erro}</div>}
          {[
            { id: 'nome', label: 'Nome Completo', placeholder: 'João da Silva', type: 'text', val: nome, set: setNome },
            { id: 'email', label: 'E-mail', placeholder: 'joao@escola.com.br', type: 'email', val: email, set: setEmail },
            { id: 'cpf', label: 'CPF (só números)', placeholder: '00000000000', type: 'text', val: cpf, set: setCpf },
            { id: 'senha', label: 'Senha Inicial', placeholder: 'Mínimo 8 caracteres', type: 'password', val: senha, set: setSenha },
          ].map(({ id, label, placeholder, type, val, set }) => (
            <div key={id}>
              <label className="block text-[9px] font-black text-slate-500 uppercase tracking-widest mb-1.5">{label}</label>
              <input
                value={val}
                onChange={e => {
                  const v = id === 'cpf' ? e.target.value.replace(/\D/g, '').slice(0, 11) : e.target.value;
                  set(v);
                }}
                type={type}
                placeholder={placeholder}
                className="w-full px-4 py-3 bg-[#0a0a0a] border border-white/10 rounded-xl text-sm text-white placeholder:text-slate-700 outline-none transition-all"
                onFocus={(e) => { e.target.style.borderColor = 'var(--color-primary-ring)'; }}
                onBlur={(e) => { e.target.style.borderColor = 'rgba(255,255,255,0.1)'; }}
              />
            </div>
          ))}
          <button
            onClick={criar}
            disabled={loading}
            className="w-full py-4 text-black font-black uppercase tracking-widest text-sm rounded-xl hover:brightness-110 transition-all active:scale-[0.98] disabled:opacity-60 flex items-center justify-center gap-2 mt-2"
            style={{ backgroundColor: 'var(--color-primary)' }}
          >
            {loading ? (
              <div className="w-5 h-5 border-2 border-black border-t-transparent rounded-full animate-spin" />
            ) : (
              <><UserPlus size={16} /> Criar Administrador</>
            )}
          </button>
        </div>
      </div>
    </div>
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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="w-full max-w-sm bg-[#161616] rounded-2xl border border-white/10 shadow-2xl">
        <div className="flex items-center justify-between p-6 border-b border-white/5">
          <h2 className="font-black text-sm uppercase tracking-widest">Editar Admin</h2>
          <button onClick={onClose} className="text-slate-500 hover:text-white"><X size={20} /></button>
        </div>
        <div className="p-6 space-y-4">
          <p className="text-xs text-slate-400 font-bold">{admin.nome}</p>
          {erro && <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-xs font-bold">{erro}</div>}
          <input
            value={email}
            onChange={e => setEmail(e.target.value)}
            type="email"
            placeholder="E-mail"
            className="w-full px-4 py-3 bg-[#0a0a0a] border border-white/10 rounded-xl text-sm text-white placeholder:text-slate-700 outline-none"
            onFocus={(e) => { e.target.style.borderColor = 'var(--color-primary-ring)'; }}
            onBlur={(e) => { e.target.style.borderColor = 'rgba(255,255,255,0.1)'; }}
          />
          <button
            onClick={salvar}
            disabled={loading}
            className="w-full py-3.5 text-black font-black uppercase tracking-widest text-sm rounded-xl hover:brightness-110 disabled:opacity-60 flex items-center justify-center gap-2"
            style={{ backgroundColor: 'var(--color-primary)' }}
          >
            {loading ? <div className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin" /> : <><Save size={14} /> Salvar</>}
          </button>
        </div>
      </div>
    </div>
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
      };
      const adm = d.admins as AdminItem[];
      setEmpresa(emp);
      setAdmins(adm);
      setEditNome(emp.nome);
      setEditSlug(emp.slug);
    } catch {
      setErro('Erro ao carregar dados da empresa.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => { carregar(); }, [carregar]);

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

  const cor = empresa?.corPrimaria || 'var(--color-primary)';

  if (loading) {
    return (
      <div className="min-h-screen bg-[radial-gradient(circle_at_top,rgba(30,79,214,0.16),transparent_28%),linear-gradient(180deg,#06101d_0%,#0a1427_100%)] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (erro && !empresa) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] flex flex-col items-center justify-center gap-4 p-4">
        <p className="text-red-400 font-black text-sm">{erro}</p>
        <button
          onClick={() => navigate('/super')}
          className="px-5 py-3 text-black rounded-xl text-xs font-black uppercase tracking-widest"
          style={{ backgroundColor: 'var(--color-primary)' }}
        >
          Voltar
        </button>
      </div>
    );
  }

  if (!empresa) return null;

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,rgba(30,79,214,0.16),transparent_28%),linear-gradient(180deg,#06101d_0%,#0a1427_100%)] text-white pb-12">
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
      {showDeleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="w-full max-w-sm bg-[#161616] rounded-2xl border border-white/10 shadow-2xl p-6 text-center space-y-4">
            <AlertTriangle size={40} className="mx-auto text-red-400" />
            <h2 className="font-black text-lg uppercase tracking-widest">Desativar Empresa?</h2>
            <p className="text-sm text-slate-400">
              A empresa <strong className="text-white">{empresa.nome}</strong> será desativada.
              Todos os colaboradores perderão acesso.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowDeleteConfirm(false)}
                className="flex-1 py-3 rounded-xl text-xs font-black uppercase tracking-widest bg-white/5 border border-white/10 hover:bg-white/10 transition-all"
              >
                Cancelar
              </button>
              <button
                onClick={desativarEmpresa}
                disabled={deleteLoading}
                className="flex-1 py-3 rounded-xl text-xs font-black uppercase tracking-widest bg-red-500 text-white hover:brightness-110 transition-all disabled:opacity-60 flex items-center justify-center gap-2"
              >
                {deleteLoading ? (
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <><Trash2 size={14} /> Desativar</>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Hard Delete Confirmation */}
      {showHardDeleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="w-full max-w-sm bg-[#161616] rounded-2xl border border-red-500/20 shadow-2xl p-6 text-center space-y-4">
            <Skull size={40} className="mx-auto text-red-400" />
            <h2 className="font-black text-lg uppercase tracking-widest text-red-400">Excluir Permanentemente?</h2>
            <p className="text-sm text-slate-400">
              <strong className="text-red-400">Esta ação é irreversível.</strong>
              Todos os dados de <strong className="text-white">{empresa.nome}</strong> serão
              excluídos permanentemente: colaboradores, registros de ponto, cursos, turmas,
              aulas, configurações. Não será possível recuperar.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowHardDeleteConfirm(false)}
                className="flex-1 py-3 rounded-xl text-xs font-black uppercase tracking-widest bg-white/5 border border-white/10 hover:bg-white/10 transition-all"
              >
                Cancelar
              </button>
              <button
                onClick={excluirEmpresa}
                disabled={hardDeleteLoading}
                className="flex-1 py-3 rounded-xl text-xs font-black uppercase tracking-widest bg-red-500 text-white hover:brightness-110 transition-all disabled:opacity-60 flex items-center justify-center gap-2"
              >
                {hardDeleteLoading ? (
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <><Skull size={14} /> Excluir Tudo</>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <header className="sticky top-0 z-40 bg-[#101b33]/90 backdrop-blur border-b border-white/10 px-4 py-4">
        <div className="max-w-2xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button onClick={() => navigate('/super')} className="text-primary hover:scale-110 transition-transform">
              <ArrowLeft size={22} />
            </button>
            <BrandMark variant="horizontal" tone="dark" className="h-5" />
          </div>
          <span
            className={`px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-widest border ${
              empresa.ativo
                ? 'text-primary border-primary'
                : 'bg-red-500/10 border-red-500/20 text-red-400'
            }`}
            style={empresa.ativo ? {
              backgroundColor: 'var(--color-primary-bg)',
              borderColor: 'var(--color-primary-border)',
            } : {}}
          >
            {empresa.ativo ? 'Ativo' : 'Inativo'}
          </span>
        </div>
      </header>

      <main className="max-w-2xl mx-auto p-4 pt-6 space-y-6">
        {erro && (
          <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-xs font-bold">
            {erro}
          </div>
        )}

        {/* Dados da Empresa */}
        <div className="bg-[#161616] rounded-2xl border border-white/5 p-6 space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-black uppercase tracking-widest text-slate-400">Dados da Empresa</h2>
            {!editing ? (
              <button
                onClick={() => setEditing(true)}
                className="text-[9px] font-black uppercase tracking-widest text-primary hover:underline"
              >
                Editar
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  onClick={() => { setEditing(false); setEditNome(empresa.nome); setEditSlug(empresa.slug); }}
                  className="px-3 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-widest bg-white/5 border border-white/10 hover:bg-white/10 transition-all text-slate-400"
                >
                  Cancelar
                </button>
                <button
                  onClick={salvarDados}
                  disabled={saveLoading}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-widest text-black hover:brightness-110 transition-all disabled:opacity-60"
                  style={{ backgroundColor: 'var(--color-primary)' }}
                >
                  {saveLoading ? (
                    <div className="w-3 h-3 border-2 border-black border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <><Save size={11} /> Salvar</>
                  )}
                </button>
              </div>
            )}
          </div>

          {/* Logo + Nome preview */}
          <div className="flex items-center gap-3 pb-4 border-b border-white/5">
            {empresa.logoUrl ? (
              <img src={empresa.logoUrl} alt="" className="h-10 rounded-lg object-contain"
                onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = 'none'; }}
              />
            ) : (
              <div className="size-10 rounded-lg flex items-center justify-center text-black font-black text-xs flex-shrink-0"
                style={{ backgroundColor: cor }}>
                {empresa.nome.split(' ').map(n => n[0]).slice(0, 2).join('')}
              </div>
            )}
            <div>
              <p className="font-black text-sm">{empresa.nome}</p>
              <p className="text-[10px] font-mono text-slate-600">{empresa.slug}</p>
            </div>
          </div>

          {/* Editable fields */}
          <div className="space-y-4">
            <div>
              <label className="block text-[9px] font-black text-slate-500 uppercase tracking-widest mb-1.5">Nome</label>
              <input
                value={editNome}
                onChange={e => setEditNome(e.target.value)}
                disabled={!editing}
                className="w-full px-4 py-3 bg-[#0a0a0a] border border-white/10 rounded-xl text-sm text-white placeholder:text-slate-700 outline-none transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                onFocus={(e) => { e.target.style.borderColor = 'var(--color-primary-ring)'; }}
                onBlur={(e) => { e.target.style.borderColor = 'rgba(255,255,255,0.1)'; }}
              />
            </div>
            <div>
              <label className="block text-[9px] font-black text-slate-500 uppercase tracking-widest mb-1.5">Slug</label>
              <input
                value={editSlug}
                onChange={e => setEditSlug(e.target.value)}
                disabled={!editing}
                className="w-full px-4 py-3 bg-[#0a0a0a] border border-white/10 rounded-xl text-sm text-white placeholder:text-slate-700 outline-none transition-all font-mono disabled:opacity-50 disabled:cursor-not-allowed"
                onFocus={(e) => { e.target.style.borderColor = 'var(--color-primary-ring)'; }}
                onBlur={(e) => { e.target.style.borderColor = 'rgba(255,255,255,0.1)'; }}
              />
            </div>
          </div>

          {/* Info fields (read-only) */}
          {empresa.corPrimaria && (
            <div className="flex items-center gap-3 pt-3 border-t border-white/5">
              <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Cor:</span>
              <div className="size-6 rounded-md border border-white/10" style={{ backgroundColor: empresa.corPrimaria }} />
              <span className="font-mono text-[10px] text-slate-400">{empresa.corPrimaria}</span>
            </div>
          )}

          <div className="grid grid-cols-2 gap-4 text-xs pt-2">
            <div>
              <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest block">Carga Horária</span>
              <span className="font-bold">{Math.floor(empresa.cargaHorariaDiaria / 60)}h{empresa.cargaHorariaDiaria % 60 > 0 ? (empresa.cargaHorariaDiaria % 60).toString().padStart(2, '0') : '00'}</span>
            </div>
            <div>
              <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest block">Almoço Máx</span>
              <span className="font-bold">{empresa.tempoAlmocoMaximo === 0 ? 'Sem pausa' : `${empresa.tempoAlmocoMaximo}min`}</span>
            </div>
            <div>
              <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest block">Fuso Horário</span>
              <span className="font-bold">{empresa.fusoHorario}</span>
            </div>
            <div>
              <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest block">ID</span>
              <span className="font-mono text-[10px] text-slate-500">{empresa.id}</span>
            </div>
          </div>
        </div>

        {/* Administradores */}
        <div className="bg-[#161616] rounded-2xl border border-white/5 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-black uppercase tracking-widest text-slate-400">Administradores</h2>
            <button
              onClick={() => setShowNewAdmin(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-widest text-black hover:brightness-110 transition-all"
              style={{ backgroundColor: 'var(--color-primary)' }}
            >
              <UserPlus size={11} /> Novo Admin
            </button>
          </div>

          {admins.length === 0 ? (
            <p className="text-xs text-slate-600 text-center py-6 font-bold">
              Nenhum administrador cadastrado.
            </p>
          ) : (
            <div className="space-y-3">
              {admins.map(admin => (
                <div
                  key={admin.id}
                  className={`bg-[#0a0a0a] rounded-xl border p-4 ${admin.ativo ? 'border-white/5' : 'border-white/5 opacity-60'}`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div
                        className="size-9 rounded-full flex items-center justify-center text-xs font-black text-black flex-shrink-0"
                        style={{ backgroundColor: admin.ativo ? cor : '#4a4a4a' }}
                      >
                        {admin.nome.split(' ').map(n => n[0]).slice(0, 2).join('')}
                      </div>
                      <div>
                        <p className="font-bold text-sm">{admin.nome}</p>
                        <p className="text-[10px] text-slate-500">{admin.email}</p>
                      </div>
                    </div>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[8px] font-black uppercase tracking-widest border ${
                        admin.ativo
                          ? 'text-primary border-primary'
                          : 'bg-red-500/10 border-red-500/20 text-red-400'
                      }`}
                      style={admin.ativo ? {
                        backgroundColor: 'var(--color-primary-bg)',
                        borderColor: 'var(--color-primary-border)',
                      } : {}}
                    >
                      {admin.ativo ? 'Ativo' : 'Inativo'}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 mt-3 pt-3 border-t border-white/5">
                    <button
                      onClick={() => setEditAdminTarget(admin)}
                      className="flex items-center gap-1.5 px-3 py-1.5 bg-white/5 border border-white/5 rounded-lg text-[8px] font-black uppercase tracking-widest hover:bg-white/10 transition-all"
                    >
                      <Save size={10} /> Editar
                    </button>
                    <button
                      onClick={() => toggleAdminAtivo(admin)}
                      className={`flex items-center gap-1.5 px-3 py-1.5 border rounded-lg text-[8px] font-black uppercase tracking-widest transition-all ${
                        admin.ativo
                          ? 'bg-red-500/10 border-red-500/20 text-red-400 hover:bg-red-500/20'
                          : ''
                      }`}
                      style={!admin.ativo ? {
                        backgroundColor: 'var(--color-primary-bg)',
                        borderColor: 'var(--color-primary-border)',
                        color: 'var(--color-primary)',
                      } : {}}
                    >
                      {admin.ativo ? <><ToggleLeft size={10} /> Desativar</> : <><ToggleRight size={10} /> Ativar</>}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Danger Zone */}
        <div className="bg-[#161616] rounded-2xl border border-red-500/10 p-6 space-y-4">
          <h2 className="text-sm font-black uppercase tracking-widest text-red-400 flex items-center gap-2">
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
                className="flex items-center gap-2 px-5 py-3 bg-red-500/10 border border-red-500/20 rounded-xl text-[10px] font-black uppercase tracking-widest text-red-400 hover:bg-red-500/20 transition-all"
              >
                <Trash2 size={14} /> Desativar Empresa
              </button>
            ) : (
              <button
                onClick={reativarEmpresa}
                className="flex items-center gap-2 px-5 py-3 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-[10px] font-black uppercase tracking-widest text-emerald-400 hover:bg-emerald-500/20 transition-all"
              >
                <RotateCcw size={14} /> Reativar Empresa
              </button>
            )}
            <button
              onClick={() => setShowHardDeleteConfirm(true)}
              className="flex items-center gap-2 px-5 py-3 bg-red-500/10 border border-red-500/20 rounded-xl text-[10px] font-black uppercase tracking-widest text-red-400 hover:bg-red-500/20 transition-all"
            >
              <Skull size={14} /> Excluir Permanentemente
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
