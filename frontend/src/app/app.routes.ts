import { Routes } from '@angular/router';
import { accessGuard } from './core/access/access.guard';
import { authGuard } from './core/auth/auth.guard';

export const routes: Routes = [
  {
    path: 'admin',
    canActivate: [authGuard, accessGuard('user-admin')],
    loadChildren: () => import('./features/admin/admin.routes').then((m) => m.ADMIN_ROUTES),
  },
  {
    path: 'auth',
    loadChildren: () => import('./features/auth/auth.routes').then((m) => m.AUTH_ROUTES),
  },
  {
    path: '',
    loadChildren: () => import('./features/content/content.routes').then((m) => m.CONTENT_ROUTES),
  },
  { path: '**', redirectTo: '' },
];
