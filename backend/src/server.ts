import 'express-async-errors';
import 'dotenv/config';
import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';

import authRoutes from './routes/auth.routes';
import consentRoutes from './routes/consent.routes';
import pontoRoutes from './routes/ponto.routes';
import adminRoutes from './routes/admin.routes';
import professorRoutes from './routes/professor.routes';
import empresaRoutes from './routes/empresa.routes';
import superAdminRoutes from './routes/superadmin.routes';
import stripeRoutes from './routes/stripe.routes';
import publicRoutes from './routes/public.routes';
import { errorHandler } from './middlewares/errorHandler';
import { ForbiddenError } from './utils/errors';
import { exigirAssinaturaAtiva } from './middlewares/assinatura';

const app = express();

// ── Security Headers ────────────────────────────────────────────────
app.use(helmet({ frameguard: { action: 'deny' } }));

// ── CORS ─────────────────────────────────────────────────────────────
const allowedOrigins = Array.from(new Set([
  ...(process.env.CORS_ORIGINS || 'http://localhost:5173,http://localhost:5174').split(',').map(s => s.trim()).filter(Boolean),
  'http://localhost:8082',
  'http://127.0.0.1:8082',
  'http://localhost:4173',
  'http://127.0.0.1:4173',
  'https://educore360.netlify.app',
  'https://bate-pontos-padrao.netlify.app',
]));

// Patterns for dynamic origins that can't be listed statically (e.g. Cloudflare Tunnel)
const allowedOriginPatterns = [
  /^https:\/\/[a-z0-9-]+\.trycloudflare\.com$/,
  /^https:\/\/[a-z0-9-]+\.cloudflareaccess\.com$/,
];

app.use(cors({
  origin: (origin, callback) => {
    // Allow requests with no origin (server-to-server, curl, etc.)
    if (!origin) return callback(null, true);
    // Check static list
    if (allowedOrigins.includes(origin)) return callback(null, true);
    // Check dynamic patterns (Cloudflare Tunnel subdomains)
    if (allowedOriginPatterns.some(p => p.test(origin))) return callback(null, true);
    callback(new ForbiddenError(`Origem ${origin} não permitida pelo CORS.`, 'CORS_NOT_ALLOWED'));
  },
  credentials: true,
}));

// ── Request Parsing ───────────────────────────────────────────────────
// Raw body parser for Stripe webhook (must be before express.json)
app.use('/api/stripe/webhook', express.raw({ type: 'application/json' }));

app.use(express.json({ limit: '5mb' }));
app.use(express.urlencoded({ limit: '5mb', extended: true }));

// ── Logging ───────────────────────────────────────────────────────────
if (process.env.NODE_ENV !== 'test') {
  app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));
}

// ── Proxy Trust (Cloudflare) ─────────────────────────────────────────
// Trust the first proxy so that req.ip reflects X-Forwarded-For.
app.set('trust proxy', 1);

// Helper: resolve the real client IP, preferring Cloudflare's header.
function getRealIp(req: import('express').Request): string {
  return (
    (req.headers['cf-connecting-ip'] as string) ||
    (req.headers['x-forwarded-for'] as string)?.split(',')[0].trim() ||
    req.ip ||
    'unknown'
  );
}

// ── Rate Limiting ─────────────────────────────────────────────────────
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  max: 200,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: getRealIp,
  message: { sucesso: false, mensagem: 'Muitas requisições. Tente novamente em 15 minutos.' },
});

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  keyGenerator: getRealIp,
  message: { sucesso: false, codigo: 'RATE_LIMIT', mensagem: 'Muitas tentativas de login. Aguarde 15 minutos.' },
});

app.use('/api', limiter);
app.use('/api/auth/login', loginLimiter);

// ── Routes ─────────────────────────────────────────────────────────────
console.log('Mounting routes...');
console.log('authRoutes:', typeof authRoutes);
console.log('pontoRoutes:', typeof pontoRoutes);
console.log('adminRoutes:', typeof adminRoutes);
console.log('professorRoutes:', typeof professorRoutes);
console.log('empresaRoutes:', typeof empresaRoutes);
console.log('superAdminRoutes:', typeof superAdminRoutes);
console.log('publicRoutes:', typeof publicRoutes);

app.use('/api/auth',    authRoutes);
// PER-18 — rotas de consentimento autenticadas (recuperação do gate
// CONSENT_REQUIRED: status/aceite/revogação/export ficam SEMPRE acessíveis).
app.use('/api/auth/consentimentos', consentRoutes);
app.use('/api/ponto',   pontoRoutes);
app.use('/api/admin',   adminRoutes);
app.use('/api/professor', professorRoutes);
app.use('/api/stripe', stripeRoutes);
app.use('/api', empresaRoutes);
app.use('/api/super', superAdminRoutes);
app.use('/api/public', publicRoutes);

console.log('Routes mounted successfully');

// ── Health Check ───────────────────────────────────────────────────────
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString(), env: process.env.NODE_ENV });
});

// ── 404 Handler ────────────────────────────────────────────────────────
app.use((_req, res) => {
  res.status(404).json({ sucesso: false, codigo: 'NOT_FOUND', mensagem: 'Rota não encontrada.' });
});

// ── Global Error Handler ───────────────────────────────────────────────
app.use(errorHandler);

// ── Start Server ───────────────────────────────────────────────────────
const PORT = parseInt(process.env.PORT || '3001', 10);

if (process.env.NODE_ENV !== 'test') {
  app.listen(PORT, () => {
    console.log(`\n🚀 Bate Pontos API rodando na porta ${PORT}`);
    console.log(`   ENV: ${process.env.NODE_ENV}`);
    console.log(`   Health: http://localhost:${PORT}/health\n`);
  });
}

export default app;
