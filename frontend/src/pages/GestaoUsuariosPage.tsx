import { useState, useEffect, useCallback } from 'react';
import { useForm, useWatch, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAuth } from '../contexts/useAuth';
import api from '../services/api';
import AppShell from '../components/AppShell';
import { PageHeader } from '../components/ui';
import { BackButton, Avatar, StatusPill, Modal, Card, inputCls, labelCls, btnPrimary, btnOutlineSm, Spinner } from '../components/ui';
import { UserPlus, Search, KeyRound, ToggleLeft, ToggleRight, Trash2 } from 'lucide-react';
import { maskCPFInput } from '../utils/cpf';
import type { TipoContrato } from '../types/contrato';

interface Usuario {
  id: string;
  nomeCompleto: string;
  cpf: string;
  email: string;
  tipo: 'administrador' | 'colaborador' | 'super_admin';
  ativo: boolean;
  trocarSenha: boolean;
  inhabilitado?: boolean;
  telefone?: string | null;
  salario?: number | string | null;
  horasMensuais?: number | null;
  tipoContrato?: TipoContrato | null;
}

interface Cargo {
  id: number;
  nome: string;
  descricao?: string | null;
}

type TabFiltro = 'todos' | 'ativos' | 'inativos';

// Rótulos amigáveis para os campos expostos pelo backend em detalhes.fieldErrors
// (erros Zod). Campos desconhecidos caem no próprio nome do campo.
const LABELS_CAMPO: Record<string, string> = {
  nomeCompleto: 'Nome Completo',
  cpf: 'CPF',
  email: 'E-mail',
  tipo: 'Perfil',
  senhaInicial: 'Senha Inicial',
  cargoId: 'Cargo',
  cargoIds: 'Cargos',
  telefone: 'Telefone',
  salario: 'Salário',
  horasMensuais: 'Horas por mês',
  tipoContratoId: 'Contrato',
};

/**
 * Normaliza o `detalhes` devolvido pelo errorHandler (Zod fieldErrors) em uma
 * lista de mensagens legíveis. Lida com shapes genéricos: objeto de campos,
 * array de mensagens, string única ou ausência de detalhes.
 */
function formatarDetalhesErro(detalhes: unknown): string[] {
  if (detalhes == null) return [];
  if (typeof detalhes === 'string') return [detalhes];
  if (Array.isArray(detalhes)) {
    return detalhes.filter((d): d is string => typeof d === 'string');
  }
  if (typeof detalhes === 'object') {
    return Object.entries(detalhes as Record<string, unknown>).flatMap(([campo, msgs]) => {
      const label = LABELS_CAMPO[campo] ?? campo;
      if (Array.isArray(msgs)) {
        return msgs.filter((m): m is string => typeof m === 'string').map((m) => `${label}: ${m}`);
      }
      if (typeof msgs === 'string') return [`${label}: ${msgs}`];
      return [];
    });
  }
  return [];
}

const novoUsuarioSchema = z.object({
  nomeCompleto: z.string().min(3, 'Nome deve ter ao menos 3 caracteres.'),
  cpf: z.string().length(11, 'CPF deve ter 11 dígitos.').regex(/^\d+$/, 'Apenas dígitos.'),
  email: z.string().email('E-mail inválido.'),
  tipo: z.enum(['administrador', 'colaborador']),
  senhaInicial: z.string().min(8, 'Senha inicial deve ter ao menos 8 caracteres.'),
  // Cargos opcionais (zero, um ou vários) — somente para colaboradores.
  cargoIds: z.array(z.number().int().positive('Cargo inválido.')).optional(),
  salario: z.number().positive('Salário deve ser positivo.').optional(),
  horasMensuais: z.number().int().min(1, 'Horas mensais deve ser maior que zero.').max(744, 'Máximo 744 horas/mês.').optional(),
});
type NovoUsuarioForm = z.infer<typeof novoUsuarioSchema>;

