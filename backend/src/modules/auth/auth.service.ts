import { AppError } from '../../shared/middlewares/error.middleware';
import { jwtUtil } from '../../shared/utils/jwt.util';
import { passwordUtil } from '../../shared/utils/password.util';
import { PublicUser, UserEntity } from '../users/user.entity';
import { IUserRepository } from '../users/user.repository.interface';
import { ChangePasswordDto, LoginDto } from './auth.dto';

const MAX_FAILED_ATTEMPTS = 3;
const LOCK_MINUTES = 10;

export class AuthService {
  constructor(private readonly userRepository: IUserRepository) {}

  private toPublicUser(user: UserEntity): PublicUser {
    const { passwordHash: _p, deletedAt: _d, ...publicData } = user;
    return publicData;
  }

  async login(dto: LoginDto): Promise<{ token: string; user: PublicUser }> {
    const user = await this.userRepository.findByEmail(dto.email);

    if (!user) {
      throw new AppError(401, 'Credenciales incorrectas');
    }

    if (user.estado !== 'ACTIVO') {
      throw new AppError(403, `Acceso denegado. Estado de cuenta: ${user.estado}`);
    }

    // Verificar si la cuenta está temporalmente bloqueada
    if (user.lockedUntil && user.lockedUntil > new Date()) {
      const remainingMinutes = Math.ceil((user.lockedUntil.getTime() - Date.now()) / 60000);
      throw new AppError(
        423,
        `Cuenta bloqueada por múltiples intentos fallidos. Intenta en ${remainingMinutes} min o solicita desbloqueo al Administrador.`
      );
    }

    const isValidPassword = await passwordUtil.compare(dto.password, user.passwordHash);

    if (!isValidPassword) {
      const nextAttempts = user.failedAttempts + 1;
      const shouldLock = nextAttempts >= MAX_FAILED_ATTEMPTS;
      const lockedUntil = shouldLock ? new Date(Date.now() + LOCK_MINUTES * 60000) : null;

      await this.userRepository.registerFailedAttempt(user.id, nextAttempts, lockedUntil);

      if (shouldLock) {
        throw new AppError(
          423,
          `Cuenta bloqueada por ${LOCK_MINUTES} minutos tras ${MAX_FAILED_ATTEMPTS} intentos fallidos.`
        );
      }

      const attemptsLeft = MAX_FAILED_ATTEMPTS - nextAttempts;
      throw new AppError(
        401,
        `Credenciales incorrectas. Te quedan ${attemptsLeft} intento(s) antes del bloqueo.`
      );
    }

    // Login exitoso: limpiar contadores de bloqueo
    await this.userRepository.resetSecurityOnLogin(user.id);

    const token = jwtUtil.sign({
      sub: user.id,
      email: user.email,
      role: user.role,
    });

    return {
      token,
      user: {
        ...this.toPublicUser(user),
        failedAttempts: 0,
        lockedUntil: null,
      },
    };
  }

  async changeOwnPassword(userId: number, dto: ChangePasswordDto): Promise<void> {
    const user = await this.userRepository.findById(userId);
    if (!user || user.estado !== 'ACTIVO') {
      throw new AppError(404, 'Usuario no disponible');
    }

    const isCurrentValid = await passwordUtil.compare(dto.currentPassword, user.passwordHash);
    if (!isCurrentValid) {
      throw new AppError(400, 'La contraseña actual es incorrecta');
    }

    const newHash = await passwordUtil.hash(dto.newPassword);
    await this.userRepository.changeOwnPassword(user.id, newHash);
  }

  async getProfile(userId: number): Promise<PublicUser> {
    const user = await this.userRepository.findById(userId);
    if (!user || user.estado !== 'ACTIVO') {
      throw new AppError(404, 'Usuario no disponible');
    }
    return this.toPublicUser(user);
  }
}