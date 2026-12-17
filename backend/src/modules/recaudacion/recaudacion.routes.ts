// recaudacion.routes.ts
import { Router } from 'express';
import { authenticate } from '../../shared/middlewares/auth.middleware';
import { RecaudacionController } from './recaudacion.controller';
import { RecaudacionMssqlRepository } from './recaudacion.mssql.repository';
import { RecaudacionService } from './recaudacion.service';

const router = Router();
const repo = new RecaudacionMssqlRepository();
const service = new RecaudacionService(repo);
const controller = new RecaudacionController(service);

router.use(authenticate);
router.get('/dashboard', controller.getDashboard);
router.get('/export/excel', controller.exportExcel);

export { router as recaudacionRoutes };