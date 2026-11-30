import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink, Routes } from '@angular/router';

/**
 * Admin area placeholder. The `adminGuard` only hides this page; every admin write
 * (publishing opportunities, changing roles) is authorised in Postgres via `public.is_admin()`.
 */
@Component({
  selector: 'app-admin-home',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="container-page py-16">
      <p class="eyebrow">Administration</p>
      <h1 class="mt-3 text-3xl font-semibold tracking-tight">Admin console</h1>
      <p class="mt-3 max-w-2xl text-mist-400">
        Opportunity moderation, publishing and member management will live here. All actions are
        authorised server-side by Row Level Security.
      </p>
      <a routerLink="/admin/writing-reviews" class="btn-primary mt-6">Exam writing reviews</a>
    </section>
  `,
})
export class AdminHome {}

export const ADMIN_ROUTES: Routes = [
  { path: '', title: 'Admin', component: AdminHome },
  {
    path: 'writing-reviews',
    title: 'Writing reviews',
    loadComponent: () => import('./writing-reviews').then((m) => m.WritingReviews),
  },
];
