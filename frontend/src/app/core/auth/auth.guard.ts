import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from './auth.service';

// UX only: the API is what enforces access.
export const authGuard: CanActivateFn = () =>
  inject(AuthService).isSignedIn() || inject(Router).parseUrl('/auth/login');
