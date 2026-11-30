import { computed, DestroyRef, inject, Injectable, signal } from '@angular/core';
import type { AuthError, Session, User } from '@supabase/supabase-js';
import { environment } from '../../../environments/environment';
import { SupabaseService } from '../supabase/supabase.client';

export interface AuthResult {
  ok: boolean;
  /** User-facing message when `ok` is false, or a follow-up hint (e.g. confirm email). */
  message?: string;
}

const NOT_CONFIGURED =
  'Accounts are not available yet: connect a Supabase project in src/environments to enable sign-in.';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly supabase = inject(SupabaseService);

  private readonly _session = signal<Session | null>(null);
  private readonly _ready = signal(false);

  readonly session = this._session.asReadonly();
  readonly user = computed<User | null>(() => this._session()?.user ?? null);
  readonly isAuthenticated = computed(() => this.user() !== null);
  /** False until the stored session (if any) has been restored. */
  readonly ready = this._ready.asReadonly();
  readonly isConfigured = this.supabase.isConfigured;

  private readonly whenReady: Promise<void>;

  constructor() {
    const destroyRef = inject(DestroyRef);
    this.whenReady = this.supabase
      .client()
      .then(async (client) => {
        if (!client) return;
        const { data } = client.auth.onAuthStateChange((_event, session) =>
          this._session.set(session),
        );
        destroyRef.onDestroy(() => data.subscription.unsubscribe());
        const { data: initial } = await client.auth.getSession();
        this._session.set(initial.session);
      })
      .catch((err: unknown) => console.error('[AuthService] could not restore session', err))
      .finally(() => this._ready.set(true));
  }

  /** Resolves once the initial session check has completed (used by route guards). */
  waitUntilReady(): Promise<void> {
    return this.whenReady;
  }

  async signIn(email: string, password: string): Promise<AuthResult> {
    const client = await this.supabase.client();
    if (!client) return { ok: false, message: NOT_CONFIGURED };
    const { error } = await client.auth.signInWithPassword({ email, password });
    return error ? { ok: false, message: this.describe(error) } : { ok: true };
  }

  async signUp(fullName: string, email: string, password: string): Promise<AuthResult> {
    const client = await this.supabase.client();
    if (!client) return { ok: false, message: NOT_CONFIGURED };
    const { data, error } = await client.auth.signUp({
      email,
      password,
      options: {
        data: { full_name: fullName },
        emailRedirectTo: `${environment.siteUrl}/dashboard`,
      },
    });
    if (error) return { ok: false, message: this.describe(error) };
    // With email confirmation enabled Supabase returns no session until the link is clicked.
    return data.session
      ? { ok: true }
      : { ok: true, message: 'Check your inbox to confirm your email address, then sign in.' };
  }

  async signOut(): Promise<void> {
    const client = await this.supabase.client();
    await client?.auth.signOut();
  }

  private describe(error: AuthError): string {
    if (error.code === 'invalid_credentials') return 'Incorrect email or password.';
    if (error.code === 'user_already_exists') return 'An account with this email already exists.';
    if (error.code === 'email_not_confirmed') return 'Please confirm your email before signing in.';
    if (error.status === 429) return 'Too many attempts. Please wait a moment and try again.';
    return error.message || 'Something went wrong. Please try again.';
  }
}
