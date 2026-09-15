import bcrypt from 'bcryptjs';
import { Request, Response } from 'express';
import Stripe from 'stripe';
import prisma from '../utils/prisma';
import { ForbiddenError, NotFoundError, ValidationError, UnauthorizedError } from '../utils/errors';
import { AuthPayload } from '../middlewares/auth';
import { z } from 'zod';

// Initialize Stripe
const stripeKey = process.env.STRIPE_SECRET_KEY || 'sk_test_dummy';
if (!process.env.STRIPE_SECRET_KEY) {
  console.warn('⚠️ AVISO: STRIPE_SECRET_KEY no está definida. La integración con Stripe fallará.');
}
const stripe = new Stripe(stripeKey, {
  apiVersion: '2026-06-24.dahlia',
  typescript: true,
});

// Schemas
const checkoutSchema = z.object({
  // Plano selecionado na UI: 'monthly' (padrão) ou 'annual'.
  // Nunca aceitamos priceId arbitrário do cliente — apenas IDs whitelisted via env.
  plan: z.enum(['monthly', 'annual']).optional().default('monthly'),
});

const cancelSchema = z.object({
  cancelAtPeriodEnd: z.boolean().optional().default(true),
});

// Helper: Get or create Stripe Customer for empresa
async function getOrCreateStripeCustomer(empresaId: string): Promise<string> {
  const empresa = await prisma.empresa.findUnique({
    where: { id: empresaId },
    select: { id: true, nome: true, slug: true, stripeCustomerId: true },
  });

  if (!empresa) throw new NotFoundError('Empresa');

  // If already has Stripe customer, return it
  if (empresa.stripeCustomerId) {
    // Verify customer exists in Stripe
    try {
      await stripe.customers.retrieve(empresa.stripeCustomerId);
      return empresa.stripeCustomerId;
    } catch {
      // Customer deleted in Stripe, create new one
    }
  }

  // Find admin user for email
  const admin = await prisma.usuario.findFirst({
    where: { empresaId, tipo: 'administrador', deletedAt: null },
    select: { email: true, nomeCompleto: true },
  });

  // Create Stripe Customer
  const customer = await stripe.customers.create({
    email: admin?.email ?? undefined,
    name: empresa.nome,
    metadata: {
      empresaId: empresa.id,
      empresaSlug: empresa.slug,
    },
  });

  // Save customer ID to empresa
  await prisma.empresa.update({
    where: { id: empresaId },
    data: { stripeCustomerId: customer.id },
  });

  return customer.id;
}

// Helper: Get or create Assinatura record
// Período de teste padrão: 30 dias (primeiro mês grátis)
const TRIAL_PERIOD_DAYS = parseInt(process.env.TRIAL_PERIOD_DAYS || '30', 10);

async function getOrCreateAssinatura(empresaId: string, stripeCustomerId: string) {
  let assinatura = await prisma.assinatura.findUnique({
    where: { empresaId },
  });

  if (!assinatura) {
    // Get trial end date from empresa
    const empresa = await prisma.empresa.findUnique({
      where: { id: empresaId },
      select: { trialEndsAt: true, criadoEm: true },
    });

    const trialEndsAt = empresa?.trialEndsAt ?? new Date(empresa!.criadoEm.getTime() + TRIAL_PERIOD_DAYS * 24 * 60 * 60 * 1000);

    assinatura = await prisma.assinatura.create({
      data: {
        empresaId,
        stripeCustomerId,
        status: 'trialing',
        trialEndsAt,
      },
    });
  }

  return assinatura;
}

