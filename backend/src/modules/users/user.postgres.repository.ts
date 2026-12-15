import { Prisma } from '@prisma/client';
import { prisma } from '../../shared/database/prisma.client';
import {
  PaginatedUsers,
  PublicUser,
  UserEntity,
  UserFilterParams,
  UserKpiStats,
} from './user.entity';
import {
  CreateUserPersistenceData,
  IUserRepository,
  UpdateUserPersistenceData,
} from './user.repository.interface';

const publicSelect = {
id: true,
  nroDocumento: true,
  email: true,
  fullName: true,
  telefono: true,
  direccion: true,
  sexo: true,
  fechaNac: true,
  role: true,
  estado: true,
  failedAttempts: true,
  lockedUntil: true,
  mustChangePassword: true,
  lastLogin: true,
  createdAt: true,
  updatedAt: true,
  carteras: {
    select: { carteraId: true },
  },
} satisfies Prisma.UserSelect;

type RawSelectedUser = Prisma.UserGetPayload<{ select: typeof publicSelect }>;

const entityInclude = {
  carteras: {
    select: { carteraId: true },
  },
} satisfies Prisma.UserInclude;

type RawUserEntity = Prisma.UserGetPayload<{ include: typeof entityInclude }>;

function mapToPublicUser(raw: RawSelectedUser): PublicUser {
  const { carteras, ...rest } = raw;
  return {
    ...rest,
    carteraIds: carteras.map((c) => c.carteraId),
  };
}

function mapToUserEntity(raw: RawUserEntity): UserEntity {
  const { carteras, ...rest } = raw;
  return {
    ...rest,
    carteraIds: carteras.map((c) => c.carteraId),
  };
}

export class UserPostgresRepository implements IUserRepository {
  async findByEmail(email: string): Promise<UserEntity | null> {
    const user = await prisma.user.findFirst({
      where: {
        email: email.toLowerCase(),
        deletedAt: null,
      },
      include: entityInclude,
    });
    return user ? mapToUserEntity(user) : null;
  }

  async findByDocumento(nroDocumento: string): Promise<UserEntity | null> {
    const user = await prisma.user.findFirst({
      where: {
        nroDocumento,
        deletedAt: null,
      },
      include: entityInclude,
    });
    return user ? mapToUserEntity(user) : null;
  }

  async findById(id: number): Promise<UserEntity | null> {
    const user = await prisma.user.findFirst({
      where: {
        id,
        deletedAt: null,
      },
      include: entityInclude,
    });
    return user ? mapToUserEntity(user) : null;
  }

async findAll(filters: UserFilterParams): Promise<PaginatedUsers> {
    const { search, role, estado, page, limit } = filters;
    const skip = (page - 1) * limit;

    const where: Prisma.UserWhereInput = {
      estado: estado ? estado : { not: 'RETIRADO' },
      ...(role && { role }),
      ...(search && {
        OR: [
          { fullName: { contains: search, mode: 'insensitive' } },
          { email: { contains: search, mode: 'insensitive' } },
          { nroDocumento: { contains: search } },
        ],
      }),
    };

    const [total, rawItems] = await Promise.all([
      prisma.user.count({ where }),
      prisma.user.findMany({
        where,
        select: publicSelect,
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
    ]);

    return {
      items: rawItems.map(mapToPublicUser),
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit) || 1,
      },
    };
  }

  async create(data: CreateUserPersistenceData): Promise<PublicUser> {
    const { carteraIds = [], ...userData } = data;
    const created = await prisma.user.create({
      data: {
        ...userData,
        ...(carteraIds.length > 0 && {
          carteras: {
            create: carteraIds.map((carteraId) => ({ carteraId })),
          },
        }),
      },
      select: publicSelect,
    });
    return mapToPublicUser(created);
  }

  async update(id: number, data: UpdateUserPersistenceData): Promise<PublicUser> {
    const { carteraIds, ...userData } = data;

    const updated = await prisma.$transaction(async (tx) => {
      if (carteraIds !== undefined) {
        await tx.userCartera.deleteMany({ where: { userId: id } });
        if (carteraIds.length > 0) {
          await tx.userCartera.createMany({
            data: carteraIds.map((carteraId) => ({ userId: id, carteraId })),
          });
        }
      }

      return tx.user.update({
        where: { id },
        data: userData,
        select: publicSelect,
      });
    });

    return mapToPublicUser(updated);
  }

  async softDelete(id: number): Promise<void> {
    await prisma.user.update({
      where: { id },
      data: {
        estado: 'RETIRADO',
        deletedAt: new Date(),
      },
    });
  }

  async updateLastLogin(id: number): Promise<void> {
    await prisma.user.update({
      where: { id },
      data: { lastLogin: new Date() },
    });
  }

  async getStats(): Promise<UserKpiStats> {
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    const [activos, suspendidos, retirados, admin, supervisor, analista, activosHoy] =
      await Promise.all([
        prisma.user.count({ where: { estado: 'ACTIVO' } }),
        prisma.user.count({ where: { estado: 'SUSPENDIDO' } }),
        prisma.user.count({ where: { estado: 'RETIRADO' } }),
        prisma.user.count({ where: { role: 'ADMIN', estado: { not: 'RETIRADO' } } }),
        prisma.user.count({ where: { role: 'SUPERVISOR', estado: { not: 'RETIRADO' } } }),
        prisma.user.count({ where: { role: 'ANALISTA', estado: { not: 'RETIRADO' } } }),
        prisma.user.count({
          where: {
            estado: 'ACTIVO',
            lastLogin: { gte: startOfToday },
          },
        }),
      ]);

    return {
      totalOperativos: activos + suspendidos,
      porEstado: { activos, suspendidos, retirados },
      porRol: { admin, supervisor, analista },
      activosHoy,
    };
  }

  async registerFailedAttempt(
    id: number,
    attempts: number,
    lockedUntil: Date | null
  ): Promise<void> {
    await prisma.user.update({
      where: { id },
      data: {
        failedAttempts: attempts,
        lockedUntil,
      },
    });
  }

  async resetSecurityOnLogin(id: number): Promise<void> {
    await prisma.user.update({
      where: { id },
      data: {
        failedAttempts: 0,
        lockedUntil: null,
        lastLogin: new Date(),
      },
    });
  }

  async unlockAccount(id: number): Promise<void> {
    await prisma.user.update({
      where: { id },
      data: {
        failedAttempts: 0,
        lockedUntil: null,
        estado: 'ACTIVO',
      },
    });
  }

  async setTemporaryPassword(id: number, passwordHash: string): Promise<void> {
    await prisma.user.update({
      where: { id },
      data: {
        passwordHash,
        failedAttempts: 0,
        lockedUntil: null,
        estado: 'ACTIVO',
        mustChangePassword: true,
      },
    });
  }

  async changeOwnPassword(id: number, passwordHash: string): Promise<void> {
    await prisma.user.update({
      where: { id },
      data: {
        passwordHash,
        mustChangePassword: false,
      },
    });
  }
}