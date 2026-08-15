import { useState, useCallback, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Eye, EyeOff, LogIn, ShieldCheck, CheckCircle2, Clock3, LayoutDashboard, Users } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { resetPalette, forceBatePontosDefaults } from '../utils/palette';
import BrandMark from '../components/BrandMark';

const loginSchema = z.object({
  email: z.string().email('E-mail inválido.'),
  senha: z.string().min(6, 'A senha deve ter ao menos 6 caracteres.'),
});

type FormData = z.infer<typeof loginSchema>;

const HIGHLIGHTS = [
  { icon: <CheckCircle2 size={16} />, title: 'Ponto, relatórios e equipe', copy: 'Tudo no mesmo lugar, sem trocar de sistema a cada tarefa.' },
  { icon: <LayoutDashboard size={16} />, title: 'Visão clara por perfil', copy: 'Colaborador, administrador e super admin entram no fluxo certo.' },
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
        setErro('Muitas tentativas de login. Por segurança, o acesso ficou temporariamente bloqueado por 15 minutos.');
      } else {
        setErro(responseData?.mensagem || 'Credenciais incorretas ou erro no servidor. Tente novamente.');
      }
    } finally {
      setLoading(false);
    }
  }, [login, navigate]);

  return (
    <div className="relative min-h-[100dvh] overflow-hidden text-white">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(30,79,214,0.24),transparent_28%),radial-gradient(circle_at_bottom_right,rgba(79,140,255,0.16),transparent_22%)]" />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-36 bg-gradient-to-b from-white/10 to-transparent opacity-40" />

      <main className="relative mx-auto grid min-h-[100dvh] max-w-7xl gap-8 px-4 py-8 lg:grid-cols-[1.08fr_0.92fr] lg:items-center lg:px-8 lg:py-12">
        <section className="order-2 lg:order-1 lg:pr-8">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/6 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-slate-200 backdrop-blur-sm">
            <ShieldCheck size={12} className="text-[var(--color-primary)]" />
            Novo sistema visual
          </div>

          <div className="mt-6 max-w-2xl space-y-6">
            <BrandMark variant="stacked" tone="dark" className="max-w-[170px] sm:max-w-[210px]" />

            <div className="space-y-4">
              <h1 className="max-w-xl text-4xl font-black leading-[0.95] tracking-tight text-white sm:text-5xl lg:text-6xl">
                Controle de ponto com aparência mais clara, confiável e consistente.
              </h1>
              <p className="max-w-xl text-base leading-7 text-slate-300 sm:text-lg">
                A mesma plataforma de sempre, agora com identidade Educore, navegação mais limpa e uma base visual pronta para escalar entre login, dashboards e áreas administrativas.
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              {HIGHLIGHTS.map((item) => (
                <article key={item.title} className="rounded-3xl border border-white/10 bg-white/5 p-4 backdrop-blur-sm">
                  <div className="mb-3 inline-flex size-9 items-center justify-center rounded-2xl bg-[var(--color-primary-bg)] text-[var(--color-primary)]">
                    {item.icon}
                  </div>
                  <h2 className="text-sm font-semibold text-white">{item.title}</h2>
                  <p className="mt-1 text-sm leading-6 text-slate-400">{item.copy}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="order-1 lg:order-2">
          <div className="relative rounded-[32px] border border-white/10 bg-[#081325]/90 p-5 shadow-[0_24px_80px_rgba(3,8,20,0.55)] backdrop-blur-2xl sm:p-8">
            <div className="absolute inset-0 rounded-[32px] bg-[linear-gradient(180deg,rgba(255,255,255,0.06),transparent_34%)] pointer-events-none" />

            <div className="relative flex items-start justify-between gap-4">
              <div>
                <BrandMark variant="horizontal" tone="dark" className="max-w-[160px]" />
                <p className="mt-4 max-w-sm text-sm leading-6 text-slate-400">
                  Acceso seguro para colaboradores, administradores y super administradores.
                </p>
              </div>
              <div className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-300">
                Acesso seguro
              </div>
            </div>

            <div className="relative mt-8 space-y-2">
              <h2 className="text-2xl font-black tracking-tight text-white sm:text-3xl">
                Entrar no sistema
              </h2>
              <p className="text-sm leading-6 text-slate-400">
                Usa teu e-mail e tua senha para seguir o fluxo da empresa.
              </p>
            </div>

            {erro && (
              <div className={`relative mt-6 rounded-2xl border p-4 text-sm ${
                isRateLimit
                  ? 'border-amber-400/25 bg-amber-400/10 text-amber-100'
                  : 'border-red-400/25 bg-red-500/10 text-red-100'
              }`}>
                {isRateLimit && <span className="mb-1 block text-[10px] font-black uppercase tracking-[0.2em] text-amber-200">Acceso temporalmente bloqueado</span>}
                <p>{erro}</p>
              </div>
            )}

            <form onSubmit={handleSubmit(onSubmit)} className="relative mt-6 space-y-5">
              <div className="space-y-2">
                <label className="block text-[10px] font-black uppercase tracking-[0.22em] text-slate-400">Correo electrónico</label>
                <input
                  {...register('email')}
                  type="email"
                  placeholder="tu@email.com"
                  autoComplete="email"
                  className="w-full rounded-2xl border border-white/10 bg-[#06101d] px-4 py-3.5 text-sm text-white outline-none transition-[border-color,box-shadow,transform] placeholder:text-slate-600 focus:border-[var(--color-primary-ring)] focus:shadow-[0_0_0_4px_rgba(30,79,214,0.14)]"
                />
                {errors.email && <p className="text-xs text-red-300">{errors.email.message}</p>}
              </div>

              <div className="space-y-2">
                <label className="block text-[10px] font-black uppercase tracking-[0.22em] text-slate-400">Contraseña</label>
                <div className="relative">
                  <input
                    {...register('senha')}
                    type={showSenha ? 'text' : 'password'}
                    placeholder="••••••••"
                    autoComplete="current-password"
                    className="w-full rounded-2xl border border-white/10 bg-[#06101d] px-4 py-3.5 pr-12 text-sm text-white outline-none transition-[border-color,box-shadow,transform] placeholder:text-slate-600 focus:border-[var(--color-primary-ring)] focus:shadow-[0_0_0_4px_rgba(30,79,214,0.14)]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowSenha(v => !v)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 transition-colors hover:text-white"
                    aria-label={showSenha ? 'Ocultar senha' : 'Mostrar senha'}
                  >
                    {showSenha ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
                {errors.senha && <p className="text-xs text-red-300">{errors.senha.message}</p>}
              </div>

              <button
                type="submit"
                disabled={loading}
                className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-[var(--color-primary)] px-4 py-3.5 text-sm font-black uppercase tracking-[0.18em] text-[var(--color-primary-text)] shadow-[0_16px_30px_rgba(30,79,214,0.28)] transition-transform active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? (
                  <div className="size-5 animate-spin rounded-full border-2 border-black/70 border-t-transparent" />
                ) : (
                  <>
                    <LogIn size={16} />
                    Entrar
                  </>
                )}
              </button>
            </form>

            <div className="relative mt-7 rounded-3xl border border-white/10 bg-white/5 p-4">
              <p className="mb-3 flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.22em] text-slate-400">
                <Users size={12} className="text-[var(--color-primary)]" />
                O que você verá ao entrar
              </p>
              <ul className="space-y-2 text-sm leading-6 text-slate-300">
                <li>• Painel de assistência com indicadores claros</li>
                <li>• Gestão de usuários, cursos, turmas e cargos</li>
                <li>• Faturamento e status de assinatura para administradores</li>
              </ul>
            </div>

            <div className="relative mt-6 flex items-center justify-between text-[10px] font-semibold uppercase tracking-[0.22em] text-slate-500">
              <span>© BatePontos Padrão</span>
              <button
                onClick={() => navigate('/solicitar-assinatura')}
                className="inline-flex items-center gap-1 text-slate-300 transition-colors hover:text-white"
              >
                Solicitar teste
                <span aria-hidden>→</span>
              </button>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
