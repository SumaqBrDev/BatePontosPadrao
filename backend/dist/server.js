"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
require("express-async-errors");
require("dotenv/config");
const express_1 = __importDefault(require("express"));
const helmet_1 = __importDefault(require("helmet"));
const cors_1 = __importDefault(require("cors"));
const morgan_1 = __importDefault(require("morgan"));
const express_rate_limit_1 = __importDefault(require("express-rate-limit"));
const auth_routes_1 = __importDefault(require("./routes/auth.routes"));
const ponto_routes_1 = __importDefault(require("./routes/ponto.routes"));
const admin_routes_1 = __importDefault(require("./routes/admin.routes"));
const empresa_routes_1 = __importDefault(require("./routes/empresa.routes"));
const errorHandler_1 = require("./middlewares/errorHandler");
const app = (0, express_1.default)();
// ── Security Headers ────────────────────────────────────────────────
app.use((0, helmet_1.default)());
// ── CORS ─────────────────────────────────────────────────────────────
const allowedOrigins = (process.env.CORS_ORIGINS || 'http://localhost:5173').split(',').map(s => s.trim());
// Patterns for dynamic origins that can't be listed statically (e.g. Cloudflare Tunnel)
const allowedOriginPatterns = [
    /^https:\/\/[a-z0-9-]+\.trycloudflare\.com$/,
    /^https:\/\/[a-z0-9-]+\.cloudflareaccess\.com$/,
];
app.use((0, cors_1.default)({
    origin: (origin, callback) => {
        // Allow requests with no origin (server-to-server, curl, etc.)
        if (!origin)
            return callback(null, true);
        // Check static list
        if (allowedOrigins.includes(origin))
            return callback(null, true);
        // Check dynamic patterns (Cloudflare Tunnel subdomains)
        if (allowedOriginPatterns.some(p => p.test(origin)))
            return callback(null, true);
        callback(new Error(`Origem ${origin} não permitida pelo CORS.`));
    },
    credentials: true,
}));
// ── Request Parsing ───────────────────────────────────────────────────
app.use(express_1.default.json({ limit: '1mb' }));
// ── Logging ───────────────────────────────────────────────────────────
if (process.env.NODE_ENV !== 'test') {
    app.use((0, morgan_1.default)(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));
}
// ── Proxy Trust (Cloudflare) ─────────────────────────────────────────
// Trust the first proxy so that req.ip reflects X-Forwarded-For.
app.set('trust proxy', 1);
// Helper: resolve the real client IP, preferring Cloudflare's header.
function getRealIp(req) {
    return (req.headers['cf-connecting-ip'] ||
        req.headers['x-forwarded-for']?.split(',')[0].trim() ||
        req.ip ||
        'unknown');
}
// ── Rate Limiting ─────────────────────────────────────────────────────
const limiter = (0, express_rate_limit_1.default)({
    windowMs: 15 * 60 * 1000, // 15 minutos
    max: 200,
    standardHeaders: true,
    legacyHeaders: false,
    keyGenerator: getRealIp,
    message: { sucesso: false, mensagem: 'Muitas requisições. Tente novamente em 15 minutos.' },
});
const loginLimiter = (0, express_rate_limit_1.default)({
    windowMs: 15 * 60 * 1000,
    max: 10,
    keyGenerator: getRealIp,
    message: { sucesso: false, codigo: 'RATE_LIMIT', mensagem: 'Muitas tentativas de login. Aguarde 15 minutos.' },
});
app.use('/api', limiter);
app.use('/api/auth/login', loginLimiter);
// ── Routes ─────────────────────────────────────────────────────────────
app.use('/api/auth', auth_routes_1.default);
app.use('/api/ponto', ponto_routes_1.default);
app.use('/api/admin', admin_routes_1.default);
app.use('/api/empresa', empresa_routes_1.default);
// ── Health Check ───────────────────────────────────────────────────────
app.get('/health', (_req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString(), env: process.env.NODE_ENV });
});
// ── 404 Handler ────────────────────────────────────────────────────────
app.use((_req, res) => {
    res.status(404).json({ sucesso: false, codigo: 'NOT_FOUND', mensagem: 'Rota não encontrada.' });
});
// ── Global Error Handler ───────────────────────────────────────────────
app.use(errorHandler_1.errorHandler);
// ── Start Server ───────────────────────────────────────────────────────
const PORT = parseInt(process.env.PORT || '3001', 10);
if (process.env.NODE_ENV !== 'test') {
    app.listen(PORT, () => {
        console.log(`\n🚀 Bate Pontos API rodando na porta ${PORT}`);
        console.log(`   ENV: ${process.env.NODE_ENV}`);
        console.log(`   Health: http://localhost:${PORT}/health\n`);
    });
}
exports.default = app;
