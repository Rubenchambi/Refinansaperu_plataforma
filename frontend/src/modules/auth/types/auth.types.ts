import type { CreateUserPayload } from "../../users/types/user.types";

export type UserRole = 'ADMIN' | 'SUPERVISOR' | 'ANALISTA';
export type UserSexo = 'M' | 'F';
export type UserEstado = 'ACTIVO' | 'SUSPENDIDO' | 'RETIRADO';

export interface AuthUser {
  id: number;
  nroDocumento: string;
  email: string;
  fullName: string;
  telefono: string | null;
  direccion: string | null;
  sexo: UserSexo | null;
  fechaNac: string | null;
  role: UserRole;
  estado: UserEstado;
  failedAttempts: number;
  lockedUntil: string | null;
  mustChangePassword: boolean;
  lastLogin: string | null;
  createdAt: string;
  updatedAt: string;
  carteraIds: number[];
}

export interface UpdateUserPayload extends Partial<Omit<CreateUserPayload, 'password'>> {
  password?: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface ChangePasswordPayload {
  currentPassword: string;
  newPassword: string;
}

export interface LoginResponse {
  ok: boolean;
  message: string;
  data: {
    token: string;
    user: AuthUser;
  };
}