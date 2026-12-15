import { Request, Response, NextFunction } from 'express';
import { jwtUtil, JwtPayload } from '../utils/jwt.util';
import { AppError } from './error.middleware';

declare global {
  namespace Express {
    interface Request {
      user?: JwtPayload;
    }
  }
}

export const authenticate = (req: Request, _res: Response, next: NextFunction): void => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    throw new AppError(401, 'Token de autenticación no proporcionado');
  }

  const token = authHeader.split(' ')[1];

  try {
    req.user = jwtUtil.verify(token);
    next();
  } catch {
    throw new AppError(401, 'Token inválido o expirado');
  }
};

export const authorizeRoles = (...allowedRoles: string[]) => {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      throw new AppError(403, 'No tienes permisos para realizar esta acción');
    }
    next();
  };
};