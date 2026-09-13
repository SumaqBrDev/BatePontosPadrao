import { Router } from 'express';
import { autenticar, exigirAdmin, exigirHabilitado } from '../middlewares/auth';
import { exigirAssinaturaAtiva } from '../middlewares/assinatura';
import { exigirConsentimentoVigente } from '../middlewares/consentimento';
import { atualizarContrato, criarContrato, excluirContrato, listarContratos } from '../controllers/contrato.controller';

const router = Router();

router.use(autenticar, exigirAdmin, exigirConsentimentoVigente, exigirAssinaturaAtiva);
router.get('/', listarContratos);
router.post('/', exigirHabilitado, criarContrato);
router.put('/:id', exigirHabilitado, atualizarContrato);
router.delete('/:id', exigirHabilitado, excluirContrato);

export default router;
