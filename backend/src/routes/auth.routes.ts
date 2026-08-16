import { Router } from 'express';
import { login, logout, refreshToken, trocarSenha, resetarSenha, atualizarPerfil } from '../controllers/auth.controller';
import { autenticar, exigirAdmin, exigirHabilitado } from '../middlewares/auth';

const router = Router();

router.post('/login', login);
router.post('/logout', autenticar, logout);
router.post('/refresh', refreshToken);
// D5 — profile e troca de senha são escritas: exigem usuário HABILITADO.
router.patch('/profile', autenticar, exigirHabilitado, atualizarPerfil);
router.patch('/password', autenticar, exigirHabilitado, trocarSenha);
router.post('/admin/reset-password/:userId', autenticar, exigirAdmin, resetarSenha);

export default router;
