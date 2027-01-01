import { Routes } from '@angular/router';

export const CONTENT_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./content.layout').then((m) => m.ContentLayout),
    children: [
      { path: '', pathMatch: 'full', loadComponent: () => import('./pages/home.page').then((m) => m.HomePage) },
      { path: 'search', loadComponent: () => import('./pages/search.page').then((m) => m.SearchPage) },
      { path: 'topics/:slug', loadComponent: () => import('./pages/topic.page').then((m) => m.TopicPage) },
    ],
  },
];
