/**
 * Spaced repetition (SM-2 variant). Each review is graded:
 *   0 = forgot, 1 = hard, 2 = good, 3 = easy.
 * A forgotten card comes back the same day; correct answers grow the interval by the ease factor.
 */

export type ReviewGrade = 0 | 1 | 2 | 3;

export interface SrsState {
  /** Ease factor, 1.3–3.0. */
  ease: number;
  /** Days until the next review. */
  intervalDays: number;
  /** Consecutive successful reviews. */
  repetitions: number;
  lapses: number;
  /** ISO timestamp of the next review. */
  dueAt: string;
}

export const NEW_CARD = (now: Date = new Date()): SrsState => ({
  ease: 2.5,
  intervalDays: 0,
  repetitions: 0,
  lapses: 0,
  dueAt: now.toISOString(),
});

const DAY = 86_400_000;

export function review(state: SrsState, grade: ReviewGrade, now: Date = new Date()): SrsState {
  if (grade === 0) {
    return {
      ease: Math.max(1.3, state.ease - 0.2),
      intervalDays: 0,
      repetitions: 0,
      lapses: state.lapses + 1,
      // Again in 10 minutes, still in this session.
      dueAt: new Date(now.getTime() + 10 * 60_000).toISOString(),
    };
  }
  const ease = Math.min(3, Math.max(1.3, state.ease + [0, -0.15, 0, 0.15][grade]));
  const repetitions = state.repetitions + 1;
  let intervalDays: number;
  if (repetitions === 1) intervalDays = grade === 3 ? 3 : 1;
  else if (repetitions === 2) intervalDays = grade === 1 ? 3 : 6;
  else intervalDays = Math.round(state.intervalDays * ease * (grade === 1 ? 0.8 : grade === 3 ? 1.3 : 1));
  intervalDays = Math.max(1, Math.min(365, intervalDays));
  return {
    ease,
    intervalDays,
    repetitions,
    lapses: state.lapses,
    dueAt: new Date(now.getTime() + intervalDays * DAY).toISOString(),
  };
}

export const isDue = (s: SrsState, now: Date = new Date()) => Date.parse(s.dueAt) <= now.getTime();
