import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Mail, User, CreditCard, Loader2, AlertCircle, ShieldCheck, Lock } from 'lucide-react';
import { btnPrimary, inputCls, labelCls, btnOutline } from '../components/ui';
import api from '../services/api';
import type { DocumentoLegalPublico } from '../components/LegalDocViewer';
import { TIPOS_OPCIONAIS } from '../types/consent';
import { validarCPF } from '../utils/cpf';
import { useAuth } from '../contexts/useAuth';

/**
 * PER-18 (LGPD) — auto-signup com consentimento explícito.
 *
 * Regras implementadas (plano, Task 007):
 * - Consentimento OBRIGATÓRIO (termos + privacidade) começa DESMARCADO em todo
 *   formulário novo; o envio fica bloqueado até a aceitação explícita.
 * - Consentimentos OPCIONAIS (marketing, newsletter) são controles separados e
 *   NUNCA bloqueiam o cadastro.
 * - A versão dos documentos é carregada do servidor antes do envio; se o
 *   metadata não carregar, o cadastro é BLOQUEADO com erro recuperável — nunca
 *   se envia consentimento não verificável.
 * - O payload envia apenas intenção (tipo + concedido [+ versão como intenção]);
 *   o servidor resolve a versão vigente e persiste a evidência na MESMA
 *   transação do cadastro. IP/user-agent NÃO são coletados (aguarda DPO).
 */