// POST /api/public/solicitar-assinatura
export async function solicitarAssinatura(req: Request, res: Response) {
  const schema = z.object({
    email: z.string().email('E-mail inválido.'),
    nomes: z.string().min(3, 'Nomes completos são obrigatórios.'),
    cpf: z.string().length(11, 'CPF deve ter 11 dígitos.').regex(/^\d+$/, 'CPF deve conter apenas números.'),
  });

  const { email, nomes, cpf } = schema.parse(req.body);

  // Validate CPF (Brazilian algorithm)
  if (!validarCPF(cpf)) {
    throw new ValidationError('CPF inválido.');
  }

  // Check if email already exists
  const emailExistente = await prisma.usuario.findFirst({
    where: { email: { equals: email, mode: 'insensitive' }, deletedAt: null },
  });
  if (emailExistente) throw new ValidationError('E-mail já está em uso.');

  // Check if CPF already exists
  const cpfExistente = await prisma.usuario.findFirst({
    where: { cpf, deletedAt: null },
  });
  if (cpfExistente) throw new ValidationError('CPF já está cadastrado.');

  // Generate slug from email
  const baseSlug = email.split('@')[0].toLowerCase().replace(/[^a-z0-9-]/g, '-');
  let slug = baseSlug;
  let counter = 1;
  while (await prisma.empresa.findUnique({ where: { slug } })) {
    slug = `${baseSlug}-${counter}`;
    counter++;
  }

  // Create empresa + admin + assinatura in transaction
  const resultado = await prisma.$transaction(async (tx) => {
    const empresa = await tx.empresa.create({
      data: {
        nome: `${nomes}'s Company`,
        slug,
        // trialEndsAt will be 30 days from now by default (primeiro mês grátis)
        trialEndsAt: new Date(Date.now() + TRIAL_PERIOD_DAYS * 24 * 60 * 60 * 1000),
      },
    });

    await tx.configuracaoEmpresa.create({
      data: {
        empresaId: empresa.id,
        cargaHorariaDiaria: 480,
        tempoAlmocoMaximo: 60,
      },
    });

    const hash = await bcrypt.hash('TempPass123!', 12);
    const admin = await tx.usuario.create({
      data: {
        nomeCompleto: nomes,
        email,
        cpf,
        senhaHash: hash,
        tipo: 'administrador',
        trocarSenha: true,
        empresaId: empresa.id,
      },
    });

    // Create Stripe customer
    const customer = await stripe.customers.create({
      email,
      name: empresa.nome,
      metadata: { empresaId: empresa.id, empresaSlug: empresa.slug },
    });

    // Update empresa with Stripe customer ID
    await tx.empresa.update({
      where: { id: empresa.id },
      data: { stripeCustomerId: customer.id },
    });

    // Create assinatura in trial
    const assinatura = await tx.assinatura.create({
      data: {
        empresaId: empresa.id,
        stripeCustomerId: customer.id,
        status: 'trialing',
        trialEndsAt: new Date(Date.now() + TRIAL_PERIOD_DAYS * 24 * 60 * 60 * 1000),
      },
    });

    return { empresa, admin, assinatura, customerId: customer.id };
  });

  return res.status(201).json({
    sucesso: true,
    mensagem: 'Empresa criada com sucesso! Você tem 30 dias de teste grátis (primeiro mês grátis).',
    dados: {
      empresaId: resultado.empresa.id,
      trialEndsAt: resultado.assinatura.trialEndsAt,
    },
  });
}

