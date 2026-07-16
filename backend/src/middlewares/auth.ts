import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { UnauthorizedError, ForbiddenError } from '../utils/errors';

export interface AuthPayload {
  sub: string;           // usuario_id (UUID)
  tipo: 'super_admin' | 'administrador' | 'colaborador';
  nome: string;
  empresaId: string | null;     // empresa_id (UUID) ou null para super_admin
  empresaSlug?: string | null;  // slug da empresa para branding
  iat?: number;
  exp?: number;
}

// Estende o tipo Request para incluir o usuário autenticado
declare global {
  namespace Express {
    interface Request {
      usuario?: AuthPayload;
    }
  }
}

export function autenticar(req: Request, _res: Response, next: NextFunction) {
  const authorization = req.headers.authorization;

  if (!authorization || !authorization.startsWith('Bearer ')) {
    throw new UnauthorizedError('Token de acesso não fornecido.');
  }

  const token = authorization.split(' ')[1];

  try {
    const payload = jwt.verify(token, process.env.JWT_ACCESS_SECRET as string) as AuthPayload;
    req.usuario = payload;
    next();
  } catch {
    throw new UnauthorizedError('Token inválido ou expirado.');
  }
}

export function exigirAdmin(req: Request, _res: Response, next: NextFunction) {
  if (!req.usuario || (req.usuario.tipo !== 'administrador' && req.usuario.tipo !== 'super_admin')) {
    throw new ForbiddenError('Esta ação exige permissão de Administrador.');
  }
  next();
}

export function exigirSuperAdmin(req: Request, _res: Response, next: NextFunction) {
  if (!req.usuario || req.usuario.tipo !== 'super_admin') {
    throw new ForbiddenError('Esta ação exige permissão de Super Administrador.');
  }
  next();
}
