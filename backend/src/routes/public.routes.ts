import { Router } from 'express';
import { solicitarAssinatura } from '../controllers/public.controller';
import { listarDocumentosLegais, obterDocumentoLegal } from '../controllers/legal-document.controller';

const router = Router();

// Rotas públicas — sem autenticação
router.post('/solicitar-assinatura', solicitarAssinatura);

// LGPD (PER-18) — documentos legais versionados, leitura pública
router.get('/legal-docs', listarDocumentosLegais);
router.get('/legal-docs/:tipo', obterDocumentoLegal);

export default router;
