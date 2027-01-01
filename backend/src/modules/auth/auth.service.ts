import { BadRequestException, Injectable, UnauthorizedException } from '@nestjs/common';
import { PasswordHasher, TokenService } from '@nestjs/authentication';
import type { AuthenticatedUser } from '../../common/types/authentication.types.js';
import { AuditService } from '../../core/audit/audit.service.js';
import type { CreateUserDto } from '../user/dto/create-user.dto.js';
import { UserService } from '../user/user.service.js';
import type { ChangePasswordDto } from './dto/change-password.dto.js';
import type { LoginUserDto } from './dto/login-user.dto.js';

@Injectable()
export class AuthService {
  constructor(
    private readonly users: UserService,
    private readonly hasher: PasswordHasher,
    private readonly tokens: TokenService,
    private readonly audit: AuditService,
  ) {}

  async register({ password, ...profile }: CreateUserDto) {
    const user = await this.users.create({ ...profile, passwordHash: await this.hasher.hash(password) });
    return this.tokens.issue(user.id, { method: 'password' });
  }

  async login({ email, password }: LoginUserDto) {
    const found = await this.users.findCredentials(email);
    // Verify even with no user, so timing does not reveal which emails exist.
    const valid = await this.hasher.verify(password, found?.passwordHash);
    if (!found || !valid) throw new UnauthorizedException('Invalid email or password');

    const { id } = found.user;
    await this.users.markLoggedIn(id);
    await this.audit.record({ actorId: id, action: 'auth.login', entity: 'user', entityId: id });
    return this.tokens.issue(id, { method: 'password' });
  }

  async changePassword(user: AuthenticatedUser, { currentPassword, newPassword }: ChangePasswordDto) {
    const found = await this.users.findCredentials(user.email);
    const valid = await this.hasher.verify(currentPassword, found?.passwordHash);
    if (!found || !valid) throw new BadRequestException('Current password is wrong');
    await this.users.updatePasswordHash(user.id, await this.hasher.hash(newPassword));
    // Sign out every device; issued access tokens still run until they expire.
    await this.tokens.revokeAll(user.id);
  }

  refresh(refreshToken: string) {
    return this.tokens.refresh(refreshToken);
  }

  async logout(refreshToken: string) {
    await this.tokens.revoke(refreshToken);
  }
}
