import { Router } from 'express';
import { login, logout, refreshToken, trocarSenha, resetarSenha } from '../controllers/auth.controller';
import { autenticar, exigirAdmin } from '../middlewares/auth';

const router = Router();

router.post('/login', login);
router.post('/logout', autenticar, logout);
router.post('/refresh', refreshToken);
router.patch('/password', autenticar, trocarSenha);
router.post('/admin/reset-password/:userId', autenticar, exigirAdmin, resetarSenha);

export default router;
