import { useState, useCallback, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAuth } from '../contexts/AuthContext';
import type { EmpresaBranding } from '../contexts/AuthContext';
import api from '../services/api';
import { applyPalette } from '../utils/palette';
import { Eye, EyeOff, LogIn } from 'lucide-react';

const schema = z.object({
  email: z.string().email('E-mail inválido.'),
  senha: z.string().min(1, 'Informe sua senha.'),
});
type FormData = z.infer<typeof schema>;

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [showSenha, setShowSenha] = useState(false);
  const [erro, setErro] = useState('');
  const [loading, setLoading] = useState(false);
  const [branding, setBranding] = useState<EmpresaBranding | null>(null);

  // Carrega branding público na montagem
  useEffect(() => {
    api.get('/empresa/config')
      .then(({ data }) => {
        const corPrimaria = data.dados.corPrimaria || '#a6d63d';
        const b: EmpresaBranding = {
          nome: data.dados.nome,
          slug: data.dados.slug,
          logoUrl: data.dados.logoUrl,
          corPrimaria,
        };
        setBranding(b);
        applyPalette(b.corPrimaria);
      })
      .catch(() => {
        // Fallback
        setBranding({ nome: 'BatePontosApp', slug: 'bate-pontos-app', logoUrl: null, corPrimaria: '#a6d63d' });
      });
  }, []);

  const primaria = branding?.corPrimaria || '#a6d63d';

  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  const [isRateLimit, setIsRateLimit] = useState(false);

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
            {branding?.logoUrl ? (
              <img
                src={branding.logoUrl}
                alt={branding.nome}
                className="w-full h-auto object-cover"
                onError={(e) => {
                  e.currentTarget.style.display = 'none';
                }}
              />
            ) : (
              <div className="p-6 bg-[#161616] border border-white/5 rounded-2xl flex items-center justify-center">
                <h2 className="font-black text-2xl tracking-tighter" style={{ color: primaria }}>
                  {branding?.nome?.split(' ').map(n => n[0]).slice(0, 4).join('') || 'BP'}
                </h2>
              </div>
            )}
          </div>
          <p className="text-[10px] font-black uppercase tracking-[0.3em]" style={{ color: primaria }}>
            {branding?.nome || 'Bate Pontos'} · Sistema de Ponto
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
                style={{ borderColor: `${primaria}40`, '--tw-ring-color': `${primaria}50` } as React.CSSProperties}
                onFocus={(e) => { e.target.style.borderColor = `${primaria}80`; }}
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
                  style={{ borderColor: `${primaria}40` }}
                  onFocus={(e) => { e.target.style.borderColor = `${primaria}80`; }}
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
              style={{ backgroundColor: primaria, boxShadow: `0 10px 15px -3px ${primaria}20` }}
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
          © 2024 {branding?.nome || 'Empresa'}
        </p>
      </div>
    </div>
  );
}
