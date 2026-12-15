import { Request, Response, NextFunction } from 'express';
import { AppError } from '../../shared/middlewares/error.middleware';
import {
  createUserSchema,
  listUsersQuerySchema,
  resetPasswordSchema,
  updateUserSchema,
} from './user.dto';
import { UserService } from './user.service';

export class UserController {
  constructor(private readonly userService: UserService) {}

    private parseId(rawId: string | string[] | undefined): number {
        const value = Array.isArray(rawId) ? rawId[0] : rawId;
        const id = Number(value);

        if (!value || !Number.isInteger(id) || id <= 0) {
          throw new AppError(400, 'ID de usuario inválido');
        }
        return id;
      }

      list = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
          const filters = listUsersQuerySchema.parse(req.query);
          const result = await this.userService.list(filters);
          res.status(200).json({ ok: true, data: result });
        } catch (error) {
          next(error);
        }
      };

      stats = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
          const stats = await this.userService.getStats();
          res.status(200).json({ ok: true, data: stats });
        } catch (error) {
          next(error);
        }
      };

      getById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
          const id = this.parseId(req.params.id);
          const user = await this.userService.getById(id);
          res.status(200).json({ ok: true, data: user });
        } catch (error) {
          next(error);
        }
      };

      create = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
          const dto = createUserSchema.parse(req.body);
          const user = await this.userService.create(dto);
          res.status(201).json({
            ok: true,
            message: 'Usuario creado correctamente',
            data: user,
          });
        } catch (error) {
          next(error);
        }
      };

      update = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
          const id = this.parseId(req.params.id);
          const dto = updateUserSchema.parse(req.body);
          const user = await this.userService.update(id, dto);
          res.status(200).json({
            ok: true,
            message: 'Usuario actualizado correctamente',
            data: user,
          });
        } catch (error) {
          next(error);
        }
      };

      remove = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
          const id = this.parseId(req.params.id);
          await this.userService.remove(id, req.user!.sub);
          res.status(200).json({
            ok: true,
            message: 'Usuario retirado correctamente',
          });
        } catch (error) {
          next(error);
        }
      };

      unlock = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
          const id = this.parseId(req.params.id);
          await this.userService.unlockUser(id);
          res.status(200).json({
            ok: true,
            message: 'Cuenta desbloqueada correctamente',
          });
        } catch (error) {
          next(error);
        }
      };

      resetPassword = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
          const id = this.parseId(req.params.id);
          const { temporaryPassword } = resetPasswordSchema.parse(req.body || {});
          const generatedPassword = await this.userService.resetTemporaryPassword(
            id,
            temporaryPassword
          );

          res.status(200).json({
            ok: true,
            message: 'Contraseña temporal generada. El usuario deberá cambiarla al ingresar.',
            data: { temporaryPassword: generatedPassword },
          });
        } catch (error) {
          next(error);
        }
      };
}