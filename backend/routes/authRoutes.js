import { Router } from 'express';
import * as authController from '../controllers/authController.js';
import { authenticateToken } from '../middleware/authMiddleware.js';

const router = Router();

//POST /auth/register - Registro
router.post('/register', authController.registerController);

//POST /auth/login - Login
router.post('/login', authController.loginController);

//POST /auth/logout - Logout (sin token obligatorio: debe poder borrar una cookie vencida)
router.post('/logout', authController.logoutController);

//GET /auth/me - Usuario de la sesión actual
router.get('/me', authenticateToken, authController.meController);

export default router;
