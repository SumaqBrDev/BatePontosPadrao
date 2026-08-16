import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { UnauthorizedError, ForbiddenError } from '../utils/errors';

// D1 — Sessão absoluta de 10 minutos: `now - loginAt >= SESSAO_MAX_MS` → 401.
export const SESSAO_MAX_MS = 10 * 60 * 1000;

export type TipoEfetivo = 'super_admin' | 'administrador' | 'colaborador' | 'professor';

export interface AuthPayload {
  sub: string;           // usuario_id (UUID)
  tipo: TipoEfetivo;     // D4: 'professor' é derivado do cargo e vive SÓ no JWT
  nome: string;
  empresaId: string | null;     // empresa_id (UUID) ou null para super_admin
  empresaSlug?: string | null;  // slug da empresa para branding
  inhabilitado: boolean;        // D5: tokens antigos → false
  loginAt: number;              // D1: ms epoch da emissão (sessão absoluta)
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

  let payload: AuthPayload;
  try {
    payload = jwt.verify(token, process.env.JWT_ACCESS_SECRET as string) as AuthPayload;
  } catch {
    throw new UnauthorizedError('Token inválido ou expirado.');
  }

  // D1 — sessão absoluta de 10 minutos ancorada no loginAt.
  // Tokens antigos sem `loginAt` são tratados como expirados (comportamento
  // legado especificado: missing → expired).
  const loginAt = typeof payload.loginAt === 'number' ? payload.loginAt : NaN;
  if (!Number.isFinite(loginAt) || Date.now() - loginAt >= SESSAO_MAX_MS) {
    throw new UnauthorizedError('Sessão expirada. Faça login novamente.');
  }

  req.usuario = {
    ...payload,
    inhabilitado: payload.inhabilitado === true, // tokens antigos → false
  };
  next();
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

// D5 — inabilitado é somente leitura/exportação: bloqueia TODA escrita.
export function exigirHabilitado(req: Request, _res: Response, next: NextFunction) {
  if (req.usuario?.inhabilitado) {
    throw new ForbiddenError('Usuário inabilitado: apenas leitura e exportação são permitidas.');
  }
  next();
}

// D4 — papel de professor vem EXCLUSIVAMENTE do JWT assinado. Claims enviados
// pelo cliente (body/headers) são ignorados por construção: nunca são lidos.
export function exigirProfessor(req: Request, _res: Response, next: NextFunction) {
  if (!req.usuario || req.usuario.tipo !== 'professor') {
    throw new ForbiddenError('Esta ação exige perfil de Professor.');
  }
  next();
}