// POST /api/stripe/checkout
export async function criarCheckoutSession(req: Request, res: Response) {
  const usuario = req.usuario as AuthPayload;
  if (!usuario || usuario.tipo !== 'administrador') {
    throw new ForbiddenError('Apenas administradores podem criar sessão de checkout.');
  }

  const { plan } = checkoutSchema.parse(req.body);

  // Apenas IDs de preço whitelisted via ambiente — nunca confiar em priceId enviado pelo cliente.
  // STRIPE_PRICE_ID é mantido como fallback do plano mensal (compatibilidade reversa).
  const monthlyPriceId = process.env.STRIPE_MONTHLY_PRICE_ID ?? process.env.STRIPE_PRICE_ID;
  const priceIdFinal = plan === 'annual' ? process.env.STRIPE_ANNUAL_PRICE_ID : monthlyPriceId;

  if (!priceIdFinal) {
    throw new ValidationError(
      plan === 'annual'
        ? 'Price ID anual não configurado. Configure STRIPE_ANNUAL_PRICE_ID no backend.'
        : 'Price ID não configurado. Configure STRIPE_MONTHLY_PRICE_ID (ou STRIPE_PRICE_ID) no backend.'
    );
  }

  const stripeCustomerId = await getOrCreateStripeCustomer(usuario.empresaId!);
  const assinaturaExistente = await prisma.assinatura.findUnique({
    where: { empresaId: usuario.empresaId! },
  });
  const assinatura = await getOrCreateAssinatura(usuario.empresaId!, stripeCustomerId);

  // The free month is a one-time benefit. If the account already has an
  // active or expired trial, or has ever had a Stripe subscription, do not
  // grant another trial on a new Checkout Session.
  const now = new Date();
  const trialEnd = assinaturaExistente
    && assinaturaExistente.status === 'trialing'
    && !assinaturaExistente.stripeSubscriptionId
    && assinaturaExistente.trialEndsAt
    && assinaturaExistente.trialEndsAt > now
    ? assinaturaExistente.trialEndsAt
    : !assinaturaExistente && assinatura.trialEndsAt && assinatura.trialEndsAt > now
      ? assinatura.trialEndsAt
      : null;

  const frontendUrl = process.env.FRONTEND_URL ?? 'http://localhost:5173';

  const session = await stripe.checkout.sessions.create({
    mode: 'subscription',
    customer: stripeCustomerId,
    line_items: [{ price: priceIdFinal, quantity: 1 }],
    success_url: `${frontendUrl}/admin/assinatura?success=true&session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${frontendUrl}/admin/assinatura?canceled=true`,
    metadata: {
      empresaId: usuario.empresaId!,
    },
    subscription_data: {
      // First month free only once. Reuse an existing account trial end when
      // signup already started the free period; otherwise no trial is granted.
      ...(trialEnd ? { trial_end: Math.floor(trialEnd.getTime() / 1000) } : {}),
      metadata: {
        empresaId: usuario.empresaId!,
        plan,
      },
    },
    allow_promotion_codes: true,
    billing_address_collection: 'required',
  });

  return res.json({ sucesso: true, dados: { url: session.url } });
}

// GET /api/stripe/portal
export async function criarPortalSession(req: Request, res: Response) {
  const usuario = req.usuario as AuthPayload;
  if (!usuario || usuario.tipo !== 'administrador') {
    throw new ForbiddenError('Apenas administradores podem acessar o portal do cliente.');
  }

  const assinatura = await prisma.assinatura.findUnique({
    where: { empresaId: usuario.empresaId! },
  });

  if (!assinatura || !assinatura.stripeCustomerId) {
    throw new NotFoundError('Cliente Stripe não encontrado. Crie uma assinatura primeiro.');
  }

  const frontendUrl = process.env.FRONTEND_URL ?? 'http://localhost:5173';

  const session = await stripe.billingPortal.sessions.create({
    customer: assinatura.stripeCustomerId,
    return_url: `${frontendUrl}/admin/assinatura`,
  });

  return res.json({ sucesso: true, dados: { url: session.url } });
}

