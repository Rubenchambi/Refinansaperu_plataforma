import { CreateUserDto, UpdateUserDto } from './user.dto';
import {
  PaginatedUsers,
  PublicUser,
  UserEntity,
  UserFilterParams,
  UserKpiStats,
} from './user.entity';

export interface CreateUserPersistenceData extends Omit<CreateUserDto, 'password'> {
  passwordHash: string;
}

export interface UpdateUserPersistenceData extends Omit<UpdateUserDto, 'password'> {
  passwordHash?: string;
}

export interface IUserRepository {
  findByEmail(email: string): Promise<UserEntity | null>;
  findByDocumento(nroDocumento: string): Promise<UserEntity | null>;
  findById(id: number): Promise<UserEntity | null>;
  findAll(filters: UserFilterParams): Promise<PaginatedUsers>;
  create(data: CreateUserPersistenceData): Promise<PublicUser>;
  update(id: number, data: UpdateUserPersistenceData): Promise<PublicUser>;
  softDelete(id: number): Promise<void>;
  updateLastLogin(id: number): Promise<void>;
  getStats(): Promise<UserKpiStats>;
  registerFailedAttempt(id: number, attempts: number, lockedUntil: Date | null): Promise<void>;
  resetSecurityOnLogin(id: number): Promise<void>;
  unlockAccount(id: number): Promise<void>;
  setTemporaryPassword(id: number, passwordHash: string): Promise<void>;
  changeOwnPassword(id: number, passwordHash: string): Promise<void>;
}