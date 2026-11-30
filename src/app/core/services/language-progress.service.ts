import { inject, Injectable, signal } from '@angular/core';
import { Language, LanguageProgress } from '../../shared/models';
import { SAMPLE_LANGUAGES } from '../../shared/data/sample-languages';
import { AuthService } from '../auth/auth.service';
import { LanguageProgressRow, LanguageRow } from '../supabase/db-rows';
import { SupabaseService, USE_SAMPLE_DATA } from '../supabase/supabase.client';

/** Language catalogue and the signed-in learner's progress. */
@Injectable({ providedIn: 'root' })
export class LanguageProgressService {
  private readonly supabase = inject(SupabaseService);
  private readonly auth = inject(AuthService);
  readonly usingSampleData = inject(USE_SAMPLE_DATA);

  private readonly _progress = signal<LanguageProgress[]>([]);
  readonly progress = this._progress.asReadonly();

  async listLanguages(): Promise<Language[]> {
    const client = this.usingSampleData ? null : await this.supabase.client();
    if (!client) return structuredClone(SAMPLE_LANGUAGES);
    const { data, error } = await client
      .from('languages')
      .select('code, name, native_name, pitch, levels_available')
      .eq('is_active', true)
      .order('sort_order')
      .returns<LanguageRow[]>();
    if (error) throw error;
    return (data ?? []).map((r) => ({
      code: r.code,
      name: r.name,
      nativeName: r.native_name,
      pitch: r.pitch,
      levelsAvailable: r.levels_available,
    }));
  }

  async loadMyProgress(): Promise<LanguageProgress[]> {
    const client = await this.supabase.client();
    if (!client || !this.auth.user()) return [];
    const { data, error } = await client
      .from('language_progress')
      .select('language_code, current_level, xp, streak_days, lessons_completed, last_activity_at')
      .returns<LanguageProgressRow[]>();
    if (error) throw error;
    const progress = (data ?? []).map((r) => ({
      languageCode: r.language_code,
      currentLevel: r.current_level,
      xp: r.xp,
      streakDays: r.streak_days,
      lessonsCompleted: r.lessons_completed,
      lastActivityAt: r.last_activity_at,
    }));
    this._progress.set(progress);
    return progress;
  }

  /**
   * Records a quiz attempt through the `record_quiz_attempt` Postgres function, which validates
   * the input and updates XP and streaks server-side. Members cannot write `language_progress`
   * directly.
   */
  async recordQuizAttempt(languageCode: string, quizId: string, score: number, maxScore: number) {
    const client = await this.supabase.client();
    if (!client || !this.auth.user()) throw new Error('Sign in to save your progress.');
    const { error } = await client.rpc('record_quiz_attempt', {
      p_language_code: languageCode,
      p_quiz_id: quizId,
      p_score: score,
      p_max_score: maxScore,
    });
    if (error) throw error;
    await this.loadMyProgress();
  }
}
