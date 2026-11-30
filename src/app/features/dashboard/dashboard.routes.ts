import { Routes } from '@angular/router';

/** Member area. The whole tree is behind `authGuard` (see app.routes.ts). */
export const DASHBOARD_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./layout/dashboard-layout').then((m) => m.DashboardLayout),
    children: [
      {
        path: '',
        pathMatch: 'full',
        title: 'My Space',
        data: { heading: 'My Space' },
        loadComponent: () => import('./my-space/my-space').then((m) => m.MySpace),
      },
      {
        path: 'saved',
        title: 'Saved & applications',
        data: { heading: 'Saved & applications' },
        loadComponent: () => import('./saved/saved-page').then((m) => m.SavedPage),
      },
      {
        path: 'profile',
        title: 'Profile',
        data: { heading: 'Profile' },
        loadComponent: () => import('./profile/profile-page').then((m) => m.ProfilePage),
      },
      {
        path: 'languages',
        title: 'My languages',
        data: { heading: 'My languages' },
        loadComponent: () => import('./my-languages/my-languages').then((m) => m.MyLanguages),
      },
      {
        path: 'learn',
        loadChildren: () => import('../learn/learn.routes').then((m) => m.LEARN_ROUTES),
      },
      {
        path: 'tools/cv-builder',
        title: 'CV builder',
        data: { heading: 'CV builder' },
        loadComponent: () => import('./tools/cv-builder/cv-builder').then((m) => m.CvBuilder),
      },
      {
        path: 'tools/job-match',
        title: 'Job match',
        data: { heading: 'Job match' },
        loadComponent: () => import('./tools/job-match/job-match').then((m) => m.JobMatch),
      },
      {
        path: 'tools/interview-prep',
        title: 'Interview prep',
        data: { heading: 'Interview prep' },
        loadComponent: () =>
          import('./tools/interview-prep/interview-prep').then((m) => m.InterviewPrep),
      },
      {
        path: 'tools/motivation-letter',
        title: 'Motivation letter',
        data: { heading: 'Motivation letter' },
        loadComponent: () =>
          import('./tools/motivation-letter/motivation-letter').then((m) => m.MotivationLetter),
      },
      {
        path: 'tools/:tool',
        title: 'Tools',
        data: { heading: 'Tools' },
        loadComponent: () => import('./tool-soon/tool-soon').then((m) => m.ToolSoon),
      },
    ],
  },
];
