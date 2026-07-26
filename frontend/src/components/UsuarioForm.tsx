import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { X, UserPlus, Loader2 } from 'lucide-react';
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
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="w-full max-w-md bg-[#161616] rounded-2xl border border-white/10 shadow-2xl">
        <div className="flex items-center justify-between p-6 border-b border-white/5">
          <h2 className="font-black text-base uppercase tracking-widest">{title}</h2>
          <button
            onClick={onClose}
            className="text-slate-500 hover:text-white transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit(submitHandler)} className="p-6 space-y-4">
          {erro && (
            <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-xs font-bold">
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
              <label className="block text-[9px] font-black text-slate-500 uppercase tracking-widest mb-1.5">
                {label}
              </label>
              <input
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
                className="w-full px-4 py-3 bg-[#0a0a0a] border border-white/10 rounded-xl text-sm text-white placeholder:text-slate-700 outline-none transition-all"
                onFocus={(e) => { e.target.style.borderColor = 'var(--color-primary-ring)'; }}
                onBlur={(e) => { e.target.style.borderColor = 'rgba(255,255,255,0.1)'; }}
              />
              {errors[id] && (
                <p className="mt-1 text-xs text-red-400">{errors[id]?.message}</p>
              )}
            </div>
          ))}

          <div>
            <label className="block text-[9px] font-black text-slate-500 uppercase tracking-widest mb-1.5">
              Perfil
            </label>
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
            disabled={loading || !isValid}
            className="w-full py-4 text-black font-black uppercase tracking-widest text-sm rounded-xl hover:brightness-110 transition-all active:scale-[0.98] disabled:opacity-60 flex items-center justify-center gap-2 mt-2"
            style={{ backgroundColor: 'var(--color-primary)' }}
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
      </div>
    </div>
  );
}

export { usuarioSchema };
export type { UsuarioFormData };
