import { Router } from 'express';
//import rateLimit from 'express-rate-limit';
import { rateLimit } from 'express-rate-limit';
import { authenticate } from '../../shared/middlewares/auth.middleware';
import { UserPostgresRepository } from '../users/user.postgres.repository';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';

const router = Router();

// Inyección de dependencias
const userRepository = new UserPostgresRepository();
const authService = new AuthService(userRepository);
const authController = new AuthController(authService);

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: {
    ok: false,
    message: 'Demasiados intentos de inicio de sesión. Intenta nuevamente en 15 minutos.',
  },
  standardHeaders: true,
  legacyHeaders: false,
});

router.post('/login', loginLimiter, authController.login);
router.get('/me', authenticate, authController.me);
router.post('/change-password', authenticate, authController.changePassword);
export default router;