// GET /api/stripe/status
export async function obterStatusAssinatura(req: Request, res: Response) {
  const usuario = req.usuario as AuthPayload;
  if (!usuario) throw new UnauthorizedError('Não autenticado.');

  const empresaId = usuario.tipo === 'super_admin' ? req.query.empresaId as string : usuario.empresaId;
  if (!empresaId) throw new ValidationError('Empresa ID necessário.');

  const assinatura = await prisma.assinatura.findUnique({
    where: { empresaId },
    include: { empresa: { select: { trialEndsAt: true, stripeCustomerId: true, billingMode: true } } },
  });

  const billingMode = assinatura?.empresa.billingMode ?? await prisma.empresa.findUnique({
    where: { id: empresaId },
    select: { billingMode: true },
  }).then((empresa) => empresa?.billingMode ?? 'stripe');

  if (!assinatura) {
    return res.json({
      sucesso: true,
      dados: {
        status: 'none',
        billingMode,
        message: 'Nenhuma assinatura encontrada.',
      },
    });
  }

  const now = new Date();
  let daysRemaining: number | null = null;
  let periodEnd: Date | null = null;

  if (assinatura.status === 'trialing' && assinatura.trialEndsAt) {
    const diff = assinatura.trialEndsAt.getTime() - now.getTime();
    daysRemaining = Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)));
    periodEnd = assinatura.trialEndsAt;
  } else if (assinatura.currentPeriodEnd) {
    const diff = assinatura.currentPeriodEnd.getTime() - now.getTime();
    daysRemaining = Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)));
    periodEnd = assinatura.currentPeriodEnd;
  }

  // free_forever overrides any stored subscription status — never show trial/billing banners
  const effectiveStatus = billingMode === 'free_forever' ? 'free_forever' : assinatura.status;

  return res.json({
    sucesso: true,
    dados: {
      status: effectiveStatus,
      trialEndsAt: billingMode === 'free_forever' ? null : assinatura.trialEndsAt,
      currentPeriodStart: assinatura.currentPeriodStart,
      currentPeriodEnd: assinatura.currentPeriodEnd,
      cancelAtPeriodEnd: assinatura.cancelAtPeriodEnd,
      canceledAt: assinatura.canceledAt,
      daysRemaining: billingMode === 'free_forever' ? null : daysRemaining,
      periodEnd: billingMode === 'free_forever' ? null : periodEnd,
      billingMode,
      stripeCustomerId: assinatura.stripeCustomerId,
      stripeSubscriptionId: assinatura.stripeSubscriptionId,
    },
  });
}

// PATCH /api/stripe/cancel
export async function cancelarAssinatura(req: Request, res: Response) {
  const usuario = req.usuario as AuthPayload;
  if (!usuario || usuario.tipo !== 'administrador') {
    throw new ForbiddenError('Apenas administradores podem cancelar a assinatura.');
  }

  const body = cancelSchema.parse(req.body);
  const cancelAtPeriodEnd = body.cancelAtPeriodEnd;

  const assinatura = await prisma.assinatura.findUnique({
    where: { empresaId: usuario.empresaId! },
  });

  if (!assinatura || !assinatura.stripeSubscriptionId) {
    throw new NotFoundError('Assinatura ativa não encontrada.');
  }

  if (assinatura.status === 'canceled') {
    throw new ValidationError('Assinatura já está cancelada.');
  }

  await stripe.subscriptions.update(assinatura.stripeSubscriptionId, {
    cancel_at_period_end: cancelAtPeriodEnd,
  });

  return res.json({
    sucesso: true,
    mensagem: cancelAtPeriodEnd
      ? 'Assinatura será cancelada ao final do período atual.'
      : 'Cancelamento agendado removido. A assinatura continuará ativa.',
  });
}

// POST /api/stripe/webhook
export async function stripeWebhook(req: Request, res: Response) {
  const sig = req.headers['stripe-signature'] as string;
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

  if (!webhookSecret) {
    console.error('STRIPE_WEBHOOK_SECRET not configured');
    return res.status(500).send('Webhook secret not configured');
  }

  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(req.body, sig, webhookSecret);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    console.error('Webhook signature verification failed:', message);
    return res.status(400).send(`Webhook Error: ${message}`);
  }

  // Idempotency check
  const existingEvent = await prisma.stripeEvent.findUnique({
    where: { stripeEventId: event.id },
  });

  if (existingEvent) {
    console.log(`Event ${event.id} already processed, skipping`);
    return res.json({ received: true, duplicate: true });
  }

  // Log event
  await prisma.stripeEvent.create({
    data: {
      stripeEventId: event.id,
      type: event.type,
      payload: event.data.object as object,
    },
  });

  try {
    await handleStripeEvent(event);
  } catch (error) {
    console.error(`Error processing event ${event.id}:`, error);
    // Don't return error to Stripe - we already logged the event
    // Return 200 to avoid retries for processing errors
    return res.json({ received: true, error: 'Processing error logged' });
  }

  return res.json({ received: true });
}

