import { inject } from '@angular/core';
import { CanMatchFn, Router } from '@angular/router';
import { AuthService } from '../auth/auth.service';

/**
 * Navigation guard only — a convenience for UX. Data is protected by Row Level Security
 * in Postgres, so bypassing this guard never exposes another user's data.
 */
export const authGuard: CanMatchFn = async (_route, segments) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  await auth.waitUntilReady();
  if (auth.isAuthenticated()) return true;
  const returnUrl = '/' + segments.map((s) => s.path).join('/');
  return router.createUrlTree(['/auth/sign-in'], { queryParams: { returnUrl } });
};

/** Keeps signed-in users away from the sign-in / sign-up pages. */
export const guestGuard: CanMatchFn = async () => {
  const auth = inject(AuthService);
  await auth.waitUntilReady();
  return auth.isAuthenticated() ? inject(Router).createUrlTree(['/dashboard']) : true;
};
