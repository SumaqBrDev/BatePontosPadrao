import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Mail, User, CreditCard, Loader2, AlertCircle, CheckCircle } from 'lucide-react';
import { btnPrimary, inputCls, labelCls } from '../components/ui';
import api from '../services/api';

export default function SolicitarAssinaturaPage() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    email: '',
    nomes: '',
    cpf: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const validateField = (name: string, value: string): string => {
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
    setErrors(prev => ({ ...prev, [name]: validateField(name, formattedValue) }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validate all fields
    const newErrors: Record<string, string> = {};
    Object.keys(formData).forEach(key => {
      const error = validateField(key, formData[key as keyof typeof formData]);
      if (error) newErrors[key] = error;
    });

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setLoading(true);
    setErrorMessage('');

    try {
      const cpfClean = formData.cpf.replace(/\D/g, '');
      await api.post('/public/solicitar-assinatura', {
        email: formData.email,
        nomes: formData.nomes.trim(),
        cpf: cpfClean,
      });

      setSuccess(true);
      setTimeout(() => {
        navigate('/login?subscription=created');
      }, 3000);
    } catch (err: unknown) {
      const error = err as { response?: { data?: { mensagem?: string } } };
      setErrorMessage(error.response?.data?.mensagem || 'Erro ao criar empresa. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-[100dvh] bg-canvas text-slate-900 flex items-center justify-center px-4">
        <div className="max-w-md w-full bg-white rounded-xl border border-slate-200 shadow-sm p-8 text-center">
          <div className="mx-auto mb-6 size-16 rounded-full flex items-center justify-center bg-primary/10">
            <CheckCircle size={32} className="text-primary" />
          </div>
          <h1 className="text-xl font-bold text-slate-900 mb-3">Empresa criada com sucesso!</h1>
          <p className="text-slate-500 text-sm mb-6">
            Você tem <strong className="text-slate-900">15 dias grátis</strong> para testar o sistema.
          </p>
          <p className="text-slate-400 text-xs">Redirecionando para o login...</p>
          <div className="mt-4 size-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto" />
        </div>
      </div>
    );
  }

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
          <p className="text-slate-500 text-sm mt-1">Crie sua empresa e ganhe 15 dias grátis</p>
        </div>

        {errorMessage && (
          <div className="mb-6 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-center gap-2">
            <AlertCircle size={16} />
            {errorMessage}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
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

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            className={`${btnPrimary} w-full py-3`}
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
            <li className="flex items-center gap-2">✓ 15 dias de teste grátis (sem cartão)</li>
            <li className="flex items-center gap-2">✓ Acesso total: ponto, relatórios, equipe</li>
            <li className="flex items-center gap-2">✓ Após trial: R$ 60/mês para continuar</li>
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
