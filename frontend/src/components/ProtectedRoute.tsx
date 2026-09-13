import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/useAuth';

export type Role = 'super_admin' | 'administrador' | 'colaborador' | 'professor';

interface Props {
  allowedRoles?: Role[];
  /**
   * Caminhos que ignoram a checagem de papel (whitelist antes do role check —
   * D8). Ainda exigem autenticação e as demais regras (trocarSenha/assinatura).
   */
  whitelist?: string[];
  /**
   * PER-18 (LGPD) — pula o gate de re-consentimento. Usado APENAS pela rota de
   * recuperação `/privacidade/reconsentimento` (e equivalentes), que precisa
   * ficar acessível exatamente para quem está pendente. Logout, páginas legais
   * e a rota de troca de senha continuam acessíveis via whitelist/rotas públicas.
   */
  skipConsentGate?: boolean;
}

export default function ProtectedRoute({ allowedRoles, whitelist, skipConsentGate }: Props) {
  const { isAuthenticated, isLoading, usuario, consentimentoPendente, consentStatusCarregado } = useAuth();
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

  // A troca obrigatória vale somente para colaboradores/professores.
  // IMPORTANTE: não redirecionar se já estiver na página de trocar senha
  // senão cria loop infinito e tela preta
  const precisaTrocarSenha =
    usuario?.trocarSenha === true && (usuario.tipo === 'colaborador' || usuario.tipo === 'professor');
  if (precisaTrocarSenha && location.pathname !== '/trocar-senha') {
    return <Navigate to="/trocar-senha" replace />;
  }

  // PER-18 (LGPD) — gate de re-consentimento para usuários existentes.
  // - super_admin é isento (mesma política do middleware backend).
  // - A rota de recuperação (/privacidade/reconsentimento) é a exceção.
  // - Rotas whitelist (ex.: /trocar-senha) e a própria reconsentimento ficam
  //   acessíveis para que o usuário nunca fique preso sem recuperação.
  // - Enquanto o status não carrega, mostramos o spinner (evita "flash" do
  //   destino para quem está pendente); falha de carregamento é fail-open.
  const exigeConsentimento = usuario?.tipo === 'colaborador' || usuario?.tipo === 'professor';
  const precisaAguardarStatus =
    exigeConsentimento && !consentStatusCarregado && !skipConsentGate && !naWhitelist;

  if (precisaAguardarStatus) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-canvas">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const consentPendente =
    exigeConsentimento && consentimentoPendente && !skipConsentGate && !naWhitelist;

  if (consentPendente && location.pathname !== '/privacidade/reconsentimento') {
    return (
      <Navigate
        to="/privacidade/reconsentimento"
        replace
        state={{ from: location.pathname + location.search }}
      />
    );
  }

  // Verificar status de assinatura para administradores
  if (usuario?.tipo === 'administrador') {
    const status = usuario.subscriptionStatus;
    const trialEndsAt = usuario.trialEndsAt ? new Date(usuario.trialEndsAt) : null;
    const now = new Date();
    const isTrialExpired = status === 'trialing' && trialEndsAt && trialEndsAt <= now;

    // Permitir acesso se: trial ativo, status active, ou past_due (grace period)
    const hasAccess = !status || status === 'active' || (status === 'trialing' && !isTrialExpired) || status === 'past_due';

    // The subscription page must remain accessible when the plan is missing,
    // expired, or has a payment issue; otherwise this guard redirects to the
    // current URL forever and the SPA appears blank.
    if (!hasAccess && location.pathname !== '/admin/assinatura') {
      // Redirecionar para página de assinatura
      return <Navigate to="/admin/assinatura" replace />;
    }
  }

  return <Outlet />;
}
