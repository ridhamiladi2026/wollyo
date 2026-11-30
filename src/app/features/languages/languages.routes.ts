import { Routes } from '@angular/router';

export const LANGUAGES_ROUTES: Routes = [
  {
    path: '',
    title: 'Learn languages',
    loadComponent: () =>
      import('./languages-landing/languages-landing').then((m) => m.LanguagesLanding),
  },
];
