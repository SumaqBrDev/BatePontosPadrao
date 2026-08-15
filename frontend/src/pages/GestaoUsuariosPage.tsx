import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import api from '../services/api';
import BrandMark from '../components/BrandMark';
import { ArrowLeft, UserPlus, X, Search, KeyRound, ToggleLeft, ToggleRight } from 'lucide-react';

interface Usuario {
  id: string;
  nomeCompleto: string;
  cpf: string;
  email: string;
  tipo: 'administrador' | 'colaborador';
  ativo: boolean;
  trocarSenha: boolean;
}

const novoUsuarioSchema = z.object({
  nomeCompleto: z.string().min(3, 'Nome deve ter ao menos 3 caracteres.'),
  cpf: z.string().length(11, 'CPF deve ter 11 dígitos.').regex(/^\d+$/, 'Apenas dígitos.'),
  email: z.string().email('E-mail inválido.'),
  tipo: z.enum(['administrador', 'colaborador']),
  senhaInicial: z.string().min(8, 'Senha inicial deve ter ao menos 8 caracteres.'),
});
type NovoUsuarioForm = z.infer<typeof novoUsuarioSchema>;

// --- Modal de Novo Usuário ---
function ModalNovoUsuario({ onClose, onSaved }: { onClose: () => void; onSaved: () => void }) {
  const [loading, setLoading] = useState(false);
  const [erro, setErro] = useState('');

  const { register, handleSubmit, formState: { errors } } = useForm<NovoUsuarioForm>({
    resolver: zodResolver(novoUsuarioSchema),
    defaultValues: { tipo: 'colaborador' },
  });

  const onSubmit = async (data: NovoUsuarioForm) => {
    try {
      setErro('');
      setLoading(true);
      await api.post('/admin/usuarios', data);
      onSaved();
      onClose();
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { mensagem?: string } } })?.response?.data?.mensagem;
      setErro(msg || 'Erro ao criar usuário.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="w-full max-w-md bg-[#161616] rounded-2xl border border-white/10 shadow-2xl">
        <div className="flex items-center justify-between p-6 border-b border-white/5">
          <h2 className="font-black text-base uppercase tracking-widest">Novo Colaborador</h2>
          <button onClick={onClose} className="text-slate-500 hover:text-white transition-colors"><X size={20} /></button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-4">
          {erro && <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-xs font-bold">{erro}</div>}

          {[
            { id: 'nomeCompleto', label: 'Nome Completo', placeholder: 'João da Silva', type: 'text' },
            { id: 'cpf',         label: 'CPF (só números)', placeholder: '00000000000', type: 'text' },
            { id: 'email',       label: 'E-mail', placeholder: 'joao@escola.com.br', type: 'email' },
            { id: 'senhaInicial',label: 'Senha Inicial', placeholder: 'Mínimo 8 caracteres', type: 'password' },
          ].map(({ id, label, placeholder, type }) => (
            <div key={id}>
              <label className="block text-[9px] font-black text-slate-500 uppercase tracking-widest mb-1.5">{label}</label>
              <input
                {...register(id as keyof NovoUsuarioForm)}
                type={type}
                placeholder={placeholder}
                {...(id === 'cpf' ? {
                  onInput: (e) => {
                    const val = e.currentTarget.value.replace(/\D/g, '').slice(0, 11);
                    e.currentTarget.value = val;
                  }
                } : {})}
                className="w-full px-4 py-3 bg-[#0a0a0a] border border-white/10 rounded-xl text-sm text-white placeholder:text-slate-700 outline-none transition-all"
                onFocus={(e) => { e.target.style.borderColor = 'var(--color-primary-ring)'; }}
                onBlur={(e) => { e.target.style.borderColor = 'rgba(255,255,255,0.1)'; }}
              />
              {errors[id as keyof NovoUsuarioForm] && (
                <p className="mt-1 text-xs text-red-400">{errors[id as keyof NovoUsuarioForm]?.message}</p>
              )}
            </div>
          ))}

          <div>
            <label className="block text-[9px] font-black text-slate-500 uppercase tracking-widest mb-1.5">Perfil</label>
            <select
              {...register('tipo')}
              className="w-full px-4 py-3 bg-[#0a0a0a] border border-white/10 rounded-xl text-sm text-white outline-none transition-all"
              onFocus={(e) => { e.target.style.borderColor = 'var(--color-primary-ring)'; }}
              onBlur={(e) => { e.target.style.borderColor = 'rgba(255,255,255,0.1)'; }}
            >
              <option value="colaborador">Colaborador</option>
              <option value="administrador">Administrador</option>
            </select>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-4 text-black font-black uppercase tracking-widest text-sm rounded-xl hover:brightness-110 transition-all active:scale-[0.98] disabled:opacity-60 flex items-center justify-center gap-2 mt-2"
            style={{ backgroundColor: 'var(--color-primary)' }}
          >
            {loading ? <div className="w-5 h-5 border-2 border-black border-t-transparent rounded-full animate-spin" /> : <><UserPlus size={16} /> Criar Usuário</>}
          </button>
        </form>
      </div>
    </div>
  );
}

