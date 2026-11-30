import { Injectable } from '@angular/core';

export type TestMode = 'full' | 'quick';

const STORAGE_KEY = 'wollyo.test.seen';
/** How many past attempts to avoid. Two means: attempt 2 is all new, attempt 3+ mixes freely. */
const REMEMBERED_ATTEMPTS = 2;

/**
 * Remembers which questions recent attempts used (per language and test mode, on this device),
 * so the next attempt draws different ones. The pool is twice the size of a paper, so the
 * second attempt shares nothing with the first, and later attempts become new random mixes
 * instead of repeating an earlier paper.
 */
@Injectable({ providedIn: 'root' })
export class TestHistoryService {
  /** Questions from the remembered recent attempts. */
  lastSeen(language: string, mode: TestMode): ReadonlySet<string> {
    return new Set(this.attempts(language, mode).flat());
  }

  remember(language: string, mode: TestMode, ids: readonly string[]): void {
    const all = this.read();
    const key = `${language}:${mode}`;
    all[key] = [[...ids], ...this.attempts(language, mode)].slice(0, REMEMBERED_ATTEMPTS);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(all));
    } catch {
      // Storage unavailable: attempts are still randomised, just without memory.
    }
  }

  private attempts(language: string, mode: TestMode): string[][] {
    const value = this.read()[`${language}:${mode}`];
    // Older format stored a single attempt as a flat list.
    if (Array.isArray(value) && value.every((v) => typeof v === 'string'))
      return [value as unknown as string[]];
    return Array.isArray(value) ? value.filter(Array.isArray) : [];
  }

  private read(): Record<string, string[][]> {
    try {
      const parsed: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}');
      return parsed && typeof parsed === 'object' ? (parsed as Record<string, string[][]>) : {};
    } catch {
      return {};
    }
  }
}
