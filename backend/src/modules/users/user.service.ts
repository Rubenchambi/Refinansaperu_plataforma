import { AppError } from '../../shared/middlewares/error.middleware';
import { passwordUtil } from '../../shared/utils/password.util';
import { CreateUserDto, UpdateUserDto } from './user.dto';
import { PaginatedUsers, PublicUser, UserFilterParams, UserKpiStats } from './user.entity';
import { IUserRepository } from './user.repository.interface';

export class UserService {
  constructor(private readonly userRepository: IUserRepository) {}

  async list(filters: UserFilterParams): Promise<PaginatedUsers> {
    return this.userRepository.findAll(filters);
  }

  async getById(id: number): Promise<PublicUser> {
    const user = await this.userRepository.findById(id);
    if (!user) {
      throw new AppError(404, 'Usuario no encontrado');
    }
    const { passwordHash: _p, deletedAt: _d, ...publicUser } = user;
    return publicUser;
  }

  async create(dto: CreateUserDto): Promise<PublicUser> {
    const [existingEmail, existingDoc] = await Promise.all([
      this.userRepository.findByEmail(dto.email),
      this.userRepository.findByDocumento(dto.nroDocumento),
    ]);

    if (existingEmail) {
      throw new AppError(409, 'El correo electrónico ya está registrado');
    }
    if (existingDoc) {
      throw new AppError(409, 'El número de documento ya está registrado');
    }

    const { password, ...rest } = dto;
    const passwordHash = await passwordUtil.hash(password);

    return this.userRepository.create({
      ...rest,
      passwordHash,
    });
  }

  async update(id: number, dto: UpdateUserDto): Promise<PublicUser> {
    const current = await this.userRepository.findById(id);
    if (!current) {
      throw new AppError(404, 'Usuario no encontrado');
    }

    if (dto.email && dto.email !== current.email) {
      const emailTaken = await this.userRepository.findByEmail(dto.email);
      if (emailTaken) throw new AppError(409, 'El correo electrónico ya está en uso');
    }

    if (dto.nroDocumento && dto.nroDocumento !== current.nroDocumento) {
      const docTaken = await this.userRepository.findByDocumento(dto.nroDocumento);
      if (docTaken) throw new AppError(409, 'El número de documento ya está en uso');
    }

    const { password, ...rest } = dto;
    const passwordHash = password ? await passwordUtil.hash(password) : undefined;

    return this.userRepository.update(id, {
      ...rest,
      ...(passwordHash && { passwordHash }),
    });
  }

  async remove(id: number, currentUserId: number): Promise<void> {
    if (id === currentUserId) {
      throw new AppError(400, 'No puedes dar de baja tu propio usuario en sesión');
    }

    const user = await this.userRepository.findById(id);
    if (!user) {
      throw new AppError(404, 'Usuario no encontrado');
    }

    await this.userRepository.softDelete(id);
  }

  async getStats(): Promise<UserKpiStats> {
    return this.userRepository.getStats();
  }

  async unlockUser(id: number): Promise<void> {
    const user = await this.userRepository.findById(id);
    if (!user) throw new AppError(404, 'Usuario no encontrado');
    if (user.estado === 'RETIRADO') {
      throw new AppError(400, 'No se puede desbloquear un usuario retirado');
    }
    await this.userRepository.unlockAccount(id);
  }

  async resetTemporaryPassword(id: number, customTempPassword?: string): Promise<string> {
    const user = await this.userRepository.findById(id);
    if (!user) throw new AppError(404, 'Usuario no encontrado');
    if (user.estado === 'RETIRADO') {
      throw new AppError(400, 'No se puede resetear clave a un usuario retirado');
    }

    const tempPassword =
      customTempPassword || `Ref${Math.floor(1000 + Math.random() * 9000)}*`;
    const hash = await passwordUtil.hash(tempPassword);

    await this.userRepository.setTemporaryPassword(id, hash);
    return tempPassword;
  }
}