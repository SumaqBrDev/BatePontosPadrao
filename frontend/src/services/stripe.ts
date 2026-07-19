// Stripe service for frontend
import { loadStripe, type Stripe } from '@stripe/stripe-js';

let stripePromise: Promise<Stripe | null>;

export function getStripe(): Promise<Stripe | null> {
  if (!stripePromise) {
    const publishableKey = import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY;
    if (!publishableKey) {
      console.error('VITE_STRIPE_PUBLISHABLE_KEY not configured');
      return Promise.resolve(null);
    }
    stripePromise = loadStripe(publishableKey);
  }
  return stripePromise;
}

export async function redirectToCheckout(sessionIdOrUrl: string): Promise<void> {
  const stripe = await getStripe();
  if (!stripe) {
    throw new Error('Stripe não carregado. Verifique VITE_STRIPE_PUBLISHABLE_KEY.');
  }
  
  // Se for uma URL completa (vinda do backend), redireciona diretamente
  if (sessionIdOrUrl.startsWith('http')) {
    window.location.href = sessionIdOrUrl;
    return;
  }
  
  // Senão, assume que é um sessionId e usa o método do Stripe.js
  // @ts-expect-error - redirectToCheckout exists at runtime but not in types
  const { error } = await stripe.redirectToCheckout({ sessionId: sessionIdOrUrl });
  if (error) {
    throw new Error(`Erro ao redirecionar para checkout: ${error.message}`);
  }
}

export function openCustomerPortal(portalUrl: string): void {
  window.location.href = portalUrl;
}

export function formatCurrency(amount: number, currency: string = 'BRL'): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
  }).format(amount / 100); // Stripe amounts are in cents
}

export function formatDate(date: string | Date): string {
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(new Date(date));
}

export function formatDateTime(date: string | Date): string {
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(date));
}

export function calculateDaysRemaining(endDate: string | Date): number {
  const end = new Date(endDate);
  const now = new Date();
  const diff = end.getTime() - now.getTime();
  return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)));
}

export function getSubscriptionStatusLabel(status: string): { label: string; color: string; variant: 'success' | 'warning' | 'error' | 'info' } {
  const statusMap: Record<string, { label: string; color: string; variant: 'success' | 'warning' | 'error' | 'info' }> = {
    active: { label: 'Ativa', color: 'text-green-400', variant: 'success' },
    trialing: { label: 'Em teste', color: 'text-blue-400', variant: 'info' },
    past_due: { label: 'Pagamento pendente', color: 'text-amber-400', variant: 'warning' },
    canceled: { label: 'Cancelada', color: 'text-red-400', variant: 'error' },
    incomplete: { label: 'Incompleta', color: 'text-amber-400', variant: 'warning' },
    incomplete_expired: { label: 'Expirada (incompleta)', color: 'text-red-400', variant: 'error' },
    unpaid: { label: 'Não paga', color: 'text-red-400', variant: 'error' },
    none: { label: 'Sem assinatura', color: 'text-slate-400', variant: 'info' },
  };
  return statusMap[status] || { label: status, color: 'text-slate-400', variant: 'info' };
}

// CPF validation (Brazilian algorithm)
export function validateCPF(cpf: string): boolean {
  const numbers = cpf.replace(/\D/g, '');
  
  if (numbers.length !== 11) return false;
  if (/^(\d)\1{10}$/.test(numbers)) return false;
  
  // First check digit
  let sum = 0;
  for (let i = 0; i < 9; i++) {
    sum += parseInt(numbers.charAt(i), 10) * (10 - i);
  }
  let remainder = (sum * 10) % 11;
  if (remainder === 10 || remainder === 11) remainder = 0;
  if (remainder !== parseInt(numbers.charAt(9), 10)) return false;
  
  // Second check digit
  sum = 0;
  for (let i = 0; i < 10; i++) {
    sum += parseInt(numbers.charAt(i), 10) * (11 - i);
  }
  remainder = (sum * 10) % 11;
  if (remainder === 10 || remainder === 11) remainder = 0;
  if (remainder !== parseInt(numbers.charAt(10), 10)) return false;
  
  return true;
}

export function formatCPF(cpf: string): string {
  const numbers = cpf.replace(/\D/g, '');
  if (numbers.length !== 11) return cpf;
  return numbers.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4');
}

export function maskCPFInput(value: string): string {
  const numbers = value.replace(/\D/g, '').slice(0, 11);
  if (numbers.length <= 3) return numbers;
  if (numbers.length <= 6) return `${numbers.slice(0, 3)}.${numbers.slice(3)}`;
  if (numbers.length <= 9) return `${numbers.slice(0, 3)}.${numbers.slice(3, 6)}.${numbers.slice(6)}`;
  return `${numbers.slice(0, 3)}.${numbers.slice(3, 6)}.${numbers.slice(6, 9)}-${numbers.slice(9)}`;
}