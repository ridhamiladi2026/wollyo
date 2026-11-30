import { inject } from '@angular/core';
import { CanMatchFn, Router } from '@angular/router';
import { AuthService } from '../auth/auth.service';
import { ProfileService } from '../services/profile.service';

/**
 * Hides the admin area from non-admins. This is UX only: every admin write is re-checked in
 * Postgres (`public.is_admin()` in RLS policies and privileged functions).
 */
export const adminGuard: CanMatchFn = async () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  await auth.waitUntilReady();
  if (!auth.isAuthenticated()) {
    return router.createUrlTree(['/auth/sign-in'], { queryParams: { returnUrl: '/admin' } });
  }
  const profile = await inject(ProfileService).loadMyProfile();
  return profile?.role === 'admin' ? true : router.createUrlTree(['/dashboard']);
};
