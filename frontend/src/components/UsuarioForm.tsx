import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { UserPlus, Loader2 } from 'lucide-react';
import { Modal, inputCls, labelCls, btnPrimary } from './ui';
import { validarCPF } from '../utils/cpf';

const usuarioSchema = z.object({
  nomeCompleto: z.string().min(3, 'Nome deve ter ao menos 3 caracteres.'),
  cpf: z
    .string()
    .length(11, 'CPF deve ter 11 dígitos.')
    .regex(/^\d+$/, 'Apenas dígitos.')
    .refine(validarCPF, { message: 'CPF inválido. Verifique os dígitos verificadores.' }),
  email: z.string().email('E-mail inválido.'),
  tipo: z.enum(['administrador', 'colaborador']),
  senhaInicial: z.string().min(8, 'Senha inicial deve ter ao menos 8 caracteres.'),
});
type UsuarioFormData = z.infer<typeof usuarioSchema>;

interface UsuarioFormProps {
  onSubmit: (data: UsuarioFormData) => Promise<void>;
  onClose: () => void;
  defaultValues?: Partial<UsuarioFormData>;
  title?: string;
  submitLabel?: string;
}

export default function UsuarioForm({
  onSubmit,
  onClose,
  defaultValues,
  title = 'Novo Usuário',
  submitLabel = 'Criar Usuário',
}: UsuarioFormProps) {
  const [loading, setLoading] = useState(false);
  const [erro, setErro] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors, isValid },
  } = useForm<UsuarioFormData>({
    resolver: zodResolver(usuarioSchema),
    mode: 'onChange',
    defaultValues: {
      tipo: 'colaborador',
      ...defaultValues,
    },
  });

  const submitHandler = async (data: UsuarioFormData) => {
    try {
      setErro('');
      setLoading(true);
      await onSubmit(data);
      onClose();
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { mensagem?: string } } })?.response?.data?.mensagem;
      setErro(msg || 'Erro ao salvar usuário.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal title={title} onClose={onClose}>
      <form onSubmit={handleSubmit(submitHandler)} className="p-6 space-y-4">
        {erro && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-xs font-medium" role="alert" aria-live="assertive" aria-atomic="true">
            {erro}
          </div>
        )}

        {([
          { id: 'nomeCompleto', label: 'Nome Completo', placeholder: 'João da Silva', type: 'text' },
          { id: 'cpf', label: 'CPF (só números)', placeholder: '00000000000', type: 'text' },
          { id: 'email', label: 'E-mail', placeholder: 'joao@escola.com.br', type: 'email' },
          { id: 'senhaInicial', label: 'Senha Inicial', placeholder: 'Mínimo 8 caracteres', type: 'password' },
        ] as const).map(({ id, label, placeholder, type }) => (
          <div key={id}>
            <label htmlFor={id} className={labelCls}>
              {label}
            </label>
            <input
              id={id}
              {...register(id)}
              type={type}
              placeholder={placeholder}
              {...(id === 'cpf'
                ? {
                    onInput: (e) => {
                      const val = (e.target as HTMLInputElement).value.replace(/\D/g, '').slice(0, 11);
                      (e.target as HTMLInputElement).value = val;
                    },
                  }
                : {})}
              className={inputCls}
            />
            {errors[id] && (
              <p className="mt-1 text-xs text-red-600">{errors[id]?.message}</p>
            )}
          </div>
        ))}

        <div>
          <label htmlFor="tipo" className={labelCls}>
            Perfil
          </label>
          <select
            id="tipo"
            {...register('tipo')}
            className={inputCls}
          >
            <option value="colaborador">Colaborador</option>
            <option value="administrador">Administrador</option>
          </select>
        </div>

        <button
          type="submit"
          disabled={loading || !isValid}
          className={`${btnPrimary} w-full`}
        >
          {loading ? (
            <Loader2 size={16} className="animate-spin" />
          ) : (
            <>
              <UserPlus size={16} /> {submitLabel}
            </>
          )}
        </button>
      </form>
    </Modal>
  );
}
