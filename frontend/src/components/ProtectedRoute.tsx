import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

export type Role = 'super_admin' | 'administrador' | 'colaborador' | 'professor';

interface Props {
  allowedRoles?: Role[];
  /**
   * Caminhos que ignoram a checagem de papel (whitelist antes do role check —
   * D8). Ainda exigem autenticação e as demais regras (trocarSenha/assinatura).
   */
  whitelist?: string[];
}

export default function ProtectedRoute({ allowedRoles, whitelist }: Props) {
  const { isAuthenticated, isLoading, usuario } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-canvas">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!isAuthenticated) return <Navigate to="/login" replace />;

  // D8 — whitelist antes do role check: rotas de utilidade autenticadas
  // (ex.: /trocar-senha) ficam acessíveis a qualquer perfil logado.
  const naWhitelist = whitelist?.some(
    (p) => location.pathname === p || location.pathname.startsWith(p + '/')
  );

  if (!naWhitelist && allowedRoles && usuario && !allowedRoles.includes(usuario.tipo)) {
    // Redirecionar para a área apropriada baseada no role do usuário
    if (usuario.tipo === 'super_admin') {
      return <Navigate to="/super" replace />;
    }
    if (usuario.tipo === 'administrador') {
      return <Navigate to="/admin" replace />;
    }
    return <Navigate to="/dashboard" replace />;
  }

  // Verificar trocarSenha para qualquer role (exceto super_admin que não tem flag)
  // IMPORTANTE: não redirecionar se já estiver na página de trocar senha
  // senão cria loop infinito e tela preta
  if (usuario?.trocarSenha && location.pathname !== '/trocar-senha') {
    return <Navigate to="/trocar-senha" replace />;
  }

  // Verificar status de assinatura para administradores
  if (usuario?.tipo === 'administrador') {
    const status = usuario.subscriptionStatus;
    const trialEndsAt = usuario.trialEndsAt ? new Date(usuario.trialEndsAt) : null;
    const now = new Date();
    const isTrialExpired = status === 'trialing' && trialEndsAt && trialEndsAt <= now;

    // Permitir acesso se: trial ativo, status active, ou past_due (grace period)
    const hasAccess = !status || status === 'active' || (status === 'trialing' && !isTrialExpired) || status === 'past_due';

    if (!hasAccess) {
      // Redirecionar para página de assinatura
      return <Navigate to="/admin/assinatura" replace />;
    }
  }

  return <Outlet />;
}
