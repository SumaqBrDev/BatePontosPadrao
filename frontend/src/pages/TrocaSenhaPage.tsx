import { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAuth, updateLocalUsuario } from '../contexts/AuthContext';
import api from '../services/api';
import { ArrowLeft, Lock, Eye, EyeOff, ShieldCheck } from 'lucide-react';

const schema = z.object({
  senhaAtual: z.string().min(1, 'Informe a senha atual.'),
  novaSenha: z.string()
    .min(8, 'A nova senha deve ter ao menos 8 caracteres.')
    .regex(/[A-Z]/, 'Deve conter ao menos uma letra maiúscula.')
    .regex(/[0-9]/, 'Deve conter ao menos um número.'),
  confirmar: z.string().min(1, 'Confirme a nova senha.'),
}).refine(d => d.novaSenha === d.confirmar, {
  message: 'As senhas não coincidem.',
  path: ['confirmar'],
});
type FormData = z.infer<typeof schema>;

function PasswordInput({ label, reg, error, ...props }: { label: string; reg: object; error?: string; [k: string]: unknown }) {
  const [show, setShow] = useState(false);
  return (
    <div className="space-y-1.5">
      <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest">{label}</label>
      <div className="relative">
        <input
          {...(reg as object)}
          type={show ? 'text' : 'password'}
          className="w-full px-4 py-3.5 pr-12 bg-[#0a0a0a] border border-white/10 rounded-xl text-white text-sm placeholder:text-slate-700 outline-none transition-all"
          onFocus={(e) => { e.target.style.borderColor = 'var(--color-primary-ring)'; e.target.style.boxShadow = '0 0 0 1px var(--color-primary-ring)'; }}
          onBlur={(e) => { e.target.style.borderColor = 'rgba(255,255,255,0.1)'; e.target.style.boxShadow = 'none'; }}
          {...(props as object)}
        />
        <button type="button" onClick={() => setShow(v => !v)} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white transition-colors">
          {show ? <EyeOff size={15} /> : <Eye size={15} />}
        </button>
      </div>
      {error && <p className="text-xs text-red-400">{error}</p>}
    </div>
  );
}

