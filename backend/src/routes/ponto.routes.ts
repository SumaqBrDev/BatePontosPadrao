import { Router } from 'express';
import { autenticar, exigirHabilitado } from '../middlewares/auth';
import { exigirAssinaturaAtiva } from '../middlewares/assinatura';
import { exigirConsentimentoVigente } from '../middlewares/consentimento';
import { marcarPonto, obterHoje, obterEspelho, editarPonto, exportarEspelho, adicionarDia, marcarFaltou } from '../controllers/ponto.controller';
import { exportarExcelColaborador } from '../controllers/excel.controller';

const router = Router();

// Todas as rotas de ponto exigem autenticação
router.use(autenticar);
// PER-18 (LGPD) — gate de re-consentimento: usuários sem evidência vigente
// dos documentos obrigatórios recebem 403 CONSENT_REQUIRED.
router.use(exigirConsentimentoVigente);
router.use(exigirAssinaturaAtiva);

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
