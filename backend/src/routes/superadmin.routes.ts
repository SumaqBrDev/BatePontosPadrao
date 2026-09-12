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
  listarEmpresasFinanceiro,
  exportarRelatorioFinanceiro,
  obterMetricasFinanceiras,
  obterTimelineEmpresa,
  atualizarBillingMode,
} from '../controllers/superadmin.controller';
import { autenticar, exigirSuperAdmin } from '../middlewares/auth';

const router = Router();

// Todas as rotas requerem autenticação + super_admin
router.use(autenticar, exigirSuperAdmin);

// Empresas
router.get('/empresas', listarEmpresas);
router.post('/empresas', criarEmpresa);

// Financial Dashboard (Super Admin only)
router.get('/empresas/financiero', listarEmpresasFinanceiro);
router.get('/empresas/financiero/export', exportarRelatorioFinanceiro);
router.get('/empresas/financiero/metrics', obterMetricasFinanceiras);
router.get('/empresas/financiero/:id/timeline', obterTimelineEmpresa);

// Admins por empresa
router.get('/empresas/:id/admins', listarAdmins);
router.post('/empresas/:id/admins', criarAdmin);
router.patch('/empresas/:id/admins/:userId', atualizarAdmin);
router.delete('/empresas/:id/admins/:userId', desativarAdmin);

// Dynamic empresa routes must remain after static financial routes.
router.patch('/empresas/:id/billing-mode', atualizarBillingMode);
router.get('/empresas/:id', obterEmpresa);
router.patch('/empresas/:id', atualizarEmpresa);
router.delete('/empresas/:id', desativarEmpresa);
router.delete('/empresas/:id/permanente', excluirEmpresa);

export default router;