export default function TrocaSenhaPage() {
  const { usuario } = useAuth();
  const navigate = useNavigate();
  const [success, setSuccess] = useState(false);
  const [erro, setErro] = useState('');
  const [loading, setLoading] = useState(false);

  const { register, handleSubmit, formState: { errors }, watch } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  const novaSenha = watch('novaSenha', '');

  const strength = (() => {
    let s = 0;
    if (novaSenha.length >= 8) s++;
    if (/[A-Z]/.test(novaSenha)) s++;
    if (/[0-9]/.test(novaSenha)) s++;
    if (/[^A-Za-z0-9]/.test(novaSenha)) s++;
    return s;
  })();

  const getStrengthColor = (i: number) => {
    if (i >= strength) return 'bg-white/10';
    const colors = ['bg-red-500', 'bg-orange-500', 'bg-amber-400', 'bg-primary'];
    return colors[strength - 1] || 'bg-white/10';
  };

  const strengthLabel = ['Muito fraca', 'Fraca', 'Média', 'Forte'][strength - 1] || '';

  const onSubmit = useCallback(async (data: FormData) => {
    try {
      setErro('');
      setLoading(true);
      await api.patch('/auth/password', {
        senhaAtual: data.senhaAtual,
        novaSenha: data.novaSenha,
      });

      // Atualizar localStorage para evitar redirect loop
      updateLocalUsuario({ trocarSenha: false });

      setSuccess(true);
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { mensagem?: string } } })?.response?.data?.mensagem;
      setErro(msg || 'Erro ao alterar senha.');
    } finally {
      setLoading(false);
    }
  }, []);

  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 bg-[#0a0a0a]">
        <div className="text-center space-y-4 max-w-sm">
          <div className="size-20 rounded-full flex items-center justify-center mx-auto"
            style={{ backgroundColor: 'var(--color-primary-bg)', borderColor: 'var(--color-primary-border)', borderWidth: 1 }}>
            <ShieldCheck size={36} style={{ color: 'var(--color-primary)' }} />
          </div>
          <h2 className="text-2xl font-black text-white">Senha Alterada!</h2>
          <p className="text-slate-500 text-sm">Sua senha foi atualizada com sucesso.</p>
          <button
            onClick={() => {
              const user = localStorage.getItem('usuario');
              if (user) {
                try {
                  const parsed = JSON.parse(user);
                  if (parsed.tipo === 'administrador') navigate('/admin', { replace: true });
                  else if (parsed.tipo === 'super_admin') navigate('/super', { replace: true });
                  else navigate('/dashboard', { replace: true });
                } catch {
                  navigate('/login', { replace: true });
                }
              } else {
                navigate('/login', { replace: true });
              }
            }}
            className="w-full py-4 text-black font-black uppercase tracking-widest text-sm rounded-xl hover:brightness-110 transition-all"
            style={{ backgroundColor: 'var(--color-primary)' }}
          >
            Ir para o Painel
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white">
      <header className="sticky top-0 z-40 bg-[#161616]/95 backdrop-blur border-b border-white/5 px-4 py-4">
        <div className="max-w-md mx-auto flex items-center gap-4">
          <button onClick={() => navigate(-1)} className="text-primary hover:scale-110 transition-transform">
            <ArrowLeft size={22} />
          </button>
          <h1 className="font-black text-base uppercase tracking-widest">Segurança</h1>
        </div>
      </header>

      <main className="max-w-md mx-auto p-6 pt-8 space-y-8">
        <div>
          <div className="size-12 rounded-xl flex items-center justify-center mb-4"
            style={{ backgroundColor: 'var(--color-primary-bg)', borderColor: 'var(--color-primary-border)', borderWidth: 1 }}>
            <Lock size={22} style={{ color: 'var(--color-primary)' }} />
          </div>
          <h2 className="text-2xl font-black italic uppercase">Alterar Senha</h2>
          <p className="text-slate-500 text-xs mt-1">Usuário: <span className="text-slate-300 font-bold">{usuario?.email}</span></p>
        </div>

        {erro && (
          <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-xs font-bold">{erro}</div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <PasswordInput
            label="Senha Atual"
            reg={register('senhaAtual')}
            error={errors.senhaAtual?.message}
            placeholder="••••••••"
          />

          <div className="space-y-2">
            <PasswordInput
              label="Nova Senha"
              reg={register('novaSenha')}
              error={errors.novaSenha?.message}
              placeholder="Mínimo 8 caracteres"
            />
            {novaSenha && (
              <div className="space-y-1">
                <div className="flex gap-1">
                  {[0,1,2,3].map(i => (
                    <div key={i} className={`h-1 flex-1 rounded-full transition-all ${getStrengthColor(i)}`} />
                  ))}
                </div>
                <p className="text-[10px] font-bold text-slate-500">Força: <span className="text-slate-300">{strengthLabel}</span></p>
              </div>
            )}
          </div>

          <PasswordInput
            label="Confirmar Nova Senha"
            reg={register('confirmar')}
            error={errors.confirmar?.message}
            placeholder="Repita a nova senha"
          />

          <button
            type="submit"
            disabled={loading}
            className="w-full py-4 text-black font-black uppercase tracking-widest text-sm rounded-xl shadow-lg transition-all active:scale-[0.98] disabled:opacity-60 flex items-center justify-center gap-2 mt-6"
            style={{
              backgroundColor: 'var(--color-primary)',
              boxShadow: '0 10px 15px -3px color-mix(in srgb, var(--color-primary) 10%, transparent)',
            }}
          >
            {loading
              ? <div className="w-5 h-5 border-2 border-black border-t-transparent rounded-full animate-spin" />
              : <><ShieldCheck size={16} /> Salvar Nova Senha</>
            }
          </button>
        </form>
      </main>
    </div>
  );
}
