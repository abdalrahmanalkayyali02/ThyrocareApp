import { Routes } from '@angular/router';
import type { SettingsPage } from './pages/settings.page';
import type { PageEditorPage } from './pages/page-editor.page';

const editor = () => import('./pages/page-editor.page').then((m) => m.PageEditorPage);
const canDeactivate = [(page: PageEditorPage) => page.canLeave()];

export const ADMIN_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./admin.layout').then((m) => m.AdminLayout),
    children: [
      { path: '', pathMatch: 'full', loadComponent: () => import('./pages/page-list.page').then((m) => m.PageListPage) },
      { path: 'pages/new', loadComponent: editor, canDeactivate },
      { path: 'pages/:id', loadComponent: editor, canDeactivate },
      {
        path: 'settings',
        loadComponent: () => import('./pages/settings.page').then((m) => m.SettingsPage),
        canDeactivate: [(page: SettingsPage) => page.canLeave()],
      },
      { path: 'qr', loadComponent: () => import('./pages/qr.page').then((m) => m.QrPage) },
      { path: 'account', loadComponent: () => import('./pages/account.page').then((m) => m.AccountPage) },
    ],
  },
];
