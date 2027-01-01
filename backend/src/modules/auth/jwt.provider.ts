import { Injectable } from '@nestjs/common';
import { AuthenticationRegistry, JwtBearerProvider, type JwtClaims } from '@nestjs/authentication';
import type { AuthenticatedUser } from '../../common/types/authentication.types.js';
import { UserService } from '../user/user.service.js';

@Injectable()
export class JwtProvider extends JwtBearerProvider<AuthenticatedUser> {
  constructor(private readonly users: UserService, registry: AuthenticationRegistry) {
    super();
    registry.registerProvider(this);
  }

  // Loaded per request: deleted users and role changes apply at once.
  validate({ sub }: JwtClaims) {
    return sub ? this.users.findById(sub) : null;
  }
}
