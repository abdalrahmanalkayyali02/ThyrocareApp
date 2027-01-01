import { HttpErrorResponse, HttpInterceptorFn, HttpRequest } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, from, switchMap, throwError } from 'rxjs';
import { APP_CONFIG } from '../config/app-config';
import { AuthService } from './auth.service';

const withToken = (request: HttpRequest<unknown>, token: string) =>
  request.clone({ setHeaders: { Authorization: `Bearer ${token}` } });

export const authInterceptor: HttpInterceptorFn = (request, next) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  const { apiBaseUrl } = inject(APP_CONFIG);
  const token = auth.accessToken();

  // Send the token to our API only, and not to the token endpoints.
  const isOurs = request.url.startsWith(`${apiBaseUrl}/`);
  const isTokenRoute = /\/auth\/(login|register|refresh|logout)$/.test(request.url);
  if (!token || !isOurs || isTokenRoute) return next(request);

  return next(withToken(request, token)).pipe(
    catchError((error: HttpErrorResponse) => {
      if (error.status !== 401) return throwError(() => error);
      return from(auth.refresh(token)).pipe(
        catchError((refreshError: { status: number }) => {
          // Sign out only if the server rejected the token, not on network errors.
          if (refreshError.status === 401) {
            auth.clearSession();
            void router.navigateByUrl('/auth/login');
          }
          return throwError(() => refreshError);
        }),
        switchMap((fresh) => (fresh ? next(withToken(request, fresh)) : throwError(() => error))),
      );
    }),
  );
};
