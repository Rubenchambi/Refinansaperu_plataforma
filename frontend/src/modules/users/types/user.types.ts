import type { AuthUser, UserEstado, UserRole, UserSexo } from '../../auth/types/auth.types';

export type UserItem = AuthUser;

export interface UserFilterQuery {
  search?: string;
  role?: UserRole | '';
  estado?: UserEstado | '';
  page: number;
  limit: number;
}

export interface PaginatedUsersResponse {
  items: UserItem[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface UserKpiStats {
  totalOperativos: number;
  porEstado: {
    activos: number;
    suspendidos: number;
    retirados: number;
  };
  porRol: {
    admin: number;
    supervisor: number;
    analista: number;
  };
  activosHoy: number;
}

export interface CreateUserPayload {
  nroDocumento: string;
  email: string;
  fullName: string;
  telefono?: string | null;
  direccion?: string | null;
  sexo?: UserSexo | null;
  fechaNac?: string | null;
  password: string;
  role: UserRole;
  estado: 'ACTIVO' | 'SUSPENDIDO';
  carteraIds: number[];
}

export interface UpdateUserPayload extends Partial<Omit<CreateUserPayload, 'password'>> {
  password?: string;
}