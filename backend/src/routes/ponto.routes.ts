import { Router } from 'express';
import { autenticar, exigirHabilitado } from '../middlewares/auth';
import { marcarPonto, obterHoje, obterEspelho, editarPonto, exportarEspelho, adicionarDia, marcarFaltou } from '../controllers/ponto.controller';
import { exportarExcelColaborador } from '../controllers/excel.controller';

const router = Router();

// Todas as rotas de ponto exigem autenticação
router.use(autenticar);

// D5 — escritas de ponto exigem usuário HABILITADO; leituras/exportações ficam
// abertas para usuários inabilitados (read/export-only). Faltou é admin-only
// (verificado no controller: administrador ou super_admin).
router.post('/marcar',        exigirHabilitado, marcarPonto);
router.post('/adicionar-dia', exigirHabilitado, adicionarDia);
router.get('/hoje',           obterHoje);
router.get('/espelho',        obterEspelho);
router.get('/exportar',       exportarEspelho);
router.get('/exportar-excel', exportarExcelColaborador);
router.patch('/editar/:id',   exigirHabilitado, editarPonto);
router.patch('/faltou/:id',   exigirHabilitado, marcarFaltou);

export default router;