const editarUsuarioSchema = z.object({
  nomeCompleto: z.string().min(3, 'Nome deve ter ao menos 3 caracteres.'),
  email: z.string().email('E-mail inválido.'),
  tipo: z.enum(['administrador', 'colaborador']),
});
type EditarUsuarioForm = z.infer<typeof editarUsuarioSchema>;

// --- Modal de Edição de Usuário ---
function ModalEditarUsuario({ usuario, onClose, onSaved }: { usuario: Usuario; onClose: () => void; onSaved: () => void }) {
  const [loading, setLoading] = useState(false);
  const [erro, setErro] = useState('');

  const { register, handleSubmit, formState: { errors } } = useForm<EditarUsuarioForm>({
    resolver: zodResolver(editarUsuarioSchema),
    defaultValues: {
      nomeCompleto: usuario.nomeCompleto,
      email: usuario.email,
      tipo: usuario.tipo,
    },
  });

  const onSubmit = async (data: EditarUsuarioForm) => {
    try {
      setErro('');
      setLoading(true);
      await api.patch(`/admin/usuarios/${usuario.id}`, data);
      onSaved();
      onClose();
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { mensagem?: string } } })?.response?.data?.mensagem;
      setErro(msg || 'Erro al actualizar usuario.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="w-full max-w-md bg-[#161616] rounded-2xl border border-white/10 shadow-2xl">
        <div className="flex items-center justify-between p-6 border-b border-white/5">
          <h2 className="font-black text-base uppercase tracking-widest">Editar Colaborador</h2>
          <button onClick={onClose} className="text-slate-500 hover:text-white transition-colors"><X size={20} /></button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-4">
          {erro && <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-xs font-bold">{erro}</div>}

          <div>
            <label className="block text-[9px] font-black text-slate-500 uppercase tracking-widest mb-1.5">Nome Completo</label>
            <input
              {...register('nomeCompleto')}
              type="text"
              className="w-full px-4 py-3 bg-[#0a0a0a] border border-white/10 rounded-xl text-sm text-white placeholder:text-slate-700 outline-none transition-all"
              onFocus={(e) => { e.target.style.borderColor = 'var(--color-primary-ring)'; }}
              onBlur={(e) => { e.target.style.borderColor = 'rgba(255,255,255,0.1)'; }}
            />
            {errors.nomeCompleto && <p className="mt-1 text-xs text-red-400">{errors.nomeCompleto.message}</p>}
          </div>

          <div>
            <label className="block text-[9px] font-black text-slate-500 uppercase tracking-widest mb-1.5">E-mail</label>
            <input
              {...register('email')}
              type="email"
              className="w-full px-4 py-3 bg-[#0a0a0a] border border-white/10 rounded-xl text-sm text-white placeholder:text-slate-700 outline-none transition-all"
              onFocus={(e) => { e.target.style.borderColor = 'var(--color-primary-ring)'; }}
              onBlur={(e) => { e.target.style.borderColor = 'rgba(255,255,255,0.1)'; }}
            />
            {errors.email && <p className="mt-1 text-xs text-red-400">{errors.email.message}</p>}
          </div>

          <div>
            <label className="block text-[9px] font-black text-slate-500 uppercase tracking-widest mb-1.5">Perfil</label>
            <select
              {...register('tipo')}
              className="w-full px-4 py-3 bg-[#0a0a0a] border border-white/10 rounded-xl text-sm text-white outline-none transition-all"
              onFocus={(e) => { e.target.style.borderColor = 'var(--color-primary-ring)'; }}
              onBlur={(e) => { e.target.style.borderColor = 'rgba(255,255,255,0.1)'; }}
            >
              <option value="colaborador">Colaborador</option>
              <option value="administrador">Administrador</option>
            </select>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-4 text-black font-black uppercase tracking-widest text-sm rounded-xl hover:brightness-110 transition-all active:scale-[0.98] disabled:opacity-60 flex items-center justify-center gap-2 mt-2"
            style={{ backgroundColor: 'var(--color-primary)' }}
          >
            {loading ? <div className="w-5 h-5 border-2 border-black border-t-transparent rounded-full animate-spin" /> : <><UserPlus size={16} /> Salvar Alterações</>}
          </button>
        </form>
      </div>
    </div>
  );
}

