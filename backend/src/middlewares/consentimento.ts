import { Request, Response, NextFunction } from 'express';
import { ForbiddenError } from '../utils/errors';
import { obterStatusConsentimento } from '../services/consent.service';
// Carrega a augmentation global de `req.usuario` (declarada em middlewares/auth).
import '../middlewares/auth';

/**
 * PER-18 (LGPD) — gate de re-consentimento para usuários existentes.
 *
 * Comportamento:
 * - Aplica-se APÓS `autenticar` (não autentica sozinho).
 * - `super_admin` é explicitamente isento (política de plataforma, sem empresa).
 * - Usuários sem evidência vigente de TODOS os documentos obrigatórios ativos
 *   recebem 403 com código `CONSENT_REQUIRED`.
 * - A resposta NÃO expõe o histórico do usuário — apenas o sinal seguro.
 * - As rotas de recuperação (status/aceite de consentimento, logout, troca de
 *   senha) não passam por este middleware (ver server.ts e auth.routes.ts).
 */
export async function exigirConsentimentoVigente(req: Request, _res: Response, next: NextFunction) {
  const usuario = req.usuario;

  if (!usuario) {
    // Não deveria ocorrer (autenticar roda antes); falha fechada.
    throw new ForbiddenError('Não autenticado.');
  }

  // Política explícita: super_admin não passa pelo gate de empresa/consentimento.
  if (usuario.tipo === 'super_admin') {
    return next();
  }

  const status = await obterStatusConsentimento(usuario.sub);

  if (status.consentimentoObrigatorioPendente) {
    throw new ForbiddenError(
      'Você precisa aceitar a versão atual dos documentos obrigatórios para continuar.',
      'CONSENT_REQUIRED'
    );
  }

  return next();
}
