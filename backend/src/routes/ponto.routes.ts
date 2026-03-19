import { Router } from 'express';
import { autenticar } from '../middlewares/auth';
import { marcarPonto, obterHoje, obterEspelho, editarPonto, exportarEspelho, adicionarDia } from '../controllers/ponto.controller';
import { exportarExcelColaborador } from '../controllers/excel.controller';

const router = Router();

// Todas as rotas de ponto exigem autenticação
router.use(autenticar);

router.post('/marcar',        marcarPonto);
router.post('/adicionar-dia', adicionarDia);
router.get('/hoje',           obterHoje);
router.get('/espelho',        obterEspelho);
router.get('/exportar',       exportarEspelho);
router.get('/exportar-excel', exportarExcelColaborador);
router.patch('/editar/:id',   editarPonto);

export default router;
