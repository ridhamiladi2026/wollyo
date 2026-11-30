import { Injectable, InjectionToken } from '@angular/core';
import type { SupabaseClient } from '@supabase/supabase-js';
import { environment } from '../../../environments/environment';

/** True when a Supabase URL and publishable key are configured for this build. */
export const isSupabaseConfigured = (): boolean =>
  Boolean(environment.supabase.url && environment.supabase.publishableKey);

/**
 * Lazily creates the single browser Supabase client with the publishable (anon) key only.
 * supabase-js is loaded with a dynamic import so it stays out of the initial bundle.
 *
 * Privileged work (role changes, moderation) goes through Postgres functions or Edge Functions
 * that check permissions server-side; the service-role key never ships to the browser.
 */
@Injectable({ providedIn: 'root' })
export class SupabaseService {
  readonly isConfigured = isSupabaseConfigured();
  private clientPromise: Promise<SupabaseClient> | null = null;

  /** Resolves to the client, or `null` when Supabase is not configured. */
  client(): Promise<SupabaseClient | null> {
    if (!this.isConfigured) return Promise.resolve(null);
    this.clientPromise ??= import('@supabase/supabase-js').then(({ createClient }) =>
      createClient(environment.supabase.url, environment.supabase.publishableKey, {
        auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
      }),
    );
    return this.clientPromise;
  }
}

/** True when the app should read catalogue data (opportunities, languages) from sample files. */
export const USE_SAMPLE_DATA = new InjectionToken<boolean>('USE_SAMPLE_DATA', {
  providedIn: 'root',
  factory: () => environment.useSampleData || !isSupabaseConfigured(),
});
