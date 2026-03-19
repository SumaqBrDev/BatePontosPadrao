import { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';
import { AppError } from '../utils/errors';
import { Prisma } from '@prisma/client';

// Formato padronizado de resposta de erro
interface ErrorResponse {
  sucesso: false;
  codigo: string;
  mensagem: string;
  detalhes?: unknown;
}

export function errorHandler(
  err: Error,
  req: Request,
  res: Response,
  _next: NextFunction
) {
  // Erros Zod (validação de schema)
  if (err instanceof ZodError) {
    const response: ErrorResponse = {
      sucesso: false,
      codigo: 'VALIDATION_ERROR',
      mensagem: 'Dados inválidos. Verifique os campos enviados.',
      detalhes: err.flatten().fieldErrors,
    };
    return res.status(422).json(response);
  }

  // Erros da aplicação (AppError e subclasses)
  if (err instanceof AppError) {
    const response: ErrorResponse = {
      sucesso: false,
      codigo: err.code,
      mensagem: err.message,
    };
    return res.status(err.statusCode).json(response);
  }

  // Erros do Prisma (conflitos de unique, FK, etc.)
  if (err instanceof Prisma.PrismaClientKnownRequestError) {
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
