import { Router } from 'express';
import { authenticate } from '../../shared/middlewares/auth.middleware';
import { ScoreTelefonoController } from './score-telefono.controller';
import { ScoreTelefonoService } from './score-telefono.service';
import { ScoreTelefonoSqlRepository } from './score-telefono.sql.repository';

const router = Router();

const scoreRepository = new ScoreTelefonoSqlRepository();
const scoreService = new ScoreTelefonoService(scoreRepository);
const scoreController = new ScoreTelefonoController(scoreService);

router.use(authenticate);

router.get('/carteras', scoreController.carteras);
router.get('/contacto', scoreController.contacto);
router.get('/contacto/resumen', scoreController.resumenContacto);
router.get('/contacto/export', scoreController.exportarContacto);
export default router;