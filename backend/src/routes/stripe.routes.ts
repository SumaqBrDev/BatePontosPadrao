import { Router } from 'express';
import { autenticar, exigirAdmin } from '../middlewares/auth';
import { exigirAssinaturaAtiva } from '../middlewares/assinatura';
import {
  solicitarAssinatura,
  criarCheckoutSession,
  criarPortalSession,
  obterStatusAssinatura,
  cancelarAssinatura,
  stripeWebhook,
} from '../controllers/stripe.controller';

const router = Router();

// ── Rotas Públicas (sem autenticação) ──────────────────────────────────
router.post('/public/solicitar-assinatura', solicitarAssinatura);

// ── Webhook Stripe (raw body parser necessário) ────────────────────────
// Esta rota precisa de raw body, será configurada no server.ts
router.post('/webhook', stripeWebhook);

// ── Rotas Protegidas: Admin + Assinatura Ativa ─────────────────────────
// Aplicar middleware de autenticação + admin + assinatura ativa
const adminComAssinatura = [autenticar, exigirAdmin, exigirAssinaturaAtiva];

router.post('/checkout', ...adminComAssinatura, criarCheckoutSession);
router.get('/portal', ...adminComAssinatura, criarPortalSession);
router.get('/status', ...adminComAssinatura, obterStatusAssinatura);
router.patch('/cancel', ...adminComAssinatura, cancelarAssinatura);

export default router;