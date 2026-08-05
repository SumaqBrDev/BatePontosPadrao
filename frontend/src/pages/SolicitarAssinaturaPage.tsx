import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Mail, User, CreditCard, Loader2, AlertCircle, CheckCircle } from 'lucide-react';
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
      <div className="min-h-screen bg-[#0a0a0a] text-white flex items-center justify-center px-4">
        <div className="max-w-md w-full bg-[#161616] rounded-2xl border border-white/5 p-8 text-center">
          <div className="mx-auto mb-6 size-16 rounded-full flex items-center justify-center" style={{ backgroundColor: 'var(--color-primary-bg)' }}>
            <CheckCircle size={32} style={{ color: 'var(--color-primary)' }} />
          </div>
          <h1 className="font-black text-xl mb-3">Empresa criada com sucesso!</h1>
          <p className="text-slate-400 text-sm mb-6">
            Você tem <strong>15 dias grátis</strong> para testar o sistema.
          </p>
          <p className="text-slate-500 text-xs">Redirecionando para o login...</p>
          <div className="mt-4 size-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white flex items-center justify-center px-4 py-12">
      <div className="max-w-md w-full bg-[#161616] rounded-2xl border border-white/5 p-8">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="mx-auto mb-4 size-12 rounded-xl flex items-center justify-center" style={{ backgroundColor: 'var(--color-primary-bg)' }}>
            <CreditCard size={24} style={{ color: 'var(--color-primary)' }} />
          </div>
          <h1 className="font-black text-xl tracking-tight">Solicitar Assinatura</h1>
          <p className="text-slate-400 text-sm mt-1">Crie sua empresa e ganhe 15 dias grátis</p>
        </div>

        {errorMessage && (
          <div className="mb-6 p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm flex items-center gap-2">
            <AlertCircle size={16} />
            {errorMessage}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Email */}
          <div>
            <label htmlFor="email" className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1.5">
              E-mail
            </label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 size-5 text-slate-600" />
              <input
                id="email"
                name="email"
                type="email"
                value={formData.email}
                onChange={handleChange}
                className="w-full pl-10 pr-4 py-3 bg-[#0a0a0a] border rounded-xl text-sm text-white placeholder:text-slate-700 outline-none transition-all"
                style={{
                  borderColor: errors.email ? 'rgb(239, 68, 68)' : 'rgba(255,255,255,0.1)',
                }}
                placeholder="seu@email.com"
                autoComplete="email"
                disabled={loading}
              />
            </div>
            {errors.email && (
              <p className="mt-1 text-[10px] text-red-400 flex items-center gap-1">
                <AlertCircle size={10} /> {errors.email}
              </p>
            )}
          </div>

          {/* Nomes */}
          <div>
            <label htmlFor="nomes" className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1.5">
              Nome completo
            </label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 -translate-y-1/2 size-5 text-slate-600" />
              <input
                id="nomes"
                name="nomes"
                type="text"
                value={formData.nomes}
                onChange={handleChange}
                className="w-full pl-10 pr-4 py-3 bg-[#0a0a0a] border rounded-xl text-sm text-white placeholder:text-slate-700 outline-none transition-all"
                style={{
                  borderColor: errors.nomes ? 'rgb(239, 68, 68)' : 'rgba(255,255,255,0.1)',
                }}
                placeholder="João da Silva"
                autoComplete="name"
                disabled={loading}
              />
            </div>
            {errors.nomes && (
              <p className="mt-1 text-[10px] text-red-400 flex items-center gap-1">
                <AlertCircle size={10} /> {errors.nomes}
              </p>
            )}
          </div>

          {/* CPF */}
          <div>
            <label htmlFor="cpf" className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1.5">
              CPF (apenas números)
            </label>
            <div className="relative">
              <CreditCard className="absolute left-3 top-1/2 -translate-y-1/2 size-5 text-slate-600" />
              <input
                id="cpf"
                name="cpf"
                type="text"
                value={formData.cpf}
                onChange={handleChange}
                className="w-full pl-10 pr-4 py-3 bg-[#0a0a0a] border rounded-xl text-sm text-white placeholder:text-slate-700 outline-none transition-all"
                style={{
                  borderColor: errors.cpf ? 'rgb(239, 68, 68)' : 'rgba(255,255,255,0.1)',
                }}
                placeholder="000.000.000-00"
                maxLength={14}
                autoComplete="off"
                disabled={loading}
              />
            </div>
            {errors.cpf && (
              <p className="mt-1 text-[10px] text-red-400 flex items-center gap-1">
                <AlertCircle size={10} /> {errors.cpf}
              </p>
            )}
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 rounded-xl font-black text-sm uppercase tracking-widest transition-all active:scale-[0.98] disabled:opacity-60"
            style={{
              backgroundColor: 'var(--color-primary)',
              color: 'var(--color-primary-text)',
              boxShadow: '0 10px 15px -3px color-mix(in srgb, var(--color-primary) 20%, transparent)',
            }}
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
        <div className="mt-6 pt-6 border-t border-white/5 text-center">
          <p className="text-[10px] text-slate-500 uppercase tracking-wider font-bold mb-2">
            O que acontece depois?
          </p>
          <ul className="text-[11px] text-slate-400 space-y-1 text-left max-w-xs mx-auto">
            <li className="flex items-center gap-2">✓ Empresa + admin criados instantaneamente</li>
            <li className="flex items-center gap-2">✓ 15 dias de teste grátis (sem cartão)</li>
            <li className="flex items-center gap-2">✓ Acesso total: ponto, relatórios, equipe</li>
            <li className="flex items-center gap-2">✓ Após trial: R$ 60/mês para continuar</li>
          </ul>
        </div>

        {/* Login link */}
        <div className="mt-6 text-center">
          <p className="text-[10px] text-slate-500">
            Já tem empresa?{' '}
            <button
              onClick={() => navigate('/login')}
              className="text-primary hover:underline font-bold"
            >
              Fazer login
            </button>
          </p>
        </div>
      </div>    </div>
  );
}