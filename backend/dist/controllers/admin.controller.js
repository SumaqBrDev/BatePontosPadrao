"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.listarRelatorioGeral = listarRelatorioGeral;
exports.listarUsuarios = listarUsuarios;
exports.criarUsuario = criarUsuario;
exports.atualizarUsuario = atualizarUsuario;
exports.desativarUsuario = desativarUsuario;
exports.obterRelatorioDetalhado = obterRelatorioDetalhado;
exports.preencherDiasFaltantes = preencherDiasFaltantes;
const prisma_1 = __importDefault(require("../utils/prisma"));
const errors_1 = require("../utils/errors");
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const zod_1 = require("zod");
const criarUsuarioSchema = zod_1.z.object({
    nomeCompleto: zod_1.z.string().min(3, 'Nome deve ter ao menos 3 caracteres.'),
    cpf: zod_1.z.string().length(11, 'CPF deve ter exatamente 11 dígitos.').regex(/^\d+$/, 'CPF deve conter apenas dígitos.'),
    email: zod_1.z.string().email('E-mail inválido.'),
    tipo: zod_1.z.enum(['administrador', 'colaborador']).default('colaborador'),
    senhaInicial: zod_1.z.string().min(8, 'Senha deve ter ao menos 8 caracteres.'),
});
const atualizarUsuarioSchema = zod_1.z.object({
    nomeCompleto: zod_1.z.string().min(3).optional(),
    email: zod_1.z.string().email().optional(),
    tipo: zod_1.z.enum(['administrador', 'colaborador']).optional(),
    ativo: zod_1.z.boolean().optional(),
});
async function listarRelatorioGeral(req, res) {
    const { mes, ano } = req.query;
    const empresaId = req.usuario.empresaId;
    const isSuperAdmin = req.usuario.tipo === 'super_admin';
    const now = new Date(new Date().toLocaleString('en-US', { timeZone: 'America/Sao_Paulo' }));
    const m = mes ? parseInt(mes) - 1 : now.getMonth();
    const a = ano ? parseInt(ano) : now.getFullYear();
    const mm = String(m + 1).padStart(2, '0');
    const lastDay = new Date(a, m + 1, 0).getDate();
    const inicio = new Date(`${a}-${mm}-01T12:00:00Z`);
    const fim = new Date(`${a}-${mm}-${String(lastDay).padStart(2, '0')}T12:00:00Z`);
    const usuarios = await prisma_1.default.usuario.findMany({
        where: {
            deletedAt: null,
            ativo: true,
            ...(isSuperAdmin ? {} : { empresaId }),
        },
        select: {
            id: true,
            nomeCompleto: true,
            email: true,
            tipo: true,
            registros: {
                where: { dataRegistro: { gte: inicio, lte: fim } },
                select: { status: true, totalTrabalhado: true, dataRegistro: true },
            },
        },
        orderBy: { nomeCompleto: 'asc' },
    });
    const relatorio = usuarios.map(u => ({
        id: u.id,
        nome: u.nomeCompleto,
        email: u.email,
        tipo: u.tipo,
        totalDias: u.registros.length,
        completos: u.registros.filter(r => r.status === 'verde').length,
        incompletos: u.registros.filter(r => r.status === 'amarelo' || r.status === 'incompleto').length,
        problemas: u.registros.filter(r => r.status === 'vermelho').length,
    }));
    return res.json({ sucesso: true, dados: relatorio, periodo: `${String(m + 1).padStart(2, '0')}/${a}` });
}
async function listarUsuarios(req, res) {
    const empresaId = req.usuario.empresaId;
    const isSuperAdmin = req.usuario.tipo === 'super_admin';
    const usuarios = await prisma_1.default.usuario.findMany({
        where: {
            deletedAt: null,
            ...(isSuperAdmin ? {} : { empresaId }),
        },
        select: {
            id: true, nomeCompleto: true, cpf: true,
            email: true, tipo: true, ativo: true,
            trocarSenha: true, criadoEm: true,
        },
        orderBy: { nomeCompleto: 'asc' },
    });
    return res.json({ sucesso: true, dados: usuarios });
}
async function criarUsuario(req, res) {
    const body = criarUsuarioSchema.parse(req.body);
    const hash = await bcryptjs_1.default.hash(body.senhaInicial, 12);
    const usuario = await prisma_1.default.usuario.create({
        data: {
            nomeCompleto: body.nomeCompleto,
            cpf: body.cpf,
            email: body.email,
            tipo: body.tipo,
            senhaHash: hash,
            trocarSenha: true, // Usuário troca na 1ª vez
            empresaId: req.usuario.empresaId,
        },
        select: {
            id: true, nomeCompleto: true, email: true, tipo: true, criadoEm: true,
        },
    });
    return res.status(201).json({ sucesso: true, dados: usuario });
}
async function atualizarUsuario(req, res) {
    const { id } = req.params;
    const body = atualizarUsuarioSchema.parse(req.body);
    const empresaId = req.usuario.empresaId;
    const isSuperAdmin = req.usuario.tipo === 'super_admin';
    const existe = await prisma_1.default.usuario.findFirst({ where: { id, deletedAt: null, ...(isSuperAdmin ? {} : { empresaId }) } });
    if (!existe)
        throw new errors_1.NotFoundError('Usuário');
    const atualizado = await prisma_1.default.usuario.update({
        where: { id },
        data: body,
        select: { id: true, nomeCompleto: true, email: true, tipo: true, ativo: true },
    });
    return res.json({ sucesso: true, dados: atualizado });
}
async function desativarUsuario(req, res) {
    const { id } = req.params;
    const empresaId = req.usuario.empresaId;
    const isSuperAdmin = req.usuario.tipo === 'super_admin';
    const existe = await prisma_1.default.usuario.findFirst({ where: { id, deletedAt: null, ...(isSuperAdmin ? {} : { empresaId }) } });
    if (!existe)
        throw new errors_1.NotFoundError('Usuário');
    // Soft delete
    await prisma_1.default.usuario.update({
        where: { id },
        data: { deletedAt: new Date(), ativo: false },
    });
    return res.json({ sucesso: true, mensagem: 'Usuário desativado com sucesso.' });
}
async function obterRelatorioDetalhado(req, res) {
    const { userId, mes, ano } = req.query;
    if (!userId)
        throw new errors_1.ValidationError('userId é obrigatório.');
    const empresaId = req.usuario.empresaId;
    const isSuperAdmin = req.usuario.tipo === 'super_admin';
    const usuario = await prisma_1.default.usuario.findFirst({
        where: {
            id: userId,
            deletedAt: null,
            ...(isSuperAdmin ? {} : { empresaId }),
        },
        select: { id: true, nomeCompleto: true, email: true, tipo: true },
    });
    if (!usuario)
        throw new errors_1.NotFoundError('Usuário');
    const now = new Date(new Date().toLocaleString('en-US', { timeZone: 'America/Sao_Paulo' }));
    const m = mes ? parseInt(mes) - 1 : now.getMonth();
    const a = ano ? parseInt(ano) : now.getFullYear();
    const mm = String(m + 1).padStart(2, '0');
    const lastDay = new Date(a, m + 1, 0).getDate();
    const inicio = new Date(`${a}-${mm}-01T12:00:00Z`);
    const fim = new Date(`${a}-${mm}-${String(lastDay).padStart(2, '0')}T12:00:00Z`);
    const registros = await prisma_1.default.registroPonto.findMany({
        where: { usuarioId: userId, dataRegistro: { gte: inicio, lte: fim } },
        orderBy: { dataRegistro: 'asc' },
        include: { historicos: { select: { justificativa: true, dataEdicao: true } } },
    });
    return res.json({
        sucesso: true,
        dados: { usuario, periodo: `${String(m + 1).padStart(2, '0')}/${a}`, registros },
    });
}
// Preencher automaticamente os dias faltantes de um mês anterior para um colaborador (admin only)
async function preencherDiasFaltantes(req, res) {
    const { userId, mes, ano } = req.body;
    if (!userId || !mes || !ano)
        throw new errors_1.ValidationError('userId, mes e ano são obrigatórios.');
    // Validação: o mês não pode ser o atual nem futuro
    const nowBRT = new Date(new Date().toLocaleString('en-US', { timeZone: 'America/Sao_Paulo' }));
    const mesAtual = nowBRT.getMonth() + 1;
    const anoAtual = nowBRT.getFullYear();
    const ehFuturo = ano > anoAtual || (ano === anoAtual && mes >= mesAtual);
    if (ehFuturo)
        throw new errors_1.ValidationError('Não é possível preencher dias de um mês atual ou futuro.');
    const empresaId = req.usuario.empresaId;
    const isSuperAdmin = req.usuario.tipo === 'super_admin';
    const usuario = await prisma_1.default.usuario.findFirst({
        where: {
            id: userId,
            deletedAt: null,
            ...(isSuperAdmin ? {} : { empresaId }),
        }
    });
    if (!usuario)
        throw new errors_1.NotFoundError('Usuário');
    // Buscar dias já registrados no mês
    const mm = String(mes).padStart(2, '0');
    const totalDias = new Date(ano, mes, 0).getDate();
    const inicio = new Date(`${ano}-${mm}-01T12:00:00Z`);
    const fim = new Date(`${ano}-${mm}-${String(totalDias).padStart(2, '0')}T12:00:00Z`);
    const registrosExistentes = await prisma_1.default.registroPonto.findMany({
        where: { usuarioId: userId, dataRegistro: { gte: inicio, lte: fim } },
        select: { dataRegistro: true },
    });
    const datasExistentes = new Set(registrosExistentes.map(r => {
        const d = new Date(r.dataRegistro);
        return d.getUTCDate();
    }));
    // Detectar dias faltantes (excluindo domingos)
    const diasParaAdicionar = [];
    for (let dia = 1; dia <= totalDias; dia++) {
        const dt = new Date(`${ano}-${mm}-${String(dia).padStart(2, '0')}T12:00:00Z`);
        const dow = dt.getUTCDay(); // 0 = Domingo
        if (dow !== 0 && !datasExistentes.has(dia)) {
            diasParaAdicionar.push(dt);
        }
    }
    if (diasParaAdicionar.length === 0) {
        return res.json({ sucesso: true, mensagem: 'Não há dias pendentes para adicionar neste mês.', adicionados: 0 });
    }
    // Criar registros em lote (incompleto por padrão para o colaborador editar)
    await prisma_1.default.registroPonto.createMany({
        data: diasParaAdicionar.map(dt => ({
            usuarioId: userId,
            dataRegistro: dt,
            status: 'incompleto',
        })),
        skipDuplicates: true,
    });
    return res.json({
        sucesso: true,
        mensagem: `${diasParaAdicionar.length} dia(s) adicionado(s) com sucesso para o colaborador editar.`,
        adicionados: diasParaAdicionar.length,
    });
}
