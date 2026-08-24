import { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAuth } from '../contexts/useAuth';
import api from '../services/api';
import AppShell from '../components/AppShell';
import { Card, inputCls, labelCls, btnPrimary, btnOutline, Spinner } from '../components/ui';
import { Lock, Eye, EyeOff, ShieldCheck, Phone, Ban, Check } from 'lucide-react';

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

// WU2 — PATCH /auth/profile só aceita telefone com dígitos (10–11).
const telefoneSchema = z.object({
  telefone: z.string()
    .regex(/^\d+$/, 'Telefone deve conter apenas dígitos.')
    .min(10, 'Telefone deve ter entre 10 e 11 dígitos (DDD + número).')
    .max(11, 'Telefone deve ter entre 10 e 11 dígitos (DDD + número).'),
});
type TelefoneForm = z.infer<typeof telefoneSchema>;

function PasswordInput({ label, reg, error, ...props }: { label: string; reg: object; error?: string; [k: string]: unknown }) {
  const [show, setShow] = useState(false);
  return (
    <div className="space-y-1.5">
      <label className={labelCls}>{label}</label>
      <div className="relative">
        <input
          {...(reg as object)}
          type={show ? 'text' : 'password'}
          className={`${inputCls} pr-12`}
          {...(props as object)}
        />
        <button type="button" onClick={() => setShow(v => !v)} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 transition-colors">
          {show ? <EyeOff size={16} /> : <Eye size={16} />}
        </button>
      </div>
      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  );
}

