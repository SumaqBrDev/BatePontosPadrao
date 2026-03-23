"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.errorHandler = errorHandler;
const zod_1 = require("zod");
const errors_1 = require("../utils/errors");
const client_1 = require("@prisma/client");
function errorHandler(err, req, res, _next) {
    // Erros Zod (validação de schema)
    if (err instanceof zod_1.ZodError) {
        const response = {
            sucesso: false,
            codigo: 'VALIDATION_ERROR',
            mensagem: 'Dados inválidos. Verifique os campos enviados.',
            detalhes: err.flatten().fieldErrors,
        };
        return res.status(422).json(response);
    }
    // Erros da aplicação (AppError e subclasses)
    if (err instanceof errors_1.AppError) {
        const response = {
            sucesso: false,
            codigo: err.code,
            mensagem: err.message,
        };
        return res.status(err.statusCode).json(response);
    }
    // Erros do Prisma (conflitos de unique, FK, etc.)
    if (err instanceof client_1.Prisma.PrismaClientKnownRequestError) {
        if (err.code === 'P2002') {
            return res.status(409).json({
                sucesso: false,
                codigo: 'CONFLICT',
                mensagem: 'Já existe um registro com esses dados.',
                detalhes: err.meta?.target,
            });
        }
        if (err.code === 'P2025') {
            return res.status(404).json({
                sucesso: false,
                codigo: 'NOT_FOUND',
                mensagem: 'Registro não encontrado.',
            });
        }
    }
    // Erro genérico (não expõe detalhes em produção)
    console.error('❌ Erro não tratado:', err);
    return res.status(500).json({
        sucesso: false,
        codigo: 'INTERNAL_ERROR',
        mensagem: 'Erro interno do servidor.',
        ...(process.env.NODE_ENV === 'development' && { detalhes: err.message }),
    });
}
