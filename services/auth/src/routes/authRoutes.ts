import { Router } from 'express';
import { AuthController } from '../controllers/authController';
import { authenticateToken } from '../middleware/auth';

const router = Router();

// POST /auth/login - Iniciar sesión
router.post('/login', AuthController.login);

// POST /auth/register - Registrar nuevo usuario
router.post('/register', AuthController.register);

// POST /auth/verify - Verificar token
router.post('/verify', AuthController.verifyToken);

// GET /auth/me - Obtener usuario actual (requiere autenticación)
router.get('/me', authenticateToken, AuthController.getCurrentUser);

export { router as authRoutes }; 