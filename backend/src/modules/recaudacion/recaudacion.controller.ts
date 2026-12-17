// recaudacion.controller.ts
import { NextFunction, Request, Response } from 'express';
import { recaudacionQuerySchema } from './recaudacion.dto';
import { RecaudacionService } from './recaudacion.service';

export class RecaudacionController {
  constructor(private readonly service: RecaudacionService) {}

  getDashboard = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const filters = recaudacionQuerySchema.parse(req.query);
      const data = await this.service.getDashboardData(req.user!.sub, req.user!.role, filters);
      res.json({ ok: true, data });
    } catch (error) {
      next(error);
    }
  };

  exportExcel = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const filters = recaudacionQuerySchema.parse(req.query);
      const file = await this.service.exportExcel(req.user!.sub, req.user!.role, filters);
      res.setHeader(
        'Content-Type',
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
      );
      res.setHeader('Content-Disposition', `attachment; filename="${file.filename}"`);
      res.send(file.buffer);
    } catch (error) {
      next(error);
    }
  };
}