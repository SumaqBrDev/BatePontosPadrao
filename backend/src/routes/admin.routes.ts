import { Router } from 'express';
import { autenticar, exigirAdmin } from '../middlewares/auth';
import {
  listarRelatorioGeral,
  obterRelatorioDetalhado,
  listarUsuarios,
  criarUsuario,
  atualizarUsuario,
  desativarUsuario,
  preencherDiasFaltantes,
} from '../controllers/admin.controller';
import { exportarExcelAdmin } from '../controllers/excel.controller';

const router = Router();

// Todas as rotas /admin exigem autenticação + role de administrador
router.use(autenticar, exigirAdmin);

router.get('/relatorio/geral',               listarRelatorioGeral);
router.get('/relatorio/detalhado',           obterRelatorioDetalhado);
router.get('/relatorio/exportar-excel',      exportarExcelAdmin);
router.post('/relatorio/preencher-faltantes', preencherDiasFaltantes);
router.get('/usuarios',                      listarUsuarios);
router.post('/usuarios',                     criarUsuario);
router.patch('/usuarios/:id',                atualizarUsuario);
router.delete('/usuarios/:id',               desativarUsuario);

export default router;
