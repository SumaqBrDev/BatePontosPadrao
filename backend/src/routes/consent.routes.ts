import { Router } from 'express';
import { autenticar, exigirHabilitado } from '../middlewares/auth';
import {
  listarMeuHistorico,
  obterStatus,
  conceder,
  revogar,
  exportarMeusDados,
} from '../controllers/consent.controller';

/**
 * PER-18 (LGPD) — rotas autenticadas de consentimento.
 * Montadas em `/api/auth/consentimentos` (ver server.ts).
 *
 * Regras:
 * - Leituras (histórico/status/export) exigem apenas autenticação.
 * - Escritas (conceder/revogar) exigem usuário HABILITADO (D5).
 * - O middleware de re-consentimento NÃO se aplica aqui: estas rotas são o
 *   caminho de recuperação (status + aceite) do gate CONSENT_REQUIRED.
 */
const router = Router();

router.get('/', autenticar, listarMeuHistorico);
router.get('/status', autenticar, obterStatus);
router.get('/export', autenticar, exportarMeusDados);
router.post('/', autenticar, exigirHabilitado, conceder);
router.post('/:tipo/revogar', autenticar, exigirHabilitado, revogar);

export default router;