// --- Modal de Novo Usuário ---
function ModalNovoUsuario({ onClose, onSaved }: { onClose: () => void; onSaved: () => void }) {
  const [loading, setLoading] = useState(false);
  const [erro, setErro] = useState('');
  const [erroCampos, setErroCampos] = useState<string[]>([]);
  const [cargos, setCargos] = useState<Cargo[]>([]);

  const { register, control, handleSubmit, setValue, formState: { errors } } = useForm<NovoUsuarioForm>({
    resolver: zodResolver(novoUsuarioSchema),
    defaultValues: { tipo: 'colaborador', cargoIds: [], horasMensuais: 176 },
  });

  // Cargos predefinidos (GET /admin/cargos) para o seletor de cargos do
  // colaborador. Se falhar, o seletor simplesmente não aparece — a criação
  // continua funcionando sem cargos.
  useEffect(() => {
    let ativo = true;
    api
      .get('/admin/cargos')
      .then(({ data }) => { if (ativo) setCargos(data.dados ?? []); })
      .catch(() => { if (ativo) setCargos([]); });
    return () => { ativo = false; };
  }, []);

  const tipoSelecionado = useWatch({ control, name: 'tipo' });

  // Perfil administrador não aceita cargos (backend rejeita com 422): limpa
  // a seleção ao trocar o perfil para não enviar cargoIds residuais.
  useEffect(() => {
    if (tipoSelecionado !== 'colaborador') {
      setValue('cargoIds', []);
    }
  }, [tipoSelecionado, setValue]);

  const onSubmit = async (data: NovoUsuarioForm) => {
    try {
      setErro('');
      setErroCampos([]);
      setLoading(true);
      // cpf já está normalizado (somente dígitos) no estado do formulário;
      // cargoIds é array de números (ou vazio) — payload compatível com o backend.
      const payload = data.tipo === 'colaborador'
        ? data
        : { ...data, cargoIds: [], salario: undefined, horasMensuais: undefined };
      await api.post('/admin/usuarios', payload);
      onSaved();
      onClose();
    } catch (err: unknown) {
      const resp = (err as { response?: { data?: { mensagem?: string; detalhes?: unknown } } })?.response?.data;
      const campos = resp?.detalhes ? formatarDetalhesErro(resp.detalhes) : [];
      if (campos.length > 0) {
        setErroCampos(campos);
        setErro(resp?.mensagem || 'Dados inválidos. Verifique os campos destacados abaixo.');
      } else {
        setErro(resp?.mensagem || 'Erro ao criar usuário.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal title="Novo Colaborador" onClose={onClose}>
      <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-4">
        {(erro || erroCampos.length > 0) && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-xs font-medium space-y-1">
            {erro && <p>{erro}</p>}
            {erroCampos.length > 0 && (
              <ul className="list-disc pl-4 space-y-0.5">
                {erroCampos.map((m, i) => <li key={i}>{m}</li>)}
              </ul>
            )}
          </div>
        )}

        {[
          { id: 'nomeCompleto', label: 'Nome Completo', placeholder: 'João da Silva', type: 'text' },
          { id: 'email',       label: 'E-mail', placeholder: 'joao@escola.com.br', type: 'email' },
          { id: 'senhaInicial',label: 'Senha Inicial', placeholder: 'Mínimo 8 caracteres', type: 'password' },
        ].map(({ id, label, placeholder, type }) => (
          <div key={id}>
            <label className={labelCls}>{label}</label>
            <input
              {...register(id as 'nomeCompleto' | 'email' | 'senhaInicial')}
              type={type}
              placeholder={placeholder}
              className={inputCls}
            />
            {errors[id as keyof NovoUsuarioForm] && (
              <p className="mt-1 text-xs text-red-600">{errors[id as keyof NovoUsuarioForm]?.message}</p>
            )}
          </div>
        ))}

        {/* CPF — máscara 000.000.000-00 na exibição; o estado do formulário
            guarda SOMENTE os 11 dígitos (contrato de validação inalterado). */}
        <div>
          <label className={labelCls}>CPF</label>
          <Controller
            name="cpf"
            control={control}
            render={({ field }) => (
              <input
                type="text"
                inputMode="numeric"
                placeholder="000.000.000-00"
                value={maskCPFInput(field.value ?? '')}
                onChange={(e) => field.onChange(e.target.value.replace(/\D/g, '').slice(0, 11))}
                className={inputCls}
              />
            )}
          />
          {errors.cpf && <p className="mt-1 text-xs text-red-600">{errors.cpf.message}</p>}
        </div>

        <div>
          <label className={labelCls}>Perfil</label>
          <select {...register('tipo')} className={inputCls}>
            <option value="colaborador">Colaborador</option>
            <option value="administrador">Administrador</option>
          </select>
        </div>

        {/* Cargos — somente para colaborador; zero, um ou vários cargos da
            empresa (Professor, Coordenador e cargos customizados). */}
        {tipoSelecionado === 'colaborador' && cargos.length > 0 && (
          <div>
            <span className={labelCls}>Cargos</span>
            <Controller
              name="cargoIds"
              control={control}
              render={({ field }) => {
                const selecionados: number[] = field.value ?? [];
                const alternar = (id: number) => {
                  field.onChange(
                    selecionados.includes(id)
                      ? selecionados.filter((x) => x !== id)
                      : [...selecionados, id]
                  );
                };
                return (
                  <div className="space-y-2" role="group" aria-label="Cargos">
                    {cargos.map((c) => {
                      const marcado = selecionados.includes(c.id);
                      return (
                        <label
                          key={c.id}
                          className={`flex items-center gap-3 px-3 py-2 rounded-lg border cursor-pointer select-none transition-colors ${
                            marcado
                              ? 'border-primary bg-primary-bg text-slate-900'
                              : 'border-slate-200 text-slate-600 hover:border-slate-300'
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={marcado}
                            onChange={() => alternar(c.id)}
                            className="size-4 shrink-0"
                          />
                          <span className="text-sm font-medium">{c.nome}</span>
                        </label>
                      );
                    })}
                  </div>
                );
              }}
            />
            {errors.cargoIds && <p className="mt-1 text-xs text-red-600">{errors.cargoIds.message}</p>}
          </div>
        )}

        {tipoSelecionado === 'colaborador' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className={labelCls}>Salário <span className="text-slate-400 font-normal text-xs">opcional</span></label>
              <input
                type="number"
                min="0"
                step="0.01"
                placeholder="Ex: 2500.00"
                {...register('salario', { setValueAs: (v) => v === '' ? undefined : Number(v) })}
                className={inputCls}
              />
              {errors.salario && <p className="mt-1 text-xs text-red-600">{errors.salario.message}</p>}
            </div>
            <div>
              <label className={labelCls}>Horas por mês <span className="text-slate-400 font-normal text-xs">default 176</span></label>
              <input
                type="number"
                min="1"
                max="744"
                step="1"
                placeholder="176"
                {...register('horasMensuais', { setValueAs: (v) => v === '' ? undefined : Number(v) })}
                className={inputCls}
              />
              {errors.horasMensuais && <p className="mt-1 text-xs text-red-600">{errors.horasMensuais.message}</p>}
            </div>
          </div>
        )}

        <button type="submit" disabled={loading} className={`${btnPrimary} w-full mt-2`}>
          {loading ? <Spinner className="size-5" /> : <><UserPlus size={16} /> Criar Usuário</>}
        </button>
      </form>
    </Modal>
  );
}

const editarUsuarioSchema = z.object({
  nomeCompleto: z.string().min(3, 'Nome deve ter ao menos 3 caracteres.'),
  cpf: z.string().length(11, 'CPF deve ter 11 dígitos.').regex(/^\d+$/, 'Apenas dígitos.'),
  email: z.string().email('E-mail inválido.'),
  telefone: z.string().max(20, 'Telefone muito longo.').optional(),
  tipo: z.enum(['administrador', 'colaborador']),
  salario: z.number().positive('Salário deve ser positivo.').optional(),
  horasMensuais: z.number().int().min(1, 'Horas mensais deve ser maior que zero.').max(744, 'Máximo 744 horas/mês.').optional(),
  tipoContratoId: z.number().int().positive('Contrato inválido.').nullable().optional(),
  cargoIds: z.array(z.number().int().positive('Cargo inválido.')).optional(),
});
type EditarUsuarioForm = z.infer<typeof editarUsuarioSchema>;

// --- Modal de Edição de Usuário ---
function ModalEditarUsuario({ usuario, onClose, onSaved }: { usuario: Usuario; onClose: () => void; onSaved: () => void }) {
  const [loading, setLoading] = useState(false);
  const [erro, setErro] = useState('');
  const [cargos, setCargos] = useState<Cargo[]>([]);
  const [contratos, setContratos] = useState<TipoContrato[]>([]);
  const [erroContratos, setErroContratos] = useState('');

  const { register, control, handleSubmit, setValue, formState: { errors } } = useForm<EditarUsuarioForm>({
    resolver: zodResolver(editarUsuarioSchema),
    defaultValues: {
      nomeCompleto: usuario.nomeCompleto,
      cpf: usuario.cpf,
      email: usuario.email,
      telefone: usuario.telefone ?? '',
      tipo: (usuario.tipo === 'colaborador' ? 'colaborador' : 'administrador') as EditarUsuarioForm['tipo'],
      salario: usuario.salario ? Number(usuario.salario) : undefined,
      horasMensuais: usuario.horasMensuais ?? undefined,
      tipoContratoId: usuario.tipoContrato?.id ?? null,
      cargoIds: [],
    },
  });

  const tipoSelecionado = useWatch({ control, name: 'tipo' });
  const tipoContratoId = useWatch({ control, name: 'tipoContratoId' });
  const contratoSelecionado = contratos.find((contrato) => contrato.id === tipoContratoId) ?? usuario.tipoContrato ?? null;

  useEffect(() => {
    let ativo = true;
    Promise.all([
      api.get('/admin/cargos').catch(() => ({ data: { dados: [] } })),
      api.get('/admin/contratos'),
      usuario.tipo === 'colaborador'
        ? api.get(`/admin/funcionarios/${usuario.id}/cargos`).catch(() => ({ data: { dados: [] } }))
        : Promise.resolve({ data: { dados: [] } }),
    ]).then(([cargosResp, contratosResp, atuaisResp]) => {
      if (!ativo) return;
      setCargos(cargosResp.data.dados ?? []);
      // Treat only an explicit false as inactive so valid contract rows stay selectable
      // even when a compatible API response omits the optional activity flag.
      setContratos((contratosResp.data.dados ?? []).filter((contrato: TipoContrato) => contrato.ativo !== false));
      setErroContratos('');
      const ids = (atuaisResp.data.dados ?? [])
        .filter((fc: { ativo?: boolean }) => fc.ativo !== false)
        .map((fc: { cargoId?: number; cargo?: { id?: number } }) => fc.cargoId ?? fc.cargo?.id)
        .filter((id: unknown): id is number => typeof id === 'number');
      setValue('cargoIds', ids);
    }).catch(() => {
      if (!ativo) return;
      setContratos([]);
      setErroContratos('Não foi possível carregar os contratos. Feche e abra o formulário novamente ou tente recarregar a página.');
    });
    return () => { ativo = false; };
  }, [usuario.id, usuario.tipo, setValue]);

  useEffect(() => {
    if (tipoSelecionado !== 'colaborador') {
      setValue('cargoIds', []);
      setValue('salario', undefined);
      setValue('horasMensuais', undefined);
      setValue('tipoContratoId', null);
    }
  }, [tipoSelecionado, setValue]);

  const onSubmit = async (data: EditarUsuarioForm) => {
    try {
      setErro('');
      setLoading(true);
      const payload = data.tipo === 'colaborador'
        ? { ...data, ...(data.tipoContratoId ? { horasMensuais: undefined } : {}) }
        : {
            nomeCompleto: data.nomeCompleto,
            cpf: data.cpf,
            email: data.email,
            telefone: data.telefone || null,
            tipo: data.tipo,
            cargoIds: [],
          };
      await api.patch(`/admin/usuarios/${usuario.id}`, payload);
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

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className={labelCls}>CPF</label>
            <Controller
              name="cpf"
              control={control}
              render={({ field }) => (
                <input
                  type="text"
                  inputMode="numeric"
                  value={maskCPFInput(field.value ?? '')}
                  onChange={(e) => field.onChange(e.target.value.replace(/\D/g, '').slice(0, 11))}
                  className={inputCls}
                />
              )}
            />
            {errors.cpf && <p className="mt-1 text-xs text-red-600">{errors.cpf.message}</p>}
          </div>
          <div>
            <label className={labelCls}>Telefone</label>
            <input {...register('telefone')} type="text" placeholder="+55 (47) 99999-9999" className={inputCls} />
            {errors.telefone && <p className="mt-1 text-xs text-red-600">{errors.telefone.message}</p>}
          </div>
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

        {tipoSelecionado === 'colaborador' && cargos.length > 0 && (
          <div>
            <span className={labelCls}>Cargos</span>
            <Controller
              name="cargoIds"
              control={control}
              render={({ field }) => {
                const selecionados: number[] = field.value ?? [];
                const alternar = (id: number) => {
                  field.onChange(selecionados.includes(id) ? selecionados.filter((x) => x !== id) : [...selecionados, id]);
                };
                return (
                  <div className="space-y-2" role="group" aria-label="Cargos">
                    {cargos.map((c) => {
                      const marcado = selecionados.includes(c.id);
                      return (
                        <label key={c.id} className={`flex items-center gap-3 px-3 py-2 rounded-lg border cursor-pointer select-none transition-colors ${marcado ? 'border-primary bg-primary-bg text-slate-900' : 'border-slate-200 text-slate-600 hover:border-slate-300'}`}>
                          <input type="checkbox" checked={marcado} onChange={() => alternar(c.id)} className="size-4 shrink-0" />
                          <span className="text-sm font-medium">{c.nome}</span>
                        </label>
                      );
                    })}
                  </div>
                );
              }}
            />
          </div>
        )}

        {tipoSelecionado === 'colaborador' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className={labelCls}>Salário</label>
              <input type="number" min="0" step="0.01" {...register('salario', { setValueAs: (v) => v === '' ? undefined : Number(v) })} className={inputCls} />
              {errors.salario && <p className="mt-1 text-xs text-red-600">{errors.salario.message}</p>}
            </div>
            <div className="sm:col-span-2">
              <label className={labelCls}>Contrato</label>
              <Controller name="tipoContratoId" control={control} render={({ field }) => (
                <select value={field.value ?? ''} onChange={(event) => field.onChange(event.target.value === '' ? null : Number(event.target.value))} className={inputCls}>
                  <option value="">Sem contrato (usar horas manuais)</option>
                  {contratos.map((contrato) => <option key={contrato.id} value={contrato.id}>{contrato.nome} · {contrato.horasMensuais}h/mês</option>)}
                </select>
              )} />
              {erroContratos && <p className="mt-1 text-xs font-medium text-red-600" role="alert">{erroContratos}</p>}
              {contratoSelecionado && <div className="mt-2 rounded-lg border border-primary/20 bg-primary/[0.06] p-3 text-xs text-slate-700"><strong className="text-primary">Horas mensais: {contratoSelecionado.horasMensuais}h</strong>{' · '}{['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'].map((dia, index) => `${dia} ${contratoSelecionado.diasConfig[String(index + 1)] ?? 0}h`).join(', ')}{' · '}Almoço: dias ≥ 8h</div>}
            </div>
            {!tipoContratoId && <div>
              <label className={labelCls}>Horas por mês</label>
              <input type="number" min="1" max="744" step="1" {...register('horasMensuais', { setValueAs: (v) => v === '' ? undefined : Number(v) })} className={inputCls} />
              {errors.horasMensuais && <p className="mt-1 text-xs text-red-600">{errors.horasMensuais.message}</p>}
            </div>}
          </div>
        )}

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
  const [eliminarTarget, setEliminarTarget] = useState<Usuario | null>(null);
  const [eliminando, setEliminando] = useState(false);
  const [eliminandoErro, setEliminandoErro] = useState('');
  const [tabFiltro, setTabFiltro] = useState<TabFiltro>('ativos');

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
    // Defensivo: administradores/super_admin e o próprio usuário nunca têm
    // ação de desativar no frontend (o backend também rejeita com 403).
    if (u.tipo !== 'colaborador' || logado?.id === u.id) return;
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

  const eliminarUsuario = async (u: Usuario) => {
    try {
      setEliminando(true);
      setEliminandoErro('');
      await api.delete(`/admin/usuarios/${u.id}`);
      setEliminarTarget(null);
      carregar();
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { mensagem?: string } } })?.response?.data?.mensagem;
      setEliminandoErro(msg || 'Erro ao eliminar colaborador.');
    } finally {
      setEliminando(false);
    }
  };

  const filtradosPorTab = usuarios.filter(u => {
    if (tabFiltro === 'ativos') return u.ativo;
    if (tabFiltro === 'inativos') return !u.ativo;
    return true;
  });

  const filtrados = filtradosPorTab.filter(u =>
    u.nomeCompleto.toLowerCase().includes(busca.toLowerCase()) ||
    u.email.toLowerCase().includes(busca.toLowerCase())
  );

  const countAtivos = usuarios.filter(u => u.ativo).length;
  const countInativos = usuarios.filter(u => !u.ativo).length;
  const tabs: { key: TabFiltro; label: string; count: number }[] = [
    { key: 'todos', label: 'Todos', count: usuarios.length },
    { key: 'ativos', label: 'Ativos', count: countAtivos },
    { key: 'inativos', label: 'Inativos', count: countInativos },
  ];

  return (
    <AppShell title="Equipe" subtitle="Usuários, acessos e senhas">
      {showModal && <ModalNovoUsuario onClose={() => setShowModal(false)} onSaved={carregar} />}
      {resetTarget && <ModalResetSenha usuario={resetTarget} onClose={() => setResetTarget(null)} />}
      {editTarget && <ModalEditarUsuario usuario={editTarget} onClose={() => setEditTarget(null)} onSaved={carregar} />}
      {eliminarTarget && (
        <Modal title="Eliminar Colaborador" onClose={() => { setEliminarTarget(null); setEliminandoErro(''); }}>
          <div className="p-6 space-y-4">
            {eliminandoErro && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-xs font-medium">
                {eliminandoErro}
              </div>
            )}
            <p className="text-sm text-slate-600">
              Tem certeza que deseja eliminar{' '}
              <span className="font-semibold text-slate-900">{eliminarTarget.nomeCompleto}</span>?
            </p>
            <p className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-lg p-3">
              O colaborador não conseguirá mais fazer login. O histórico de pontos é preservado por exigência da LGPD.
              Esta ação é <strong>irreversível</strong> pelo painel de administração.
            </p>
            <div className="flex gap-2 justify-end">
              <button
                onClick={() => { setEliminarTarget(null); setEliminandoErro(''); }}
                className="px-4 py-2 text-slate-500 hover:text-slate-700 text-xs font-semibold transition-colors"
              >
                Cancelar
              </button>
              <button
                onClick={() => void eliminarUsuario(eliminarTarget)}
                disabled={eliminando}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-red-600 text-white text-sm font-semibold hover:bg-red-700 active:scale-[0.99] transition-all disabled:opacity-60"
              >
                {eliminando
                  ? <span className="size-3.5 border-2 border-current border-t-transparent rounded-full animate-spin" />
                  : <Trash2 size={14} />}
                Eliminar permanentemente
              </button>
            </div>
          </div>
        </Modal>
      )}

      <div className="space-y-5">
        <PageHeader title="Equipe" description="Usuários, acessos e senhas." />
        <BackButton to="/admin" label="Voltar ao Dashboard" />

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

        <div className="flex items-center gap-1 overflow-x-auto border-b border-slate-200">
          {tabs.map(tab => (
            <button
              key={tab.key}
              onClick={() => setTabFiltro(tab.key)}
              className={`relative px-4 py-2.5 text-sm font-medium transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 rounded-t-lg ${
                tabFiltro === tab.key
                  ? 'text-primary after:absolute after:bottom-0 after:inset-x-0 after:h-0.5 after:bg-primary after:rounded-full'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
              aria-current={tabFiltro === tab.key ? 'true' : undefined}
            >
              {tab.label}
              <span className={`ml-1.5 inline-flex h-5 min-w-[1.25rem] items-center justify-center rounded-full px-1 text-[10px] font-bold ${
                tabFiltro === tab.key ? 'bg-primary/10 text-primary' : 'bg-slate-100 text-slate-500'
              }`}>
                {tab.count}
              </span>
            </button>
          ))}
        </div>

        <p className="text-sm text-slate-500">
          {filtrados.length} colaborador{filtrados.length !== 1 ? 'es' : ''} encontrado{filtrados.length !== 1 ? 's' : ''}
          {busca && <span className="ml-1">para "<strong>{busca}</strong>"</span>}
        </p>

        {/* Card grid */}
        {loading ? (
          <div className="flex justify-center py-16"><Spinner /></div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
            {filtrados.map(u => (
              <Card key={u.id} className="overflow-hidden hover:-translate-y-0.5 hover:shadow-md transition-all">
                {!u.ativo && (
                  <div className="px-3 py-1 bg-slate-100 border-b border-slate-200 flex items-center gap-1.5">
                    <span className="size-1.5 rounded-full bg-red-400 flex-shrink-0" />
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">Inativo</span>
                  </div>
                )}
                <div className={`px-4 py-4 flex items-center gap-3 ${
                  u.tipo === 'administrador'
                    ? 'bg-violet-500/[0.08] border-b border-violet-200/60'
                    : 'bg-primary/[0.08] border-b border-primary/15'
                }`}>
                  <Avatar
                    name={u.nomeCompleto}
                    className={u.tipo === 'administrador' ? 'bg-violet-100 text-violet-700' : ''}
                  />
                  <div className="min-w-0">
                    <p className={`font-semibold text-sm truncate ${
                      u.tipo === 'administrador' ? 'text-violet-900' : 'text-primary'
                    }`}>
                      {u.nomeCompleto}
                    </p>
                    <p className={`text-xs truncate mt-0.5 ${
                      u.tipo === 'administrador' ? 'text-violet-700/70' : 'text-primary/70'
                    }`}>
                      {u.email}
                    </p>
                  </div>
                </div>

                <div className="p-4">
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

                {/* Actions — administradores/super_admin não recebem edição
                    nem desativação (back-end também rejeita com 403); o
                    próprio usuário logado também não pode se desativar. */}
                <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-slate-100">
                  <button
                    onClick={() => setResetTarget(u)}
                    className={btnOutlineSm}
                  >
                    <KeyRound size={14} /> Senha
                  </button>
                  {u.tipo === 'colaborador' && (
                    <button
                      onClick={() => setEditTarget(u)}
                      className={btnOutlineSm}
                    >
                      <UserPlus size={14} /> Editar
                    </button>
                  )}
                  {u.tipo === 'colaborador' && logado?.id !== u.id && (
                    <button
                      onClick={() => toggleAtivo(u)}
                      className={`${btnOutlineSm} ${u.ativo ? 'text-red-600 border-red-200 hover:bg-red-50' : 'text-emerald-700 border-emerald-200 hover:bg-emerald-50'}`}
                    >
                      {u.ativo ? <><ToggleLeft size={14} /> Desativar</> : <><ToggleRight size={14} /> Ativar</>}
                    </button>
                  )}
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
                  {u.tipo === 'colaborador' && logado?.id !== u.id && (
                    <button
                      onClick={() => setEliminarTarget(u)}
                      className={`${btnOutlineSm} text-red-600 border-red-200 hover:bg-red-50`}
                      title="Eliminar colaborador permanentemente"
                    >
                      <Trash2 size={14} /> Eliminar
                    </button>
                  )}
                </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