// --- Modal de Reset de Senha ---
function ModalResetSenha({ usuario, onClose }: { usuario: Usuario; onClose: () => void }) {
  const [novaSenha, setNovaSenha] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [erro, setErro] = useState('');

  const resetar = async () => {
    if (novaSenha.length < 8) { setErro('Senha deve ter ao menos 8 caracteres.'); return; }
    try {
      setErro('');
      setLoading(true);
      await api.post(`/auth/admin/reset-password/${usuario.id}`, { novaSenha });
      setSuccess(true);
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { mensagem?: string } } })?.response?.data?.mensagem;
      setErro(msg || 'Erro ao redefinir senha.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="w-full max-w-sm bg-[#161616] rounded-2xl border border-white/10 shadow-2xl">
        <div className="flex items-center justify-between p-6 border-b border-white/5">
          <h2 className="font-black text-sm uppercase tracking-widest">Redefinir Senha</h2>
          <button onClick={onClose} className="text-slate-500 hover:text-white"><X size={20} /></button>
        </div>
        <div className="p-6 space-y-4">
          {success ? (
            <div className="text-center space-y-3 py-4">
              <p className="font-black text-sm" style={{ color: 'var(--color-primary)' }}>✅ Senha redefinida com sucesso!</p>
              <p className="text-slate-500 text-xs">{usuario.nomeCompleto} deverá trocar a senha no próximo acesso.</p>
              <button onClick={onClose} className="w-full py-3 text-black font-black rounded-xl text-sm hover:brightness-110"
                style={{ backgroundColor: 'var(--color-primary)' }}>Fechar</button>
            </div>
          ) : (
            <>
              <p className="text-sm text-slate-400">Definindo nova senha para: <span className="text-white font-bold">{usuario.nomeCompleto}</span></p>
              {erro && <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-xs font-bold">{erro}</div>}
              <input
                type="password"
                value={novaSenha}
                onChange={e => setNovaSenha(e.target.value)}
                placeholder="Nova senha (mín. 8 caracteres)"
                className="w-full px-4 py-3 bg-[#0a0a0a] border border-white/10 rounded-xl text-sm text-white placeholder:text-slate-700 outline-none"
                onFocus={(e) => { e.target.style.borderColor = 'var(--color-primary-ring)'; }}
                onBlur={(e) => { e.target.style.borderColor = 'rgba(255,255,255,0.1)'; }}
              />
              <button
                onClick={resetar}
                disabled={loading}
                className="w-full py-3.5 text-black font-black uppercase tracking-widest text-sm rounded-xl hover:brightness-110 disabled:opacity-60 flex items-center justify-center gap-2"
                style={{ backgroundColor: 'var(--color-primary)' }}
              >
                {loading ? <div className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin" /> : <><KeyRound size={14} /> Redefinir</>}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

// --- Página Principal ---
export default function GestaoUsuariosPage() {
  const navigate = useNavigate();
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [loading, setLoading] = useState(true);
  const [busca, setBusca] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [resetTarget, setResetTarget] = useState<Usuario | null>(null);
  const [editTarget, setEditTarget] = useState<Usuario | null>(null);

  const carregar = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/usuarios');
      setUsuarios(data.dados);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { carregar(); }, [carregar]);

  const toggleAtivo = async (u: Usuario) => {
    await api.patch(`/admin/usuarios/${u.id}`, { ativo: !u.ativo });
    carregar();
  };

  const filtrados = usuarios.filter(u =>
    u.nomeCompleto.toLowerCase().includes(busca.toLowerCase()) ||
    u.email.toLowerCase().includes(busca.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,rgba(30,79,214,0.16),transparent_28%),linear-gradient(180deg,#06101d_0%,#0a1427_100%)] text-white pb-12">
      {showModal && <ModalNovoUsuario onClose={() => setShowModal(false)} onSaved={carregar} />}
      {resetTarget && <ModalResetSenha usuario={resetTarget} onClose={() => setResetTarget(null)} />}
      {editTarget && <ModalEditarUsuario usuario={editTarget} onClose={() => setEditTarget(null)} onSaved={carregar} />}

      {/* Header */}
      <header className="sticky top-0 z-40 bg-[#101b33]/90 backdrop-blur border-b border-white/10 px-4 py-4">
        <div className="max-w-2xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button onClick={() => navigate('/admin')} className="text-primary hover:scale-110 transition-transform">
              <ArrowLeft size={22} />
            </button>
            <BrandMark variant="horizontal" tone="dark" className="h-6" />
          </div>
          <button
            onClick={() => setShowModal(true)}
            className="flex items-center gap-2 px-4 py-2 text-black rounded-xl text-[10px] font-black uppercase tracking-widest hover:brightness-110 transition-all active:scale-95"
            style={{ backgroundColor: 'var(--color-primary)' }}
          >
            <UserPlus size={14} /> Novo
          </button>
        </div>
      </header>

      <main className="max-w-2xl mx-auto p-4 pt-6 space-y-5">
        {/* Search */}
        <div className="relative">
          <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-600" />
          <input
            value={busca}
            onChange={e => setBusca(e.target.value)}
            placeholder="Buscar colaborador..."
            className="w-full pl-11 pr-4 py-3.5 bg-[#161616] border border-white/5 rounded-xl text-sm outline-none transition-all"
            onFocus={(e) => { e.target.style.borderColor = 'var(--color-primary-ring)'; }}
            onBlur={(e) => { e.target.style.borderColor = 'rgba(255,255,255,0.05)'; }}
          />
        </div>

        {/* Summary */}
        <p className="text-[9px] font-black text-slate-600 uppercase tracking-[0.2em] ml-1">
          {filtrados.length} colaborador{filtrados.length !== 1 ? 'es' : ''} encontrado{filtrados.length !== 1 ? 's' : ''}
        </p>

        {/* List */}
        {loading ? (
          <div className="flex justify-center py-16">
            <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
          </div>
        ) : (
          <div className="space-y-3">
            {filtrados.map(u => (
              <div key={u.id} className={`bg-[#161616] rounded-2xl border p-4 transition-all ${u.ativo ? 'border-white/5' : 'border-white/5 opacity-60'}`}>
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className={`size-10 rounded-full flex items-center justify-center font-black text-sm ${
                      u.ativo ? 'text-primary' : 'bg-slate-800 text-slate-500'
                    }`}
                      style={u.ativo ? { backgroundColor: 'var(--color-primary-bg)' } : {}}>
                      {u.nomeCompleto.split(' ').map(n => n[0]).slice(0, 2).join('')}
                    </div>
                    <div>
                      <p className="font-bold text-sm">{u.nomeCompleto}</p>
                      <p className="text-[10px] text-slate-500">{u.email}</p>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    <span className={`px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-widest border ${
                      u.tipo === 'administrador'
                        ? 'bg-purple-500/10 border-purple-500/20 text-purple-400'
                        : 'text-primary border-primary'
                    }`}
                      style={u.tipo !== 'administrador' ? {
                        backgroundColor: 'var(--color-primary-bg)',
                        borderColor: 'var(--color-primary-border)',
                        color: 'var(--color-primary)',
                      } : {}}>
                      {u.tipo === 'administrador' ? 'Admin' : 'Colab'}
                    </span>
                    <span className={`px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-widest border ${
                      u.ativo
                        ? 'bg-white/5 border-white/10 text-slate-400'
                        : 'bg-red-500/10 border-red-500/20 text-red-400'
                    }`}>
                      {u.ativo ? 'Ativo' : 'Inativo'}
                    </span>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2 pt-3 border-t border-white/5">
                  <button
                    onClick={() => setResetTarget(u)}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-white/5 border border-white/5 rounded-lg text-[9px] font-black uppercase tracking-widest transition-all"
                    onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = 'var(--color-primary-bg)'; e.currentTarget.style.color = 'var(--color-primary)'; }}
                    onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.05)'; e.currentTarget.style.color = 'inherit'; }}
                  >
                    <KeyRound size={11} /> Senha
                  </button>
                  <button
                    onClick={() => setEditTarget(u)}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-white/5 border border-white/5 rounded-lg text-[9px] font-black uppercase tracking-widest transition-all"
                    onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = 'var(--color-primary-bg)'; e.currentTarget.style.color = 'var(--color-primary)'; }}
                    onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.05)'; e.currentTarget.style.color = 'inherit'; }}
                  >
                    <UserPlus size={11} /> Editar
                  </button>
                  <button
                    onClick={() => toggleAtivo(u)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 border rounded-lg text-[9px] font-black uppercase tracking-widest transition-all ${
                      u.ativo
                        ? 'bg-red-500/10 border-red-500/20 text-red-400 hover:bg-red-500/20'
                        : ''
                    }`}
                    style={!u.ativo ? {
                      backgroundColor: 'var(--color-primary-bg)',
                      borderColor: 'var(--color-primary-border)',
                      color: 'var(--color-primary)',
                    } : {}}
                  >
                    {u.ativo ? <><ToggleLeft size={11} /> Desativar</> : <><ToggleRight size={11} /> Ativar</>}
                  </button>
                  {u.trocarSenha && (
                    <span className="ml-auto text-[8px] font-black text-amber-400 uppercase tracking-widest">
                      ⚠ Troca de Senha
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
