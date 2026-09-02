import { Router } from 'express';
import { autenticar, exigirProfessor, exigirHabilitado } from '../middlewares/auth';
import { exigirAssinaturaAtiva } from '../middlewares/assinatura';
import { exigirConsentimentoVigente } from '../middlewares/consentimento';
import {
  listarDiarioTurmas,
  obterDiarioTurma,
  atualizarDiarioLote,
  atualizarDiarioAula,
} from '../controllers/professor.controller';

const router = Router();

// Diário do professor — todas as rotas exigem JWT com tipo 'professor' (D4).
// D5: leituras (GET) ficam abertas para inabilitados; escritas (PUT) exigem
// usuário habilitado. Escopo por empresa/professor é feito no controller.
router.use(autenticar, exigirProfessor);
// PER-18 (LGPD) — gate de re-consentimento.
router.use(exigirConsentimentoVigente);
router.use(exigirAssinaturaAtiva);

router.get('/turmas',                        listarDiarioTurmas);
router.get('/turmas/:id',                    obterDiarioTurma);

// Ordem importa: '/aulas/batch' precisa ser declarada antes de '/aulas/:aulaId'.
router.put('/turmas/:id/aulas/batch',        exigirHabilitado, atualizarDiarioLote);
router.put('/turmas/:id/aulas/:aulaId',      exigirHabilitado, atualizarDiarioAula);

export default router;
