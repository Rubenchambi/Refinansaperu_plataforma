import { Request, Response, NextFunction } from 'express';
import { exportContactoQuerySchema, scoreContactoQuerySchema } from './score-telefono.dto';
import { ScoreTelefonoService } from './score-telefono.service';

export class ScoreTelefonoController {
  constructor(private readonly scoreService: ScoreTelefonoService) {}

  carteras = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const data = await this.scoreService.getCarteras(req.user!.sub, req.user!.role);
      res.status(200).json({ ok: true, data });
    } catch (error) {
      next(error);
    }
  };

  contacto = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const filters = scoreContactoQuerySchema.parse(req.query);
      const data = await this.scoreService.getContacto(req.user!.sub, req.user!.role, filters);
      res.status(200).json({ ok: true, data });
    } catch (error) {
      next(error);
    }
  };

  resumenContacto = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { page: _p, limit: _l, ...filters } = scoreContactoQuerySchema.parse(req.query);
      const data = await this.scoreService.getContactoResumen(
        req.user!.sub,
        req.user!.role,
        filters
      );
      res.status(200).json({ ok: true, data });
    } catch (error) {
      next(error);
    }
  };

  exportarContacto = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { formato, ...filters } = exportContactoQuerySchema.parse(req.query);
      const file = await this.scoreService.exportContacto(
        req.user!.sub,
        req.user!.role,
        filters,
        formato
      );

      res.setHeader('Content-Type', file.contentType);
      res.setHeader('Content-Disposition', `attachment; filename="${file.filename}"`);
      res.send(file.buffer);
    } catch (error) {
      next(error);
    }
  };

}