export default function TrocaSenhaPage() {
  const { usuario, updateUsuario } = useAuth();
  const navigate = useNavigate();
  const [success, setSuccess] = useState(false);
  const [erro, setErro] = useState('');
  const [loading, setLoading] = useState(false);

  // WU2 — telefone editável via PATCH /auth/profile (somente o próprio perfil)
  const [phoneLoading, setPhoneLoading] = useState(false);
  const [phoneErro, setPhoneErro] = useState('');
  const [phoneOk, setPhoneOk] = useState('');
  const telefoneForm = useForm<TelefoneForm>({
    resolver: zodResolver(telefoneSchema),
    defaultValues: { telefone: usuario?.telefone ?? '' },
  });

  // D5 — inabilitado é somente leitura: bloqueia alteração de senha E telefone.
  const ehInabilitado = usuario?.inhabilitado === true;
  const trocaObrigatoria = usuario?.trocarSenha === true &&
    (usuario.tipo === 'colaborador' || usuario.tipo === 'professor');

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
    if (i >= strength) return 'bg-slate-200';
    const colors = ['bg-red-500', 'bg-orange-500', 'bg-amber-400', 'bg-primary'];
    return colors[strength - 1] || 'bg-slate-200';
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
      updateUsuario({ trocarSenha: false });

      setSuccess(true);
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { mensagem?: string } } })?.response?.data?.mensagem;
      setErro(msg || 'Erro ao alterar senha.');
    } finally {
      setLoading(false);
    }
  }, [updateUsuario]);

  const irParaPainel = () => {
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
  };

  // WU2 — PATCH /auth/profile { telefone }: persiste e atualiza o localStorage.
  const salvarTelefone = useCallback(async (data: TelefoneForm) => {
    try {
      setPhoneErro('');
      setPhoneOk('');
      setPhoneLoading(true);
      const { data: res } = await api.patch('/auth/profile', { telefone: data.telefone });
      const telefoneSalvo = res?.dados?.telefone ?? data.telefone;
      updateUsuario({ telefone: telefoneSalvo });
      setPhoneOk('Telefone atualizado com sucesso.');
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { mensagem?: string } } })?.response?.data?.mensagem || 'Erro ao atualizar telefone.';
      setPhoneErro(msg);
    } finally {
      setPhoneLoading(false);
    }
  }, [updateUsuario]);

  if (success) {
    return (
      <AppShell title="Segurança" subtitle="Alterar senha">
        <div className="max-w-sm mx-auto text-center space-y-4 py-10">
          <div className="size-16 rounded-full flex items-center justify-center mx-auto bg-primary/10 border border-primary/25">
            <ShieldCheck size={30} className="text-primary" />
          </div>
          <h2 className="text-xl font-semibold text-slate-900">Senha Alterada!</h2>
          <p className="text-sm text-slate-500">Sua senha foi atualizada com sucesso.</p>
          <button onClick={irParaPainel} className={`${btnPrimary} w-full`}>
            Ir para o Painel
          </button>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell title="Segurança" subtitle="Alterar senha de acesso">
      <div className="max-w-md mx-auto space-y-5">
        {trocaObrigatoria && (
          <Card className="p-5 border-amber-200 bg-amber-50/70">
            <div className="flex items-start gap-3">
              <div className="size-10 rounded-lg bg-amber-100 border border-amber-200 flex items-center justify-center flex-shrink-0">
                <ShieldCheck size={18} className="text-amber-700" />
              </div>
              <div>
                <h2 className="text-sm font-semibold text-amber-900">Atualização de senha obrigatória</h2>
                <p className="text-xs text-amber-800 mt-1">
                  Sua senha foi definida para o primeiro acesso. Atualize-a agora para continuar usando o sistema.
                  Enquanto isso, as demais opções permanecem bloqueadas por segurança.
                </p>
              </div>
            </div>
          </Card>
        )}

        {/* D5 — inabilitado: somente leitura, mutações bloqueadas */}
        {ehInabilitado && (
          <Card className="p-5 border-red-200 bg-red-50/50">
            <div className="flex items-start gap-3">
              <div className="size-10 rounded-lg bg-red-100 border border-red-200 flex items-center justify-center flex-shrink-0">
                <Ban size={18} className="text-red-600" />
              </div>
              <div>
                <h2 className="text-sm font-semibold text-red-700">Acesso somente leitura</h2>
                <p className="text-xs text-red-600/80 mt-1">
                  Seu acesso está restrito a consulta e exportação. Não é possível alterar senha ou telefone.
                </p>
              </div>
            </div>
          </Card>
        )}

        {/* Telefone — PATCH /auth/profile */}
        <Card className="p-6 space-y-5">
          <div className="flex items-center gap-3">
            <div className="size-10 rounded-lg bg-primary/10 border border-primary/25 flex items-center justify-center">
              <Phone size={18} className="text-primary" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-slate-900">Telefone</h2>
              <p className="text-xs text-slate-500">Usado para contato e recuperação de acesso</p>
            </div>
          </div>

          {phoneErro && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-xs font-medium">{phoneErro}</div>
          )}
          {phoneOk && (
            <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-lg text-emerald-700 text-xs font-medium">{phoneOk}</div>
          )}

          {ehInabilitado ? (
            <div className="flex items-center justify-between px-4 py-3 bg-slate-50 border border-slate-200 rounded-lg">
              <span className="text-sm text-slate-500">Telefone cadastrado</span>
              <span className="text-sm font-semibold text-slate-900 tabular-nums">
                {usuario?.telefone || '—'}
              </span>
            </div>
          ) : (
            <form onSubmit={telefoneForm.handleSubmit(salvarTelefone)} className="space-y-4">
              <div>
                <label className={labelCls}>Telefone (DDD + número, só dígitos)</label>
                <input
                  {...telefoneForm.register('telefone')}
                  type="tel"
                  inputMode="numeric"
                  placeholder="47999999999"
                  className={inputCls}
                  onInput={(e) => {
                    const v = e.currentTarget.value.replace(/\D/g, '').slice(0, 11);
                    e.currentTarget.value = v;
                  }}
                />
                {telefoneForm.formState.errors.telefone && (
                  <p className="mt-1 text-xs text-red-600">{telefoneForm.formState.errors.telefone.message}</p>
                )}
              </div>
              <button type="submit" disabled={phoneLoading} className={`${btnOutline} w-full`}>
                {phoneLoading ? <Spinner className="size-4" /> : <Check size={14} />}
                Salvar Telefone
              </button>
            </form>
          )}
        </Card>

        {/* Senha — PATCH /auth/password (bloqueado para inabilitado) */}
        {!ehInabilitado && (
          <Card className="p-6 space-y-6">
            <div className="flex items-center gap-3">
              <div className="size-10 rounded-lg bg-primary/10 border border-primary/25 flex items-center justify-center">
                <Lock size={18} className="text-primary" />
              </div>
              <div>
                <h2 className="text-base font-semibold text-slate-900">Alterar Senha</h2>
                <p className="text-xs text-slate-500">Usuário: <span className="font-medium text-slate-700">{usuario?.email}</span></p>
              </div>
            </div>

            {erro && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-xs font-medium">{erro}</div>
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
                        <div key={i} className={`h-1 flex-1 rounded-full transition-colors ${getStrengthColor(i)}`} />
                      ))}
                    </div>
                    <p className="text-xs font-medium text-slate-500">Força: <span className="text-slate-700">{strengthLabel}</span></p>
                  </div>
                )}
              </div>

              <PasswordInput
                label="Confirmar Nova Senha"
                reg={register('confirmar')}
                error={errors.confirmar?.message}
                placeholder="Repita a nova senha"
              />

              <button type="submit" disabled={loading} className={`${btnPrimary} w-full`}>
                {loading ? <Spinner className="size-5" /> : <><ShieldCheck size={16} /> Salvar Nova Senha</>}
              </button>
            </form>
          </Card>
        )}
      </div>
    </AppShell>
  );
}
