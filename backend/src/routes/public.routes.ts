import { Router } from 'express';
import { solicitarAssinatura } from '../controllers/public.controller';

const router = Router();

// Rotas públicas — sem autenticação
router.post('/solicitar-assinatura', solicitarAssinatura);

export default router;
