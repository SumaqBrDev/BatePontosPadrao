import { Request, Response, NextFunction } from 'express';
import prisma from '../utils/prisma';
import { ForbiddenError, UnauthorizedError } from '../utils/errors';

/**
 * Middleware que verifica se a empresa do usuário autenticado tem assinatura ativa
 * Permite acesso se:
 * - status === 'active'
 * - status === 'trialing' E trialEndsAt > now
 * - status === 'past_due' (grace period - Stripe retries)
 * 
 * Bloqueia se:
 * - status === 'canceled'
 * - status === 'incomplete'
 * - status === 'incomplete_expired'
 * - status === 'unpaid'
 * - status === 'trialing' E trialEndsAt < now (trial expirado)
 * 
 * Rotas que SEMPRE têm acesso (bypass):
 * - /api/stripe/* (checkout, portal, webhook, status, cancel)
 * - /api/auth/* (login, logout, refresh, password)
 * - /api/public/* (solicitar-assinatura)
 * - /api/super/* (super admin)
 */
export async function exigirAssinaturaAtiva(req: Request, _res: Response, next: NextFunction) {
  // Verificar se usuário está autenticado
  if (!req.usuario) {
    throw new UnauthorizedError('Não autenticado.');
  }

  // Super admin bypass
  if (req.usuario.tipo === 'super_admin') {
    return next();
  }

  // Rotas que não precisam de assinatura ativa
  // Inside a mounted Express router, req.path is relative to the router
  // (for example `/checkout`). Include baseUrl to evaluate the full API path.
  const path = `${req.baseUrl}${req.path}`;
  const allowlistPaths = [
    '/api/stripe/checkout',
    '/api/stripe/portal',
    '/api/stripe/status',
    '/api/stripe/cancel',
    '/api/stripe/webhook',
    '/api/public/solicitar-assinatura',
    '/api/auth/login',
    '/api/auth/logout',
    '/api/auth/refresh',
    '/api/auth/password',
    '/api/auth/admin/reset-password',
  ];

  // Verificar se a rota está na allowlist
  const isAllowlisted = allowlistPaths.some(p => path.startsWith(p)) ||
    path.startsWith('/api/stripe/') ||
    path.startsWith('/api/auth/') ||
    path.startsWith('/api/public/') ||
    path.startsWith('/api/super/');

  if (isAllowlisted) {
    return next();
  }

  // Buscar assinatura da empresa
  const empresaId = req.usuario.empresaId;
  if (!empresaId) {
    throw new ForbiddenError('Usuário não vinculado a uma empresa.');
  }

  const assinatura = await prisma.assinatura.findUnique({
    where: { empresaId },
    select: {
      status: true,
      trialEndsAt: true,
      currentPeriodEnd: true,
      cancelAtPeriodEnd: true,
      stripeCustomerId: true,
      stripeSubscriptionId: true,
    },
  });

  // Se não tem assinatura, verificar se a empresa tem trialEndsAt
  if (!assinatura) {
    const empresa = await prisma.empresa.findUnique({
      where: { id: empresaId },
      select: { trialEndsAt: true, stripeCustomerId: true },
    });

    // Se empresa tem trialEndsAt no futuro, permitir (trial ativo)
    if (empresa?.trialEndsAt && new Date(empresa.trialEndsAt) > new Date()) {
      return next();
    }

    // Sem assinatura e sem trial válido
    throw new ForbiddenError(
      'Sua assinatura expirou ou não está ativa. Acesse a página de assinatura para renovar.',
      'SUBSCRIPTION_REQUIRED',
      {
        trialEndsAt: empresa?.trialEndsAt,
        daysRemaining: empresa?.trialEndsAt 
          ? Math.max(0, Math.ceil((new Date(empresa.trialEndsAt).getTime() - Date.now()) / (1000 * 60 * 60 * 24)))
          : 0,
      }
    );
  }

  const now = new Date();
  const status = assinatura.status as string;

  // Status que permitem acesso
  const allowedStatuses = ['active', 'past_due'];
  
  // Trial ativo
  const isTrialActive = status === 'trialing' && assinatura.trialEndsAt && new Date(assinatura.trialEndsAt) > now;

  // Verificar acesso
  const hasAccess = allowedStatuses.includes(status) || isTrialActive;

  if (!hasAccess) {
    let message = 'Sua assinatura não está ativa.';
    let trialEndsAt: Date | null = null;
    let daysRemaining = 0;

    if (status === 'trialing' && assinatura.trialEndsAt && new Date(assinatura.trialEndsAt) <= now) {
      message = 'Seu período de teste de 30 dias (1º mês grátis) expirou. Assine para continuar usando o sistema.';
      trialEndsAt = assinatura.trialEndsAt;
    } else if (status === 'canceled') {
      message = 'Sua assinatura foi cancelada. Renove na página de assinatura para reativar.';
      if (assinatura.currentPeriodEnd) {
        trialEndsAt = assinatura.currentPeriodEnd;
        daysRemaining = Math.max(0, Math.ceil((new Date(assinatura.currentPeriodEnd).getTime() - now.getTime()) / (1000 * 60 * 60 * 24)));
      }
    } else if (['incomplete', 'incomplete_expired', 'unpaid'].includes(status)) {
      message = 'Pagamento pendente ou falhou. Complete o pagamento na página de assinatura.';
    }

    throw new ForbiddenError(message, 'SUBSCRIPTION_REQUIRED', {
      status: assinatura.status,
      trialEndsAt: assinatura.trialEndsAt,
      currentPeriodEnd: assinatura.currentPeriodEnd,
      cancelAtPeriodEnd: assinatura.cancelAtPeriodEnd,
      daysRemaining: isTrialActive && assinatura.trialEndsAt
        ? Math.ceil((new Date(assinatura.trialEndsAt).getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
        : daysRemaining,
      stripeCustomerId: assinatura.stripeCustomerId,
    });
  }

  // Acesso permitido - adicionar info de assinatura ao request para uso posterior
  req.assinatura = {
    status: assinatura.status,
    trialEndsAt: assinatura.trialEndsAt,
    currentPeriodEnd: assinatura.currentPeriodEnd,
    stripeCustomerId: assinatura.stripeCustomerId,
    stripeSubscriptionId: assinatura.stripeSubscriptionId,
  };

  next();
}

// Estender tipo Request
declare global {
  namespace Express {
    interface Request {
      assinatura?: {
        status: string;
        trialEndsAt: Date | null;
        currentPeriodEnd: Date | null;
        stripeCustomerId: string;
        stripeSubscriptionId: string | null;
      };
    }
  }
}