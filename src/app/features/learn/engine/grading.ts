import type { Exercise, ExerciseResponse, GradedExercise } from '../../../shared/models';

export interface GradeResult {
  correct: boolean;
  /** 0–1, partial credit for multi, gap and match items. */
  score: number;
  /** Extra hint, e.g. "Check the accents". */
  hint?: string;
}

/**
 * Normalises typed answers: case, surrounding spaces, repeated spaces, curly apostrophes and
 * final punctuation don't matter. Accents and umlauts DO matter (they change meaning).
 */
export function normalize(text: string): string {
  return text
    .normalize('NFC')
    .replace(/[’‘`´]/g, "'")
    .replace(/[“”«»„]/g, '"')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/^[¿¡]+/, '')
    .replace(/[.!?;:,]+$/, '')
    .replace(/\s+([,;:])/g, '$1')
    .toLowerCase();
}

/** Same comparison without diacritics, used only to tell the learner to check accents. */
export function stripAccents(text: string): string {
  return normalize(text)
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .replace(/ß/g, 'ss');
}

/** Matches typed text against an accepted-answer set, with an accent hint. */
export function matchText(answer: string, accepted: readonly string[]): GradeResult {
  const given = normalize(answer);
  if (!given) return { correct: false, score: 0 };
  if (accepted.some((a) => normalize(a) === given)) return { correct: true, score: 1 };
  const loose = stripAccents(answer);
  if (accepted.some((a) => stripAccents(a) === loose)) {
    return { correct: false, score: 0, hint: 'Almost: check the accents, umlauts or ß.' };
  }
  return { correct: false, score: 0 };
}

const sameSet = (a: readonly number[], b: readonly number[]) =>
  a.length === b.length && [...a].sort().join() === [...b].sort().join();

/** Grades a response. Open tasks (writing, speaking) are never graded here. */
export function grade(exercise: GradedExercise, response: ExerciseResponse): GradeResult {
  switch (exercise.kind) {
    case 'choice':
    case 'picture':
    case 'dialogue': {
      const ok = response === exercise.answer;
      return { correct: ok, score: ok ? 1 : 0 };
    }
    case 'spot-error': {
      const ok = response === exercise.wrong;
      return { correct: ok, score: ok ? 1 : 0 };
    }
    case 'multi': {
      const picked = Array.isArray(response) ? (response as number[]) : [];
      const hits = picked.filter((i) => exercise.answers.includes(i)).length;
      const wrong = picked.length - hits;
      const score = Math.max(0, (hits - wrong) / exercise.answers.length);
      return { correct: sameSet(picked, exercise.answers), score };
    }
    case 'gap': {
      const typed = Array.isArray(response) ? (response as string[]) : [String(response)];
      const parts = exercise.answers.map((accepted, i) => matchText(typed[i] ?? '', accepted));
      const score = parts.filter((p) => p.correct).length / parts.length;
      return {
        correct: score === 1,
        score,
        hint: parts.find((p) => p.hint)?.hint,
      };
    }
    case 'order': {
      const tiles = Array.isArray(response) ? (response as number[]) : [];
      const sentence = tiles.map((i) => exercise.words[i]).join(' ');
      const accepted = [exercise.words.join(' '), ...(exercise.alternatives ?? [])];
      const ok = accepted.some((a) => normalize(a) === normalize(sentence));
      return { correct: ok, score: ok ? 1 : 0 };
    }
    case 'match': {
      // response[i] = index of the right-hand item chosen for pair i (in the original order).
      const picks = Array.isArray(response) ? (response as number[]) : [];
      const hits = exercise.pairs.filter((_, i) => picks[i] === i).length;
      const score = hits / exercise.pairs.length;
      return { correct: score === 1, score };
    }
    case 'correct':
    case 'translate':
    case 'short':
      return matchText(String(response ?? ''), exercise.accepted);
  }
}

/** The answer to show after an attempt. */
export function answerText(exercise: Exercise): string {
  switch (exercise.kind) {
    case 'choice':
    case 'dialogue':
      return exercise.options[exercise.answer];
    case 'picture':
      return exercise.options[exercise.answer].alt;
    case 'multi':
      return exercise.answers.map((i) => exercise.options[i]).join(' · ');
    case 'spot-error':
      return `${exercise.tokens[exercise.wrong]} → ${exercise.fix}`;
    case 'gap':
      return exercise.answers.map((a) => a[0]).join(' · ');
    case 'order':
      return exercise.words.join(' ');
    case 'match':
      return exercise.pairs.map(([a, b]) => `${a} = ${b}`).join(' · ');
    case 'correct':
    case 'translate':
    case 'short':
      return exercise.accepted[0];
    case 'writing':
    case 'speaking':
      return exercise.model;
  }
}

/** Number of words in a text (letters in any script). */
export function wordCount(text: string): number {
  return (text.match(/[\p{L}\p{N}'’-]+/gu) ?? []).length;
}

/** Fisher–Yates shuffle with an injectable random source. */
export function shuffle<T>(items: readonly T[], rng: () => number = Math.random): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}
