export type UserRole = 'ADMIN' | 'SUPERVISOR' | 'ANALISTA';
export type UserSexo = 'M' | 'F';
export type UserEstado = 'ACTIVO' | 'SUSPENDIDO' | 'RETIRADO';

export interface UserEntity {
id: number;
  nroDocumento: string;
  email: string;
  fullName: string;
  telefono: string | null;
  direccion: string | null;
  sexo: UserSexo | null;
  fechaNac: Date | null;
  passwordHash: string;
  role: UserRole;
  estado: UserEstado;
  failedAttempts: number;
  lockedUntil: Date | null;
  mustChangePassword: boolean;
  lastLogin: Date | null;
  createdAt: Date;
  updatedAt: Date;
  deletedAt: Date | null;
  carteraIds: number[];
}

export type PublicUser = Omit<UserEntity, 'passwordHash' | 'deletedAt'>;


export interface UserFilterParams {
  search?: string;
  role?: UserRole;
  estado?: UserEstado;
  page: number;
  limit: number;
}

export interface PaginatedUsers {
  items: PublicUser[];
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