async function handleStripeEvent(event: Stripe.Event) {
  switch (event.type) {
    case 'checkout.session.completed':
      await handleCheckoutCompleted(event.data.object as Stripe.Checkout.Session);
      break;
    case 'invoice.payment_succeeded':
    case 'invoice.paid':
      await handlePaymentSucceeded(event.data.object as Stripe.Invoice);
      break;
    case 'invoice.payment_failed':
      await handlePaymentFailed(event.data.object as Stripe.Invoice);
      break;
    case 'customer.subscription.updated':
      await handleSubscriptionUpdated(event.data.object as Stripe.Subscription);
      break;
    case 'customer.subscription.deleted':
      await handleSubscriptionDeleted(event.data.object as Stripe.Subscription);
      break;
    case 'customer.subscription.trial_will_end':
      // Optional: notify admin trial ending soon
      break;
    default:
      console.log(`Unhandled event type: ${event.type}`);
  }
}

function getSubscriptionPeriod(subscription: Stripe.Subscription) {
  const sub = subscription as any;
  const firstItem = sub.items?.data?.[0] ?? {};
  const startSeconds = sub.current_period_start
    ?? firstItem.current_period_start
    ?? sub.start_date
    ?? Math.floor(Date.now() / 1000);
  const endSeconds = sub.current_period_end
    ?? firstItem.current_period_end
    ?? sub.trial_end
    ?? sub.billing_cycle_anchor
    ?? startSeconds;

  return {
    currentPeriodStart: new Date(startSeconds * 1000),
    currentPeriodEnd: new Date(endSeconds * 1000),
  };
}

async function handlePaymentSucceeded(invoice: Stripe.Invoice) {
  const subscriptionId = (invoice as any).subscription as string;
  if (!subscriptionId) return;

  const subscription = await stripe.subscriptions.retrieve(subscriptionId);
  const subscriptionPeriod = getSubscriptionPeriod(subscription);
  const empresaId = subscription.metadata.empresaId;

  if (!empresaId) return;

  await prisma.assinatura.update({
    where: { empresaId },
    data: {
      status: 'active',
      stripeSubscriptionId: subscription.id,
      currentPeriodStart: subscriptionPeriod.currentPeriodStart,
      currentPeriodEnd: subscriptionPeriod.currentPeriodEnd,
      cancelAtPeriodEnd: (subscription as any).cancel_at_period_end,
      trialEndsAt: (subscription as any).trial_end ? new Date((subscription as any).trial_end * 1000) : null,
    },
  });

  // Also update empresa trialEndsAt if this was the first payment
  await prisma.empresa.update({
    where: { id: empresaId },
    data: { trialEndsAt: null },
  });
}

async function handlePaymentFailed(invoice: Stripe.Invoice) {
  const subscriptionId = (invoice as any).subscription as string;
  if (!subscriptionId) return;

  const subscription = await stripe.subscriptions.retrieve(subscriptionId);
  const subscriptionPeriod = getSubscriptionPeriod(subscription);
  const empresaId = subscription.metadata.empresaId;

  if (!empresaId) return;

  await prisma.assinatura.update({
    where: { empresaId },
    data: {
      status: 'past_due',
      currentPeriodStart: subscriptionPeriod.currentPeriodStart,
      currentPeriodEnd: subscriptionPeriod.currentPeriodEnd,
      cancelAtPeriodEnd: (subscription as any).cancel_at_period_end,
    },
  });
}

