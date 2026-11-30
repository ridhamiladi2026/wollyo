import { Routes } from '@angular/router';

export const CAREER_RESOURCES_ROUTES: Routes = [
  {
    path: '',
    title: 'Career resources',
    loadComponent: () =>
      import('./career-resources-home/career-resources-home').then((m) => m.CareerResourcesHome),
  },
];
