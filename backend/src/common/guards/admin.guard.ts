import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from '@nestjs/common';
import type { AuthenticatedUser } from '../types/authentication.types.js';

/** Runs after the global authentication guard, which sets request.user. */
@Injectable()
export class AdminGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const { user } = context.switchToHttp().getRequest<{ user?: AuthenticatedUser }>();
    if (user?.role !== 'admin') throw new ForbiddenException('Admin only');
    return true;
  }
}
