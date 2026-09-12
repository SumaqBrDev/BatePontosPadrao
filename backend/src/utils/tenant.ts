import { Request } from 'express';
import { ForbiddenError } from './errors';

/**
 * Prisma tenant scope for authenticated requests.
 * super_admin keeps cross-company visibility; other roles remain scoped.
 */
export function escopoEmpresa(req: Request): { empresaId?: string } {
  return req.usuario!.tipo === 'super_admin' ? {} : { empresaId: req.usuario!.empresaId! };
}

/**
 * Concrete company id for flows that cannot operate without a tenant context.
 */
export function getEmpresaId(req: Request): string {
  const empresaId = req.usuario!.empresaId;
  if (!empresaId) throw new ForbiddenError('Super admin não tem empresa associada.');
  return empresaId;
}
