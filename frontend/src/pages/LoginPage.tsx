import { useState, useCallback, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAuth } from '../contexts/AuthContext';
import { resetPalette } from '../utils/palette';
import { Eye, EyeOff, LogIn } from 'lucide-react';

const loginSchema = z.object({
  email: z.string().email('E-mail inválido.'),
  senha: z.string().min(6, 'A senha deve ter ao menos 6 caracteres.'),
});
type FormData = z.infer<typeof loginSchema>;

const BATEPONTOS_PRIMARY = '#a6d63d';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [showSenha, setShowSenha] = useState(false);
  const [erro, setErro] = useState('');
  const [loading, setLoading] = useState(false);
  const [isRateLimit, setIsRateLimit] = useState(false);

  // Força tema BatePontosApp ao montar a página (reset + defaults explícitos)
  useEffect(() => {
    resetPalette();

    const ROOT = document.documentElement;
    ROOT.style.setProperty('--color-primary', BATEPONTOS_PRIMARY);
    ROOT.style.setProperty('--color-primary-rgb', '166, 214, 61');
    ROOT.style.setProperty('--color-primary-bg', 'rgba(166, 214, 61, 0.15)');
    ROOT.style.setProperty('--color-primary-hover', 'rgba(166, 214, 61, 0.85)');
    ROOT.style.setProperty('--color-primary-ring', 'rgba(166, 214, 61, 0.5)');
    ROOT.style.setProperty('--color-primary-text', '#000000');
    ROOT.style.setProperty('--color-primary-border', 'rgba(166, 214, 61, 0.3)');
    ROOT.style.removeProperty('--logo-url');
  }, []);

  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = useCallback(async (data: FormData) => {
    try {
      setErro('');
      setIsRateLimit(false);
      setLoading(true);
      await login(data.email, data.senha);

      // AuthContext already set user; navigate based on role
      const stored = localStorage.getItem('usuario');
      if (stored) {
        const user = JSON.parse(stored);
        if (user.trocarSenha) {
          navigate('/trocar-senha', { replace: true });
          return;
        }
        navigate(user.tipo === 'administrador' || user.tipo === 'super_admin' ? '/admin' : '/dashboard', { replace: true });
      }
    } catch (err: unknown) {
      const responseData = (err as { response?: { data?: { codigo?: string; mensagem?: string } } })?.response?.data;
      if (responseData?.codigo === 'RATE_LIMIT') {
        setIsRateLimit(true);
        setErro('Muitas tentativas de login. Por segurança, a conta foi bloqueada temporariamente. Aguarde 15 minutos e tente novamente.');
      } else {
        setErro(responseData?.mensagem || 'Credenciais incorretas ou erro no servidor. Tente novamente.');
      }
    } finally {
      setLoading(false);
    }
  }, [login, navigate]);

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-[#0a0a0a]">
      <div className="w-full max-w-sm">
        {/* Logo Area */}
        <div className="flex flex-col items-center mb-10">
          <div className="w-48 mb-6 rounded-2xl overflow-hidden shadow-2xl">
            <div className="p-6 bg-[#161616] border border-white/5 rounded-2xl flex items-center justify-center">
              <h2 className="font-black text-2xl tracking-tighter" style={{ color: BATEPONTOS_PRIMARY }}>
                BP
              </h2>
            </div>
          </div>
          <p className="text-[10px] font-black uppercase tracking-[0.3em]" style={{ color: BATEPONTOS_PRIMARY }}>
            BatePontosApp · Sistema de Ponto
          </p>
        </div>

        {/* Card */}
        <div className="bg-[#161616] rounded-2xl border border-white/5 p-8 shadow-2xl">
          <h1 className="text-xl font-black text-white mb-6 uppercase tracking-tight">Entrar</h1>

          {erro && (
            <div className={`mb-4 p-3 rounded-xl text-xs font-bold border ${
              isRateLimit
                ? 'bg-amber-500/10 border-amber-500/30 text-amber-400'
                : 'bg-red-500/10 border-red-500/20 text-red-400'
            }`}>
              {isRateLimit && <span className="block mb-1 font-black uppercase tracking-wider text-[10px]">⏱ Acesso temporariamente bloqueado</span>}
              {erro}
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <div>
              <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">E-mail</label>
              <input
                {...register('email')}
                type="email"
                placeholder="seu@email.com.br"
                autoComplete="email"
                className="w-full px-4 py-3.5 bg-[#0a0a0a] border border-white/10 rounded-xl text-white text-sm placeholder:text-slate-600 outline-none transition-all"
                style={{ borderColor: `${BATEPONTOS_PRIMARY}40` }}
                onFocus={(e) => { e.target.style.borderColor = `${BATEPONTOS_PRIMARY}80`; }}
                onBlur={(e) => { e.target.style.borderColor = 'rgba(255,255,255,0.1)'; }}
              />
              {errors.email && <p className="mt-1 text-xs text-red-400">{errors.email.message}</p>}
            </div>

            <div>
              <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Senha</label>
              <div className="relative">
                <input
                  {...register('senha')}
                  type={showSenha ? 'text' : 'password'}
                  placeholder="••••••••"
                  autoComplete="current-password"
                  className="w-full px-4 py-3.5 pr-12 bg-[#0a0a0a] border border-white/10 rounded-xl text-white text-sm placeholder:text-slate-600 outline-none transition-all"
                  style={{ borderColor: `${BATEPONTOS_PRIMARY}40` }}
                  onFocus={(e) => { e.target.style.borderColor = `${BATEPONTOS_PRIMARY}80`; }}
                  onBlur={(e) => { e.target.style.borderColor = 'rgba(255,255,255,0.1)'; }}
                />
                <button
                  type="button"
                  onClick={() => setShowSenha(v => !v)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white transition-colors"
                >
                  {showSenha ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {errors.senha && <p className="mt-1 text-xs text-red-400">{errors.senha.message}</p>}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-4 text-black font-black uppercase tracking-widest text-sm rounded-xl shadow-lg transition-all active:scale-[0.98] disabled:opacity-60 flex items-center justify-center gap-2"
              style={{ backgroundColor: BATEPONTOS_PRIMARY, boxShadow: `0 10px 15px -3px ${BATEPONTOS_PRIMARY}20` }}
              onMouseEnter={(e) => { e.currentTarget.style.filter = 'brightness(1.1)'; }}
              onMouseLeave={(e) => { e.currentTarget.style.filter = 'brightness(1)'; }}
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-black border-t-transparent rounded-full animate-spin" />
              ) : (
                <><LogIn size={16} />Entrar</>
              )}
            </button>
          </form>
        </div>

        <p className="text-center text-slate-600 text-[10px] font-black uppercase tracking-[0.2em] mt-8">
          © 2024 BatePontosApp
        </p>

        {/* Link Solicitar Assinatura */}
        <div className="mt-6 text-center">
          <p className="text-slate-500 text-[10px] font-bold uppercase tracking-wider mb-2">
            Não tem empresa ainda?
          </p>
          <button
            onClick={() => navigate('/solicitar-assinatura')}
            className="inline-flex items-center gap-1.5 text-primary hover:underline font-bold text-sm"
          >
            Solicitar assinatura · 15 dias grátis
          </button>
        </div>
      </div>
    </div>
  );
}