async function handleSubscriptionUpdated(subscription: Stripe.Subscription) {
  const empresaId = subscription.metadata.empresaId;
  if (!empresaId) return;

  const statusMap: Record<string, StatusAssinatura> = {
    trialing: 'trialing',
    active: 'active',
    past_due: 'past_due',
    canceled: 'canceled',
    incomplete: 'incomplete',
    incomplete_expired: 'incomplete_expired',
    unpaid: 'unpaid',
  };

  const newStatus = statusMap[subscription.status] ?? 'incomplete';
  const subscriptionPeriod = getSubscriptionPeriod(subscription);
  const sub = subscription as any;

  await prisma.assinatura.update({
    where: { empresaId },
    data: {
      status: newStatus,
      stripeSubscriptionId: subscription.id,
      currentPeriodStart: subscriptionPeriod.currentPeriodStart,
      currentPeriodEnd: subscriptionPeriod.currentPeriodEnd,
      cancelAtPeriodEnd: sub.cancel_at_period_end,
      trialEndsAt: sub.trial_end ? new Date(sub.trial_end * 1000) : null,
      canceledAt: sub.canceled_at ? new Date(sub.canceled_at * 1000) : null,
    },
  });
}

async function handleSubscriptionDeleted(subscription: Stripe.Subscription) {
  const empresaId = subscription.metadata.empresaId;
  if (!empresaId) return;

  await prisma.assinatura.update({
    where: { empresaId },
    data: {
      status: 'canceled',
      canceledAt: new Date(),
      stripeSubscriptionId: null,
    },
  });
}

async function handleCheckoutCompleted(session: Stripe.Checkout.Session) {
  const subscriptionId = session.subscription as string;
  if (!subscriptionId) return;
  
  const subscription = await stripe.subscriptions.retrieve(subscriptionId);
  const sub = subscription as any;
  const subscriptionPeriod = getSubscriptionPeriod(subscription);
  const empresaId = sub.metadata?.empresaId;
  if (!empresaId) return;

  await prisma.assinatura.update({
    where: { empresaId },
    data: {
      status: 'active',
      stripeSubscriptionId: subscription.id,
      currentPeriodStart: subscriptionPeriod.currentPeriodStart,
      currentPeriodEnd: subscriptionPeriod.currentPeriodEnd,
      cancelAtPeriodEnd: sub.cancel_at_period_end,
      trialEndsAt: sub.trial_end ? new Date(sub.trial_end * 1000) : null,
    },
  });

  await prisma.empresa.update({
    where: { id: empresaId },
    data: { trialEndsAt: null },
  });
}

// CPF Validation (Brazilian algorithm)
function validarCPF(cpf: string): boolean {
  // Remove non-digits
  const numeros = cpf.replace(/\D/g, '');

  if (numeros.length !== 11) return false;

  // Check for all same digits
  if (/^(\d)\1{10}$/.test(numeros)) return false;

  // Validate first check digit
  let soma = 0;
  for (let i = 0; i < 9; i++) {
    soma += parseInt(numeros.charAt(i), 10) * (10 - i);
  }
  let resto = (soma * 10) % 11;
  if (resto === 10 || resto === 11) resto = 0;
  if (resto !== parseInt(numeros.charAt(9), 10)) return false;

  // Validate second check digit
  soma = 0;
  for (let i = 0; i < 10; i++) {
    soma += parseInt(numeros.charAt(i), 10) * (11 - i);
  }
  resto = (soma * 10) % 11;
  if (resto === 10 || resto === 11) resto = 0;
  if (resto !== parseInt(numeros.charAt(10), 10)) return false;

  return true;
}

// Type for status mapping
type StatusAssinatura = 'trialing' | 'active' | 'past_due' | 'canceled' | 'incomplete' | 'incomplete_expired' | 'unpaid';