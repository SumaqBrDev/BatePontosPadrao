"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.login = login;
exports.logout = logout;
exports.refreshToken = refreshToken;
exports.trocarSenha = trocarSenha;
exports.resetarSenha = resetarSenha;
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const prisma_1 = __importDefault(require("../utils/prisma"));
const errors_1 = require("../utils/errors");
const zod_1 = require("zod");
const loginSchema = zod_1.z.object({
    email: zod_1.z.string().email('E-mail inválido.'),
    senha: zod_1.z.string().min(6, 'Senha deve ter ao menos 6 caracteres.'),
});
const trocaSenhaSchema = zod_1.z.object({
    senhaAtual: zod_1.z.string().min(1),
    novaSenha: zod_1.z.string()
        .min(8, 'A nova senha deve ter no mínimo 8 caracteres.')
        .regex(/[A-Z]/, 'Deve conter ao menos uma letra maiúscula.')
        .regex(/[0-9]/, 'Deve conter ao menos um número.'),
});
function gerarTokens(payload) {
    const accessToken = jsonwebtoken_1.default.sign(payload, process.env.JWT_ACCESS_SECRET, {
        expiresIn: process.env.JWT_ACCESS_EXPIRY || '15m',
    });
    const refreshToken = jsonwebtoken_1.default.sign({ sub: payload.sub }, process.env.JWT_REFRESH_SECRET, {
        expiresIn: process.env.JWT_REFRESH_EXPIRY || '7d',
    });
    return { accessToken, refreshToken };
}
async function login(req, res) {
    const { email, senha } = loginSchema.parse(req.body);
    const usuario = await prisma_1.default.usuario.findFirst({
        where: {
            email: { equals: email, mode: 'insensitive' },
            deletedAt: null
        },
        include: {
            empresa: {
                select: { id: true, slug: true },
            },
        },
    });
    if (!usuario || !usuario.ativo) {
        throw new errors_1.UnauthorizedError('E-mail ou senha inválidos.');
    }
    const senhaValida = await bcryptjs_1.default.compare(senha, usuario.senhaHash);
    if (!senhaValida) {
        throw new errors_1.UnauthorizedError('E-mail ou senha inválidos.');
    }
    const payload = {
        sub: usuario.id,
        tipo: usuario.tipo,
        nome: usuario.nomeCompleto,
        empresaId: usuario.empresaId,
        empresaSlug: usuario.empresa.slug,
    };
    const { accessToken, refreshToken } = gerarTokens(payload);
    // Persiste refresh token
    const expiraEm = new Date();
    expiraEm.setDate(expiraEm.getDate() + 7);
    await prisma_1.default.sessao.create({
        data: {
            usuarioId: usuario.id,
            token: refreshToken,
            tokenType: 'refresh',
            ipAddress: req.ip,
            userAgent: req.headers['user-agent'],
            expiraEm,
        },
    });
    return res.json({
        sucesso: true,
        dados: {
            accessToken,
            refreshToken,
            usuario: {
                id: usuario.id,
                nome: usuario.nomeCompleto,
                email: usuario.email,
                tipo: usuario.tipo,
                trocarSenha: usuario.trocarSenha,
                empresaId: usuario.empresaId,
                empresaSlug: usuario.empresa.slug,
            },
        },
    });
}
async function logout(req, res) {
    const { refreshToken } = req.body;
    if (refreshToken) {
        await prisma_1.default.sessao.updateMany({
            where: { token: refreshToken, usuarioId: req.usuario.sub },
            data: { isActive: false },
        });
    }
    return res.json({ sucesso: true, mensagem: 'Sessão encerrada com sucesso.' });
}
async function refreshToken(req, res) {
    const { refreshToken: token } = req.body;
    if (!token)
        throw new errors_1.UnauthorizedError('Refresh token não fornecido.');
    let decoded;
    try {
        decoded = jsonwebtoken_1.default.verify(token, process.env.JWT_REFRESH_SECRET);
    }
    catch {
        throw new errors_1.UnauthorizedError('Refresh token inválido ou expirado.');
    }
    const sessao = await prisma_1.default.sessao.findFirst({
        where: { token, isActive: true, expiraEm: { gt: new Date() } },
    });
    if (!sessao)
        throw new errors_1.UnauthorizedError('Sessão não encontrada ou expirada.');
    const usuario = await prisma_1.default.usuario.findUnique({
        where: { id: decoded.sub, deletedAt: null },
        include: {
            empresa: {
                select: { id: true, slug: true },
            },
        },
    });
    if (!usuario || !usuario.ativo)
        throw new errors_1.UnauthorizedError('Usuário inativo.');
    const payload = {
        sub: usuario.id,
        tipo: usuario.tipo,
        nome: usuario.nomeCompleto,
        empresaId: usuario.empresaId,
        empresaSlug: usuario.empresa.slug,
    };
    const { accessToken } = gerarTokens(payload);
    return res.json({ sucesso: true, dados: { accessToken } });
}
async function trocarSenha(req, res) {
    const { senhaAtual, novaSenha } = trocaSenhaSchema.parse(req.body);
    const usuarioId = req.usuario.sub;
    const usuario = await prisma_1.default.usuario.findUnique({ where: { id: usuarioId } });
    if (!usuario)
        throw new errors_1.NotFoundError('Usuário');
    const senhaValida = await bcryptjs_1.default.compare(senhaAtual, usuario.senhaHash);
    if (!senhaValida)
        throw new errors_1.ValidationError('Senha atual incorreta.');
    const hash = await bcryptjs_1.default.hash(novaSenha, 12);
    await prisma_1.default.usuario.update({
        where: { id: usuarioId },
        data: { senhaHash: hash, trocarSenha: false },
    });
    return res.json({ sucesso: true, mensagem: 'Senha alterada com sucesso.' });
}
async function resetarSenha(req, res) {
    // Apenas administradores; verificado pelo middleware exigirAdmin
    const { userId } = req.params;
    const { novaSenha } = req.body;
    if (!novaSenha || novaSenha.length < 8) {
        throw new errors_1.ValidationError('A nova senha deve ter no mínimo 8 caracteres.');
    }
    const usuario = await prisma_1.default.usuario.findUnique({
        where: { id: userId, deletedAt: null },
    });
    if (!usuario)
        throw new errors_1.NotFoundError('Usuário');
    const hash = await bcryptjs_1.default.hash(novaSenha, 12);
    await prisma_1.default.usuario.update({
        where: { id: userId },
        data: { senhaHash: hash, trocarSenha: true },
    });
    return res.json({ sucesso: true, mensagem: 'Senha redefinida. Usuário deverá trocar no próximo acesso.' });
}
