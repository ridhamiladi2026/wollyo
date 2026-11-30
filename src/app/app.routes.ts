import { Routes } from '@angular/router';
import { adminGuard } from './core/guards/admin.guard';
import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    loadComponent: () => import('./features/home/home').then((m) => m.Home),
  },
  {
    path: 'opportunities',
    loadChildren: () =>
      import('./features/opportunities/opportunities.routes').then((m) => m.OPPORTUNITIES_ROUTES),
  },
  {
    path: 'languages',
    loadChildren: () =>
      import('./features/languages/languages.routes').then((m) => m.LANGUAGES_ROUTES),
  },
  {
    path: 'career-resources',
    loadChildren: () =>
      import('./features/career-resources/career-resources.routes').then(
        (m) => m.CAREER_RESOURCES_ROUTES,
      ),
  },
  {
    path: 'dashboard',
    canMatch: [authGuard],
    loadChildren: () =>
      import('./features/dashboard/dashboard.routes').then((m) => m.DASHBOARD_ROUTES),
  },
  {
    path: 'admin',
    canMatch: [adminGuard],
    loadChildren: () => import('./features/admin/admin.routes').then((m) => m.ADMIN_ROUTES),
  },
  {
    path: 'events',
    title: 'Events',
    loadComponent: () => import('./features/events/events-page').then((m) => m.EventsPage),
  },
  {
    path: 'auth',
    loadChildren: () => import('./features/auth/auth.routes').then((m) => m.AUTH_ROUTES),
  },
  {
    path: '**',
    title: 'Page not found',
    loadComponent: () => import('./features/not-found/not-found').then((m) => m.NotFound),
  },
];
