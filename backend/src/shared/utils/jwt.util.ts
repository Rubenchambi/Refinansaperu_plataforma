import jwt from 'jsonwebtoken';
import { env } from '../../config/env.config';

export interface JwtPayload {
  sub: number;
  email: string;
  role: string;
}

export const jwtUtil = {
  sign(payload: JwtPayload): string {
    return jwt.sign(payload, env.JWT_SECRET, {
      expiresIn: env.JWT_EXPIRES_IN as jwt.SignOptions['expiresIn'],
    });
  },
  verify(token: string): JwtPayload {
    return jwt.verify(token, env.JWT_SECRET) as unknown as JwtPayload;
  },
};