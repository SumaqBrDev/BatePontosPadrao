import { useState, useEffect, useCallback } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAuth } from '../contexts/AuthContext';
import api from '../services/api';
import AppShell from '../components/AppShell';
import { Avatar, StatusPill, Modal, Card, inputCls, labelCls, btnPrimary, btnOutlineSm, Spinner } from '../components/ui';
import { UserPlus, Search, KeyRound, ToggleLeft, ToggleRight } from 'lucide-react';

interface Usuario {
  id: string;
  nomeCompleto: string;
  cpf: string;
  email: string;
  tipo: 'administrador' | 'colaborador';
  ativo: boolean;
  trocarSenha: boolean;
  inhabilitado?: boolean;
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
    <Modal title="Novo Colaborador" onClose={onClose}>
      <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-4">
        {erro && <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-xs font-medium">{erro}</div>}

        {[
          { id: 'nomeCompleto', label: 'Nome Completo', placeholder: 'João da Silva', type: 'text' },
          { id: 'cpf',         label: 'CPF (só números)', placeholder: '00000000000', type: 'text' },
          { id: 'email',       label: 'E-mail', placeholder: 'joao@escola.com.br', type: 'email' },
          { id: 'senhaInicial',label: 'Senha Inicial', placeholder: 'Mínimo 8 caracteres', type: 'password' },
        ].map(({ id, label, placeholder, type }) => (
          <div key={id}>
            <label className={labelCls}>{label}</label>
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
              className={inputCls}
            />
            {errors[id as keyof NovoUsuarioForm] && (
              <p className="mt-1 text-xs text-red-600">{errors[id as keyof NovoUsuarioForm]?.message}</p>
            )}
          </div>
        ))}

        <div>
          <label className={labelCls}>Perfil</label>
          <select {...register('tipo')} className={inputCls}>
            <option value="colaborador">Colaborador</option>
            <option value="administrador">Administrador</option>
          </select>
        </div>

        <button type="submit" disabled={loading} className={`${btnPrimary} w-full mt-2`}>
          {loading ? <Spinner className="size-5" /> : <><UserPlus size={16} /> Criar Usuário</>}
        </button>
      </form>
    </Modal>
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
      setErro(msg || 'Erro ao atualizar usuário.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal title="Editar Colaborador" onClose={onClose}>
      <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-4">
        {erro && <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-xs font-medium">{erro}</div>}

        <div>
          <label className={labelCls}>Nome Completo</label>
          <input {...register('nomeCompleto')} type="text" className={inputCls} />
          {errors.nomeCompleto && <p className="mt-1 text-xs text-red-600">{errors.nomeCompleto.message}</p>}
        </div>

        <div>
          <label className={labelCls}>E-mail</label>
          <input {...register('email')} type="email" className={inputCls} />
          {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email.message}</p>}
        </div>

        <div>
          <label className={labelCls}>Perfil</label>
          <select {...register('tipo')} className={inputCls}>
            <option value="colaborador">Colaborador</option>
            <option value="administrador">Administrador</option>
          </select>
        </div>

        <button type="submit" disabled={loading} className={`${btnPrimary} w-full mt-2`}>
          {loading ? <Spinner className="size-5" /> : <><UserPlus size={16} /> Salvar Alterações</>}
        </button>
      </form>
    </Modal>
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
    <Modal title="Redefinir Senha" onClose={onClose} maxWidth="max-w-sm">
      <div className="p-6 space-y-4">
        {success ? (
          <div className="text-center space-y-3 py-4">
            <p className="font-semibold text-sm text-emerald-700">Senha redefinida com sucesso!</p>
            <p className="text-slate-500 text-xs">{usuario.nomeCompleto} deverá trocar a senha no próximo acesso.</p>
            <button onClick={onClose} className={`${btnPrimary} w-full`}>Fechar</button>
          </div>
        ) : (
          <>
            <p className="text-sm text-slate-600">Definindo nova senha para: <span className="text-slate-900 font-semibold">{usuario.nomeCompleto}</span></p>
            {erro && <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-xs font-medium">{erro}</div>}
            <input
              type="password"
              value={novaSenha}
              onChange={e => setNovaSenha(e.target.value)}
              placeholder="Nova senha (mín. 8 caracteres)"
              className={inputCls}
            />
            <button
              onClick={resetar}
              disabled={loading}
              className={`${btnPrimary} w-full`}
            >
              {loading ? <Spinner className="size-4" /> : <><KeyRound size={14} /> Redefinir</>}
            </button>
          </>
        )}
      </div>
    </Modal>
  );
}

// --- Página Principal ---
export default function GestaoUsuariosPage() {
  const { usuario: logado } = useAuth();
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

  // D5 — toggle de habilitação: PATCH /admin/usuarios/:id/inhabilitado.
  // O backend rejeita self/admin/super_admin; o botão só aparece para
  // colaboradores que não sejam o próprio usuário logado.
  const toggleInhabilitado = async (u: Usuario) => {
    try {
      const { data } = await api.patch(`/admin/usuarios/${u.id}/inhabilitado`, {
        inhabilitado: !(u.inhabilitado ?? false),
      });
      // Atualiza localmente a partir do retorno {id, inhabilitado}
      setUsuarios(prev => prev.map(x => x.id === u.id ? { ...x, inhabilitado: data.dados.inhabilitado } : x));
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { mensagem?: string } } })?.response?.data?.mensagem || 'Erro ao alterar habilitação.';
      alert(msg);
    }
  };

  const filtrados = usuarios.filter(u =>
    u.nomeCompleto.toLowerCase().includes(busca.toLowerCase()) ||
    u.email.toLowerCase().includes(busca.toLowerCase())
  );

  return (
    <AppShell title="Equipe" subtitle="Usuários, acessos e senhas">
      {showModal && <ModalNovoUsuario onClose={() => setShowModal(false)} onSaved={carregar} />}
      {resetTarget && <ModalResetSenha usuario={resetTarget} onClose={() => setResetTarget(null)} />}
      {editTarget && <ModalEditarUsuario usuario={editTarget} onClose={() => setEditTarget(null)} onSaved={carregar} />}

      <div className="space-y-5">
        {/* Search + actions */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-3">
          <div className="relative flex-1 max-w-md">
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              value={busca}
              onChange={e => setBusca(e.target.value)}
              placeholder="Buscar colaborador..."
              className={`${inputCls} pl-10`}
            />
          </div>
          <button
            onClick={() => setShowModal(true)}
            className={btnPrimary}
          >
            <UserPlus size={16} /> Novo Colaborador
          </button>
        </div>

        <p className="text-sm text-slate-500">
          {filtrados.length} colaborador{filtrados.length !== 1 ? 'es' : ''} encontrado{filtrados.length !== 1 ? 's' : ''}
        </p>

        {/* Card grid */}
        {loading ? (
          <div className="flex justify-center py-16"><Spinner /></div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
            {filtrados.map(u => (
              <Card key={u.id} className={`p-5 border-l-4 ${u.tipo === 'administrador' ? 'border-l-violet-500' : 'border-l-primary'} hover:-translate-y-0.5 hover:shadow-md transition-all ${u.ativo ? '' : 'opacity-60'}`}>
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3 min-w-0">
                    <Avatar name={u.nomeCompleto} />
                    <div className="min-w-0">
                      <p className="font-semibold text-sm text-slate-900 truncate">{u.nomeCompleto}</p>
                      <p className="text-xs text-slate-500 truncate">{u.email}</p>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 mb-4">
                  <StatusPill tone={u.tipo === 'administrador' ? 'purple' : 'primary'}>
                    {u.tipo === 'administrador' ? 'Admin' : 'Colaborador'}
                  </StatusPill>
                  <StatusPill tone={u.ativo ? 'green' : 'red'} dot>
                    {u.ativo ? 'Ativo' : 'Inativo'}
                  </StatusPill>
                  {u.inhabilitado === true && (
                    <StatusPill tone="red" dot>Inabilitado</StatusPill>
                  )}
                  {u.trocarSenha && (
                    <StatusPill tone="amber">Troca de Senha</StatusPill>
                  )}
                </div>

                {/* Actions */}
                <div className="flex flex-wrap items-center gap-2 pt-4 border-t border-slate-100">
                  <button
                    onClick={() => setResetTarget(u)}
                    className={btnOutlineSm}
                  >
                    <KeyRound size={14} /> Senha
                  </button>
                  <button
                    onClick={() => setEditTarget(u)}
                    className={btnOutlineSm}
                  >
                    <UserPlus size={14} /> Editar
                  </button>
                  <button
                    onClick={() => toggleAtivo(u)}
                    className={`${btnOutlineSm} ${u.ativo ? 'text-red-600 border-red-200 hover:bg-red-50' : 'text-emerald-700 border-emerald-200 hover:bg-emerald-50'}`}
                  >
                    {u.ativo ? <><ToggleLeft size={14} /> Desativar</> : <><ToggleRight size={14} /> Ativar</>}
                  </button>
                  {/* D5 — inabilitar: somente colaborador, nunca self (backend rejeita) */}
                  {u.tipo === 'colaborador' && logado?.id !== u.id && (
                    <button
                      onClick={() => toggleInhabilitado(u)}
                      className={`${btnOutlineSm} ${u.inhabilitado === true ? 'text-emerald-700 border-emerald-200 hover:bg-emerald-50' : 'text-red-600 border-red-200 hover:bg-red-50'}`}
                      title={u.inhabilitado === true ? 'Reabilitar acesso de leitura/escrita' : 'Restringir a somente leitura/exportação'}
                    >
                      {u.inhabilitado === true ? <><ToggleRight size={14} /> Reabilitar</> : <><ToggleLeft size={14} /> Inabilitar</>}
                    </button>
                  )}
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