export default function SolicitarAssinaturaPage() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [formData, setFormData] = useState({
    email: '',
    nomes: '',
    cpf: '',
    senha: '',
    confirmarSenha: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  const [errorMessage, setErrorMessage] = useState('');

  // LGPD (PER-18) — estado de consentimento
  const [aceiteObrigatorio, setAceiteObrigatorio] = useState(false);
  const [opcionais, setOpcionais] = useState<Record<string, boolean>>({
    marketing: false,
    newsletter: false,
  });
  const [erroConsentimento, setErroConsentimento] = useState('');
  const [docsLegais, setDocsLegais] = useState<DocumentoLegalPublico[] | null>(null);
  const [docsLoading, setDocsLoading] = useState(true);
  const [docsErro, setDocsErro] = useState('');

  /** Carrega o metadata dos documentos legais vigentes (fonte: servidor). */
  const carregarDocsLegais = useCallback(async () => {
    setDocsLoading(true);
    setDocsErro('');
    try {
      const { data } = await api.get<{ sucesso: boolean; dados: DocumentoLegalPublico[] }>(
        '/public/legal-docs'
      );
      if (data.sucesso && Array.isArray(data.dados)) {
        setDocsLegais(data.dados);
      } else {
        setDocsLegais(null);
        setDocsErro('Não foi possível carregar os documentos legais. Tente novamente.');
      }
    } catch {
      setDocsLegais(null);
      setDocsErro('Não foi possível carregar os documentos legais. Tente novamente.');
    } finally {
      setDocsLoading(false);
    }
  }, []);

  useEffect(() => {
    void carregarDocsLegais();
  }, [carregarDocsLegais]);

  const versaoVigente = (tipo: string): number | undefined =>
    docsLegais?.find((d) => d.tipo === tipo)?.versao;

  const validateField = (name: string, value: string, senhaAtual = formData.senha): string => {
    switch (name) {
      case 'email':
        if (!value) return 'E-mail é obrigatório';
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return 'E-mail inválido';
        return '';
      case 'nomes':
        if (!value) return 'Nome completo é obrigatório';
        if (value.trim().length < 3) return 'Nome deve ter ao menos 3 caracteres';
        return '';
      case 'cpf':
        if (!value) return 'CPF é obrigatório';
        if (!/^\d{11}$/.test(value.replace(/\D/g, ''))) return 'CPF deve ter 11 dígitos';
        if (!validarCPF(value)) return 'CPF inválido. Verifique os dígitos verificadores';
        return '';
      case 'senha':
        if (!value) return 'Senha é obrigatória';
        if (value.length < 8) return 'Senha deve ter ao menos 8 caracteres';
        return '';
      case 'confirmarSenha':
        if (!value) return 'Confirme sua senha';
        if (value !== senhaAtual) return 'As senhas não coincidem';
        return '';
      default:
        return '';
    }
  };

  const formatCPF = (digits: string): string => {
    const d = digits.replace(/\D/g, '').slice(0, 11);
    if (d.length <= 3) return d;
    if (d.length <= 6) return `${d.slice(0, 3)}.${d.slice(3)}`;
    if (d.length <= 9) return `${d.slice(0, 3)}.${d.slice(3, 6)}.${d.slice(6)}`;
    return `${d.slice(0, 3)}.${d.slice(3, 6)}.${d.slice(6, 9)}-${d.slice(9)}`;
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    let formattedValue = value;

    if (name === 'cpf') {
      // Only allow digits, then apply visual mask
      const digits = value.replace(/\D/g, '').slice(0, 11);
      formattedValue = formatCPF(digits);
    }

    setFormData(prev => ({ ...prev, [name]: formattedValue }));
    setErrors(prev => ({
      ...prev,
      [name]: validateField(name, formattedValue, name === 'senha' ? formattedValue : formData.senha),
      ...(name === 'senha' && formData.confirmarSenha
        ? { confirmarSenha: validateField('confirmarSenha', formData.confirmarSenha, formattedValue) }
        : {}),
    }));
  };

  const handleAceiteObrigatorio = (checked: boolean) => {
    setAceiteObrigatorio(checked);
    if (checked) setErroConsentimento('');
  };

  const handleOpcional = (tipo: string, checked: boolean) => {
    setOpcionais(prev => ({ ...prev, [tipo]: checked }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // LGPD — nunca enviar sem metadata legal carregada (consentimento verificável)
    if (docsLoading) {
      setErrorMessage('Aguarde o carregamento dos documentos legais para continuar.');
      return;
    }
    if (docsErro || !docsLegais) {
      setErrorMessage('Não foi possível verificar os documentos legais. Tente novamente.');
      return;
    }

    // Validação dos campos do formulário
    const newErrors: Record<string, string> = {};
    Object.keys(formData).forEach(key => {
      const error = validateField(key, formData[key as keyof typeof formData]);
      if (error) newErrors[key] = error;
    });

    // LGPD — aceite obrigatório explícito e desmarcado por padrão
    if (!aceiteObrigatorio) {
      setErroConsentimento(
        'Você precisa aceitar os Termos de Serviço e a Política de Privacidade para criar sua conta.'
      );
    }

    if (Object.keys(newErrors).length > 0 || !aceiteObrigatorio) {
      setErrors(newErrors);
      return;
    }

    setLoading(true);
    setErrorMessage('');

    try {
      const cpfClean = formData.cpf.replace(/\D/g, '');
      const versaoTerms = versaoVigente('terms');
      const versaoPrivacy = versaoVigente('privacy');

      // Intenção de consentimento: o servidor valida e resolve a versão vigente.
      const consentimentos = [
        { tipo: 'terms', concedido: aceiteObrigatorio, ...(versaoTerms !== undefined ? { versao: versaoTerms } : {}) },
        { tipo: 'privacy', concedido: aceiteObrigatorio, ...(versaoPrivacy !== undefined ? { versao: versaoPrivacy } : {}) },
        ...TIPOS_OPCIONAIS.map(({ tipo }) => ({
          tipo,
          concedido: opcionais[tipo] === true,
        })),
      ];

      await api.post('/public/solicitar-assinatura', {
        email: formData.email,
        nomes: formData.nomes.trim(),
        cpf: cpfClean,
        senha: formData.senha,
        consentimentos,
        locale: 'pt-BR',
      });

      // The user already chose and confirmed this password, so authenticate
      // immediately and take the new administrator to the main dashboard.
      await login(formData.email.trim(), formData.senha);
      navigate('/admin', { replace: true });
    } catch (err: unknown) {
      const error = err as { response?: { data?: { mensagem?: string } } };
      setErrorMessage(error.response?.data?.mensagem || 'Erro ao criar empresa. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };


  const fieldError = (name: string): string => errors[name] || '';

  return (
    <div className="min-h-[100dvh] bg-canvas text-slate-900 flex items-center justify-center px-4 py-12">
      <div className="max-w-md w-full bg-white rounded-xl border border-slate-200 shadow-sm p-8">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="mx-auto mb-4 size-12 rounded-xl flex items-center justify-center bg-primary/10">
            <CreditCard size={24} className="text-primary" />
          </div>
          <h1 className="text-xl font-bold tracking-tight text-slate-900">Solicitar Assinatura</h1>
          <p className="text-slate-500 text-sm mt-1">Crie sua empresa e ganhe 1º mês grátis</p>
        </div>

        {errorMessage && (
          <div className="mb-6 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-center gap-2">
            <AlertCircle size={16} />
            {errorMessage}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5" noValidate>
          {/* Email */}
          <div>
            <label htmlFor="email" className={labelCls}>
              E-mail
            </label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 size-5 text-slate-400" />
              <input
                id="email"
                name="email"
                type="email"
                value={formData.email}
                onChange={handleChange}
                className={`${inputCls} pl-10 ${fieldError('email') ? 'border-red-400 focus:border-red-500 focus:ring-red-500/15' : ''}`}
                placeholder="seu@email.com"
                autoComplete="email"
                disabled={loading}
              />
            </div>
            {errors.email && (
              <p className="mt-1 text-xs text-red-600 flex items-center gap-1">
                <AlertCircle size={12} /> {errors.email}
              </p>
            )}
          </div>

          {/* Nomes */}
          <div>
            <label htmlFor="nomes" className={labelCls}>
              Nome completo
            </label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 -translate-y-1/2 size-5 text-slate-400" />
              <input
                id="nomes"
                name="nomes"
                type="text"
                value={formData.nomes}
                onChange={handleChange}
                className={`${inputCls} pl-10 ${fieldError('nomes') ? 'border-red-400 focus:border-red-500 focus:ring-red-500/15' : ''}`}
                placeholder="João da Silva"
                autoComplete="name"
                disabled={loading}
              />
            </div>
            {errors.nomes && (
              <p className="mt-1 text-xs text-red-600 flex items-center gap-1">
                <AlertCircle size={12} /> {errors.nomes}
              </p>
            )}
          </div>

          {/* CPF */}
          <div>
            <label htmlFor="cpf" className={labelCls}>
              CPF (apenas números)
            </label>
            <div className="relative">
              <CreditCard className="absolute left-3 top-1/2 -translate-y-1/2 size-5 text-slate-400" />
              <input
                id="cpf"
                name="cpf"
                type="text"
                value={formData.cpf}
                onChange={handleChange}
                className={`${inputCls} pl-10 ${fieldError('cpf') ? 'border-red-400 focus:border-red-500 focus:ring-red-500/15' : ''}`}
                placeholder="000.000.000-00"
                maxLength={14}
                autoComplete="off"
                disabled={loading}
              />
            </div>
            {errors.cpf && (
              <p className="mt-1 text-xs text-red-600 flex items-center gap-1">
                <AlertCircle size={12} /> {errors.cpf}
              </p>
            )}
          </div>

          {/* Senha */}
          <div>
            <label htmlFor="senha" className={labelCls}>
              Senha inicial
            </label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 size-5 text-slate-400" />
              <input
                id="senha"
                name="senha"
                type="password"
                value={formData.senha}
                onChange={handleChange}
                className={`${inputCls} pl-10 ${fieldError('senha') ? 'border-red-400 focus:border-red-500 focus:ring-red-500/15' : ''}`}
                placeholder="Mínimo 8 caracteres"
                autoComplete="new-password"
                disabled={loading}
              />
            </div>
            {errors.senha && (
              <p className="mt-1 text-xs text-red-600 flex items-center gap-1">
                <AlertCircle size={12} /> {errors.senha}
              </p>
            )}
          </div>

          {/* Confirm password */}
          <div>
            <label htmlFor="confirmarSenha" className={labelCls}>
              Confirmar senha
            </label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 size-5 text-slate-400" />
              <input
                id="confirmarSenha"
                name="confirmarSenha"
                type="password"
                value={formData.confirmarSenha}
                onChange={handleChange}
                className={`${inputCls} pl-10 ${fieldError('confirmarSenha') ? 'border-red-400 focus:border-red-500 focus:ring-red-500/15' : ''}`}
                placeholder="Repita sua senha"
                autoComplete="new-password"
                disabled={loading}
              />
            </div>
            {errors.confirmarSenha && (
              <p className="mt-1 text-xs text-red-600 flex items-center gap-1">
                <AlertCircle size={12} /> {errors.confirmarSenha}
              </p>
            )}
          </div>

          {/* LGPD (PER-18) — consentimento */}
          <fieldset className="space-y-4 border-t border-slate-200 pt-5">
            <legend className="flex items-center gap-2 text-sm font-bold text-slate-900">
              <ShieldCheck size={16} className="text-primary" />
              Consentimento (LGPD)
            </legend>

            {/* Metadados legais — bloqueia envio se não carregar */}
            {docsLoading && (
              <p className="flex items-center gap-2 text-xs text-slate-500">
                <Loader2 size={14} className="animate-spin text-primary" />
                Carregando documentos legais...
              </p>
            )}

            {!docsLoading && (docsErro || !docsLegais) && (
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
                <p className="flex items-start gap-2">
                  <AlertCircle size={14} className="mt-0.5 shrink-0" />
                  Não foi possível verificar os documentos legais vigentes. O cadastro fica
                  bloqueado até a verificação — tente novamente.
                </p>
                <button
                  type="button"
                  onClick={() => void carregarDocsLegais()}
                  className={`${btnOutline} mt-3 px-3 py-1.5 text-xs`}
                >
                  Tentar novamente
                </button>
              </div>
            )}

            {/* Obrigatório: termos + privacidade (desmarcado por padrão) */}
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={aceiteObrigatorio}
                  onChange={(e) => handleAceiteObrigatorio(e.target.checked)}
                  disabled={loading || docsLoading || !!docsErro}
                  aria-describedby={erroConsentimento ? 'erro-consentimento' : undefined}
                  aria-invalid={!!erroConsentimento}
                  className="mt-0.5 size-4 rounded border-slate-300 text-primary focus:ring-primary/30"
                />
                <span className="text-sm leading-6 text-slate-700">
                  Li e aceito os{' '}
                  <a
                    href="/termos"
                    className="font-semibold text-primary underline decoration-primary/40 underline-offset-2 hover:decoration-primary"
                  >
                    Termos de Serviço
                  </a>{' '}
                  e a{' '}
                  <a
                    href="/privacidade"
                    className="font-semibold text-primary underline decoration-primary/40 underline-offset-2 hover:decoration-primary"
                  >
                    Política de Privacidade
                  </a>
                  . <strong>Obrigatório</strong> para criar a conta.
                </span>
              </label>
              {erroConsentimento && (
                <p
                  id="erro-consentimento"
                  role="alert"
                  className="mt-2 text-xs text-red-600 flex items-center gap-1"
                >
                  <AlertCircle size={12} /> {erroConsentimento}
                </p>
              )}
            </div>

            {/* Opcionais: separados, nunca bloqueiam o cadastro */}
            <div className="space-y-3">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                Comunicações opcionais (não são necessárias para usar o serviço)
              </p>
              {TIPOS_OPCIONAIS.map(({ tipo, rotulo, descricao }) => (
                <label key={tipo} className="flex items-start gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={opcionais[tipo] === true}
                    onChange={(e) => handleOpcional(tipo, e.target.checked)}
                    disabled={loading || docsLoading}
                    className="mt-0.5 size-4 rounded border-slate-300 text-primary focus:ring-primary/30"
                  />
                  <span className="text-sm leading-6 text-slate-700">
                    <span className="font-medium">{rotulo}</span>
                    <span className="block text-xs text-slate-500">{descricao}</span>
                  </span>
                </label>
              ))}
              <p className="text-[11px] leading-5 text-slate-400">
                Você pode revogar esses consentimentos a qualquer momento em{' '}
                <span className="font-medium text-slate-500">Privacidade → Consentimentos</span>{' '}
                após entrar no sistema. Consulte a{' '}
                <a href="/cookies" className="font-semibold text-primary underline decoration-primary/40 underline-offset-2 hover:decoration-primary">
                  Política de Cookies
                </a>{' '}
                para detalhes.
              </p>
            </div>
          </fieldset>

          {/* Submit — desabilitado enquanto o aceite obrigatório estiver desmarcado */}
          <button
            type="submit"
            disabled={loading || !aceiteObrigatorio || docsLoading || !!docsErro}
            className={`${btnPrimary} w-full py-3`}
            title={aceiteObrigatorio ? undefined : 'Aceite os Termos de Serviço e a Política de Privacidade para continuar'}
          >
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <Loader2 size={18} className="animate-spin" /> Criando empresa...
              </span>
            ) : (
              'Criar empresa e iniciar trial grátis'
            )}
          </button>
        </form>

        {/* Info */}
        <div className="mt-6 pt-6 border-t border-slate-200 text-center">
          <p className="text-[11px] text-slate-500 uppercase tracking-wider font-semibold mb-2">
            O que acontece depois?
          </p>
          <ul className="text-xs text-slate-500 space-y-1 text-left max-w-xs mx-auto">
            <li className="flex items-center gap-2">✓ Empresa + admin criados instantaneamente</li>
            <li className="flex items-center gap-2">✓ 1º mês grátis (trial de 30 dias, sem cartão)</li>
            <li className="flex items-center gap-2">✓ Acesso total: ponto, relatórios, equipe</li>
            <li className="flex items-center gap-2">✓ Após o trial: R$ 450/mês ou R$ 5.100/ano para continuar</li>
            <li className="flex items-center gap-2">✓ O acesso inicial usa a senha definida no formulário</li>
          </ul>
        </div>

        {/* Login link */}
        <div className="mt-6 text-center">
          <p className="text-xs text-slate-500">
            Já tem empresa?{' '}
            <button
              onClick={() => navigate('/login')}
              className="text-primary hover:underline font-semibold"
            >
              Fazer login
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}
