import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../auth/auth.service';
import { can } from './can';
import type { Feature } from './features';

export const accessGuard =
  (feature: Feature): CanActivateFn =>
  async () => {
    const auth = inject(AuthService);
    const router = inject(Router);
    const user = auth.user() ?? (await auth.loadUser().catch(() => null));
    return can(user, feature) || router.parseUrl('/');
  };
