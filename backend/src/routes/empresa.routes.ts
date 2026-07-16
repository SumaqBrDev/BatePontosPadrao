import { Router } from 'express';
import { autenticar, exigirAdmin } from '../middlewares/auth';
import {
  obterConfigPublica,
  obterMinhaEmpresa,
  atualizarMinhaEmpresa,
} from '../controllers/empresa.controller';

const router = Router();

// Rotas públicas (ou com autenticação opcional)
router.get('/empresa/config', obterConfigPublica);

// Rotas de admin (autenticação + role administrador)
router.get('/admin/empresa', autenticar, exigirAdmin, obterMinhaEmpresa);
router.patch('/admin/empresa', autenticar, exigirAdmin, atualizarMinhaEmpresa);

export default router;
