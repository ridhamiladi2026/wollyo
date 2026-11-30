import { computed, effect, inject, Injectable, signal } from '@angular/core';
import { Application, ApplicationStatus } from '../../shared/models';
import { AuthService } from '../auth/auth.service';
import { ApplicationRow } from '../supabase/db-rows';
import { SupabaseService, USE_SAMPLE_DATA } from '../supabase/supabase.client';

const LOCAL_KEY = 'wollyo.sample.saved';
const COLUMNS = 'id, opportunity_id, status, notes, cv_path, submitted_at, updated_at';

function mapApplication(row: ApplicationRow): Application {
  return {
    id: row.id,
    opportunityId: row.opportunity_id,
    status: row.status,
    notes: row.notes,
    cvPath: row.cv_path,
    submittedAt: row.submitted_at,
    updatedAt: row.updated_at,
  };
}

/**
 * Saved opportunities and application tracking.
 * - With Supabase: rows live in `public.applications`, visible only to their owner (RLS).
 * - In sample-data mode: saved ids stay in this browser's localStorage so the UI can be tried
 *   without an account.
 */
@Injectable({ providedIn: 'root' })
export class ApplicationsService {
  private readonly supabase = inject(SupabaseService);
  private readonly auth = inject(AuthService);
  readonly localOnly = inject(USE_SAMPLE_DATA);

  private readonly _applications = signal<Application[]>([]);
  private readonly _localSaved = signal<string[]>(this.readLocal());

  readonly applications = this._applications.asReadonly();
  readonly savedIds = computed(
    () =>
      new Set(
        this.localOnly ? this._localSaved() : this._applications().map((a) => a.opportunityId),
      ),
  );

  constructor() {
    if (!this.localOnly) {
      // Reload whenever the signed-in user changes.
      effect(() => {
        if (this.auth.user()) void this.loadMine().catch((e) => console.error(e));
        else this._applications.set([]);
      });
    }
  }

  /** Whether saving requires the user to sign in first. */
  needsSignIn(): boolean {
    return !this.localOnly && !this.auth.isAuthenticated();
  }

  async loadMine(): Promise<void> {
    const client = await this.supabase.client();
    if (!client || !this.auth.user()) return;
    const { data, error } = await client
      .from('applications')
      .select(COLUMNS)
      .order('updated_at', { ascending: false })
      .returns<ApplicationRow[]>();
    if (error) throw error;
    this._applications.set((data ?? []).map(mapApplication));
  }

  /** Toggles the saved state and returns the new state (true = saved). */
  async toggleSaved(opportunityId: string): Promise<boolean> {
    const saved = this.savedIds().has(opportunityId);
    if (this.localOnly) {
      const next = saved
        ? this._localSaved().filter((id) => id !== opportunityId)
        : [...this._localSaved(), opportunityId];
      this._localSaved.set(next);
      this.writeLocal(next);
      return !saved;
    }

    const user = this.auth.user();
    const client = await this.supabase.client();
    if (!client || !user) throw new Error('Sign in to save opportunities.');
    const { error } = saved
      ? await client
          .from('applications')
          .delete()
          .eq('opportunity_id', opportunityId)
          .eq('status', 'saved')
      : await client
          .from('applications')
          .upsert(
            { user_id: user.id, opportunity_id: opportunityId, status: 'saved' },
            { onConflict: 'user_id,opportunity_id', ignoreDuplicates: true },
          );
    if (error) throw error;
    await this.loadMine();
    return !saved;
  }

  async updateStatus(applicationId: string, status: ApplicationStatus, notes?: string) {
    const client = await this.supabase.client();
    if (!client) throw new Error('Application tracking needs Supabase.');
    const changes: Record<string, unknown> = { status };
    if (notes !== undefined) changes['notes'] = notes;
    if (status === 'submitted') changes['submitted_at'] = new Date().toISOString();
    const { error } = await client.from('applications').update(changes).eq('id', applicationId);
    if (error) throw error;
    await this.loadMine();
  }

  private readLocal(): string[] {
    try {
      const raw = globalThis.localStorage?.getItem(LOCAL_KEY);
      const parsed: unknown = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed.filter((v): v is string => typeof v === 'string') : [];
    } catch {
      return [];
    }
  }

  private writeLocal(ids: string[]): void {
    try {
      globalThis.localStorage?.setItem(LOCAL_KEY, JSON.stringify(ids));
    } catch {
      // Storage unavailable (e.g. private mode): keep the state in memory only.
    }
  }
}
