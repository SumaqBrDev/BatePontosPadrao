import { Router } from 'express';
import {
  listarEmpresas,
  criarEmpresa,
  obterEmpresa,
  atualizarEmpresa,
  desativarEmpresa,
  excluirEmpresa,
  listarAdmins,
  criarAdmin,
  atualizarAdmin,
  desativarAdmin,
} from '../controllers/superadmin.controller';
import { autenticar, exigirSuperAdmin } from '../middlewares/auth';

const router = Router();

// Todas as rotas requerem autenticação + super_admin
router.use(autenticar, exigirSuperAdmin);

// Empresas
router.get('/empresas', listarEmpresas);
router.post('/empresas', criarEmpresa);
router.get('/empresas/:id', obterEmpresa);
router.patch('/empresas/:id', atualizarEmpresa);
router.delete('/empresas/:id', desativarEmpresa);
router.delete('/empresas/:id/permanente', excluirEmpresa);

// Admins por empresa
router.get('/empresas/:id/admins', listarAdmins);
router.post('/empresas/:id/admins', criarAdmin);
router.patch('/empresas/:id/admins/:userId', atualizarAdmin);
router.delete('/empresas/:id/admins/:userId', desativarAdmin);

export default router;
