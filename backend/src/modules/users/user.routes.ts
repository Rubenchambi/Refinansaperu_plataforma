import { Router } from 'express';
import { authenticate, authorizeRoles } from '../../shared/middlewares/auth.middleware';
import { UserController } from './user.controller';
import { UserPostgresRepository } from './user.postgres.repository';
import { UserService } from './user.service';

const router = Router();

const userRepository = new UserPostgresRepository();
const userService = new UserService(userRepository);
const userController = new UserController(userService);

// Todas las rutas de gestión de usuarios requieren sesión activa
router.use(authenticate);

// KPIs y listado visibles para ADMIN y SUPERVISOR
router.get('/stats', authorizeRoles('ADMIN', 'SUPERVISOR'), userController.stats);
router.get('/', authorizeRoles('ADMIN', 'SUPERVISOR'), userController.list);
router.get('/:id', authorizeRoles('ADMIN', 'SUPERVISOR'), userController.getById);

// Creación, edición y baja lógica exclusivas para ADMIN
router.post('/', authorizeRoles('ADMIN'), userController.create);
router.put('/:id', authorizeRoles('ADMIN'), userController.update);
router.delete('/:id', authorizeRoles('ADMIN'), userController.remove);
router.post('/:id/unlock', authorizeRoles('ADMIN'), userController.unlock);
router.post('/:id/reset-password', authorizeRoles('ADMIN'), userController.resetPassword);

export default router;