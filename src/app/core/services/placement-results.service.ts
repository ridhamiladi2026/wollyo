import { inject, Injectable, signal } from '@angular/core';
import { CefrLevel } from '../../shared/models';
import { AuthService } from '../auth/auth.service';
import { LanguageProgressService } from './language-progress.service';

export type PlacementMode = 'full' | 'quick';

/** What a finished test reports, whichever format was taken. */
export interface PlacementOutcome {
  mode: PlacementMode;
  level: CefrLevel | null;
  approaching: CefrLevel | null;
  correct: number;
  total: number;
  /** 0–100 (full exam only). */
  score?: number;
}

export interface SavedPlacement extends PlacementOutcome {
  takenAt: string;
}

const STORAGE_KEY = 'wollyo.placement.results';
/** Versioned so future test revisions can be told apart in quiz_attempts. */
export const PLACEMENT_QUIZ_ID = 'placement-v2';

/** Latest placement result per language: kept on this device, and recorded for signed-in members. */
@Injectable({ providedIn: 'root' })
export class PlacementResultsService {
  private readonly auth = inject(AuthService);
  private readonly progress = inject(LanguageProgressService);

  private readonly _results = signal<Record<string, SavedPlacement>>(read());
  readonly results = this._results.asReadonly();

  async save(languageCode: string, result: PlacementOutcome): Promise<void> {
    const entry: SavedPlacement = { ...result, takenAt: new Date().toISOString() };
    this._results.update((all) => ({ ...all, [languageCode]: entry }));
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this._results()));
    } catch {
      // Storage unavailable: the result is still shown for this visit.
    }

    if (this.auth.isAuthenticated() && result.total > 0) {
      // Server-side function validates the score and updates XP; failures don't block the UI.
      await this.progress
        .recordQuizAttempt(
          languageCode,
          `${PLACEMENT_QUIZ_ID}-${result.mode}`,
          result.correct,
          result.total,
        )
        .catch((err) => console.warn('[PlacementResults] not recorded on the server', err));
    }
  }
}

function read(): Record<string, SavedPlacement> {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}');
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, SavedPlacement>) : {};
  } catch {
    return {};
  }
}
