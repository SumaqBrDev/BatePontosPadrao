import { useState, useCallback, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Eye, EyeOff, LogIn, CheckCircle2, Clock3, LayoutDashboard, Users } from 'lucide-react';
import { useAuth } from '../contexts/useAuth';
import axios from 'axios';
import { resetPalette, forceBatePontosDefaults } from '../utils/palette';
import BrandMark from '../components/BrandMark';

const loginSchema = z.object({
  email: z.string().max(50, 'O e-mail deve ter no máximo 50 caracteres.').email('E-mail inválido.'),
  senha: z.string().min(6, 'A senha deve ter ao menos 6 caracteres.').max(25, 'A senha deve ter no máximo 25 caracteres.'),
});

type FormData = z.infer<typeof loginSchema>;

const HIGHLIGHTS = [
  { icon: <CheckCircle2 size={16} />, title: 'Ponto, relatórios e equipe', copy: 'Tudo no mesmo lugar, sem trocar de sistema a cada tarefa.' },
  { icon: <LayoutDashboard size={16} />, title: 'Visão clara por perfil', copy: 'Colaborador e administrador entram no fluxo certo.' },
  { icon: <Clock3 size={16} />, title: 'Branding consistente', copy: 'Login neutro, área interna com a identidade da empresa.' },
];

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [showSenha, setShowSenha] = useState(false);
  const [erro, setErro] = useState('');
  const [loading, setLoading] = useState(false);
  const [isRateLimit, setIsRateLimit] = useState(false);

  useEffect(() => {
    resetPalette();
    forceBatePontosDefaults();
    const apiOrigin = import.meta.env.VITE_API_URL || 'http://localhost:3001';
    void axios.get(`${apiOrigin}/health`, { timeout: 5000 }).catch(() => undefined);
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

      const stored = localStorage.getItem('usuario');
      if (stored) {
        const user = JSON.parse(stored);
        if (user.trocarSenha && (user.tipo === 'colaborador' || user.tipo === 'professor')) {
          navigate('/trocar-senha', { replace: true });
          return;
        }
        navigate(user.tipo === 'administrador' || user.tipo === 'super_admin' ? '/admin' : '/dashboard', { replace: true });
      }
    } catch (err: unknown) {
      const responseData = (err as { response?: { data?: { codigo?: string; mensagem?: string } } })?.response?.data;
      if (responseData?.codigo === 'RATE_LIMIT') {
        setIsRateLimit(true);
        setErro('Muitas tentativas de login. Por segurança, o acesso ficou temporariamente bloqueado por 15 minutos.');
      } else {
        setErro(responseData?.mensagem || 'Credenciais incorretas ou erro no servidor. Tente novamente.');
      }
    } finally {
      setLoading(false);
    }
  }, [login, navigate]);

  return (
    <div className="min-h-[100dvh] bg-[#f4f7fb] text-slate-900">
      <main className="grid min-h-[100dvh] lg:grid-cols-[1.08fr_0.92fr]">
        <section className="relative min-h-[42rem] overflow-hidden bg-slate-950 lg:min-h-[100dvh]">
          <img
            src="https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1600&q=80"
            alt="Edifício corporativo moderno"
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-[linear-gradient(135deg,rgba(22,84,216,0.82)_0%,rgba(26,98,216,0.68)_45%,rgba(14,23,38,0.14)_100%)]" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_78%_18%,rgba(255,204,122,0.34),transparent_28%),linear-gradient(180deg,transparent_20%,rgba(6,11,24,0.18)_100%)]" />
          <div className="absolute inset-x-0 top-0 h-24 bg-[#0F1E3D]" aria-hidden="true" />

          <div className="relative flex h-full min-h-[42rem] flex-col justify-between px-6 py-6 sm:px-8 sm:py-8 lg:px-10 lg:py-10">
            <div>
              <BrandMark variant="horizontal" tone="dark" className="max-w-[150px] sm:max-w-[180px]" />

              <div className="mt-3 max-w-[32rem] pb-2 sm:pb-4 lg:pb-2">
                <p className="mb-4 inline-flex items-center rounded-full border border-white/25 bg-white/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-white/85 backdrop-blur-sm">
                  Acesso seguro para equipes
                </p>
                <h1 className="max-w-[22ch] text-[2rem] font-extrabold leading-[1.02] tracking-[-0.035em] text-white drop-shadow-[0_2px_14px_rgba(0,0,0,0.28)] sm:text-[2.65rem] lg:text-[3.1rem]">
                Controle o ponto, organize suas equipes e acompanhe o aprendizado em uma plataforma que evolui com o seu negócio.
                </h1>
                <p className="mt-6 max-w-xl text-base leading-7 text-white/85 sm:text-lg">
                  Um login com a mesma seriedade da operação: visual claro, hierarquia forte e a segurança que o seu time precisa para entrar sem distrações.
                </p>
              </div>
            </div>

            <div className="grid max-w-[26rem] gap-3 sm:grid-cols-3">
              {HIGHLIGHTS.map((item) => (
                <article key={item.title} className="rounded-2xl border border-white/18 bg-white/10 p-4 text-white shadow-[0_16px_40px_rgba(5,14,32,0.18)] backdrop-blur-md">
                  <div className="mb-3 inline-flex size-9 items-center justify-center rounded-xl bg-white/12 text-white">
                    {item.icon}
                  </div>
                  <h2 className="text-sm font-semibold leading-5">{item.title}</h2>
                  <p className="mt-1 text-sm leading-6 text-white/75">{item.copy}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="flex items-center justify-center px-4 py-8 sm:px-8 lg:px-12 lg:py-10">
          <div className="w-full max-w-[29rem]">
            <div className="rounded-[28px] border border-slate-200 bg-white px-5 py-6 shadow-[0_18px_60px_rgba(15,23,42,0.07)] sm:px-8 sm:py-8 lg:px-10 lg:py-9">
              <div className="text-center">
                <BrandMark variant="horizontal" tone="light" className="mx-auto max-w-[165px]" />
                <h2 className="mt-7 text-3xl font-bold tracking-[-0.04em] text-slate-900 sm:text-[2rem]">
                  Bem-vindo de volta
                </h2>
                <p className="mt-2 text-sm leading-6 text-slate-500 sm:text-base">
                  Faça login para continuar.
                </p>
              </div>

              {erro && (
                <div className={`mt-6 rounded-2xl border p-4 text-sm ${
                  isRateLimit
                    ? 'border-amber-200 bg-amber-50 text-amber-900'
                    : 'border-red-200 bg-red-50 text-red-700'
                }`} role="alert" aria-live="assertive" aria-atomic="true">
                  {isRateLimit && <span className="mb-1 block text-[10px] font-semibold uppercase tracking-[0.18em] text-amber-700">Acesso temporariamente bloqueado</span>}
                  <p>{erro}</p>
                </div>
              )}

              <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-5">
                <div className="space-y-2.5">
                  <label htmlFor="login-email" className="block text-sm font-medium text-slate-700">Email</label>
                  <input
                    id="login-email"
                    {...register('email')}
                    type="email"
                    maxLength={50}
                    placeholder="seu@email.com"
                    autoComplete="email"
                    className="h-12 w-full rounded-xl border border-slate-300 bg-white px-4 text-sm text-slate-900 outline-none transition-[border-color,box-shadow] placeholder:text-slate-400 focus:border-primary focus:ring-4 focus:ring-primary/12"
                  />
                  {errors.email && <p className="text-xs text-red-600">{errors.email.message}</p>}
                </div>

                <div className="space-y-2.5">
                  <label htmlFor="login-senha" className="block text-sm font-medium text-slate-700">Senha</label>
                  <div className="relative">
                    <input
                      id="login-senha"
                      {...register('senha')}
                      type={showSenha ? 'text' : 'password'}
                      maxLength={25}
                      placeholder="Sua senha"
                      autoComplete="current-password"
                      className="h-12 w-full rounded-xl border border-slate-300 bg-white px-4 pr-12 text-sm text-slate-900 outline-none transition-[border-color,box-shadow] placeholder:text-slate-400 focus:border-primary focus:ring-4 focus:ring-primary/12"
                    />
                    <button
                      type="button"
                      onClick={() => setShowSenha((v) => !v)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-slate-500 transition-colors hover:text-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
                      aria-label={showSenha ? 'Ocultar senha' : 'Mostrar senha'}
                    >
                      {showSenha ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                  {errors.senha && <p className="text-xs text-red-600">{errors.senha.message}</p>}
                </div>

                <div className="flex items-center justify-between gap-3 pt-1 text-sm">
                  <label htmlFor="remember-me" className="inline-flex items-center gap-2 text-slate-600">
                    <input id="remember-me" type="checkbox" className="size-4 rounded border-slate-300 text-primary focus:ring-primary/30" />
                    Lembrar de mim
                  </label>
                  <button
                    type="button"
                    disabled
                    className="font-medium text-slate-400"
                    aria-disabled="true"
                    title="Funcionalidad pendiente"
                  >
                    Esqueceu sua senha?
                  </button>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="mt-2 inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-primary px-4 text-sm font-semibold text-primary-text shadow-[0_12px_30px_rgba(30,79,214,0.24)] transition-all hover:bg-primary-hover active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/70 focus-visible:ring-offset-2"
                >
                  {loading ? (
                    <div className="size-5 animate-spin rounded-full border-2 border-white/70 border-t-transparent" />
                  ) : (
                    <>
                      Entrar
                      <LogIn size={16} />
                    </>
                  )}
                </button>
              </form>

              <p className="mt-5 text-center text-sm text-slate-600">
                Não tem uma conta?{' '}
                <button
                  onClick={() => navigate('/solicitar-assinatura')}
                  className="font-medium text-primary transition-colors hover:text-primary-hover"
                >
                  Cadastre-se
                </button>
              </p>

              <div className="mt-6 rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <p className="mb-3 flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">
                  <Users size={12} className="text-primary" />
                  O que você verá ao entrar
                </p>
                <ul className="space-y-2 text-sm leading-6 text-slate-600">
                  <li>• Painel de ponto com indicadores claros</li>
                  <li>• Gestão de usuários, cursos, turmas e cargos</li>
                  <li>• Faturamento e status de assinatura para administradores</li>
                </ul>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs font-medium text-slate-500">
              <a href="/termos" className="transition-colors hover:text-slate-800">Termos de Uso</a>
              <a href="/privacidade" className="transition-colors hover:text-slate-800">Privacidade</a>
              <a href="/cookies" className="transition-colors hover:text-slate-800">Cookies</a>
              <span>© 2026 Educore360 Brasil</span>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
