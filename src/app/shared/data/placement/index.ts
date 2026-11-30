import type { ExamItem } from '../../models/exam.model';
import type { PlacementQuestion } from '../../models/language.model';

/**
 * Question banks are loaded on demand, one chunk per language, so the languages page stays light.
 * Each bank has exactly 4 questions per CEFR level (A1–C2).
 */
const BANKS: Record<string, () => Promise<PlacementQuestion[]>> = {
  en: () => import('./en').then((m) => m.EN_PLACEMENT),
  fr: () => import('./fr').then((m) => m.FR_PLACEMENT),
  de: () => import('./de').then((m) => m.DE_PLACEMENT),
  es: () => import('./es').then((m) => m.ES_PLACEMENT),
  it: () => import('./it').then((m) => m.IT_PLACEMENT),
  ar: () => import('./ar').then((m) => m.AR_PLACEMENT),
};

export const PLACEMENT_LANGUAGES = Object.keys(BANKS);

export function hasPlacementTest(code: string): boolean {
  return Object.hasOwn(BANKS, code);
}

export function loadPlacementBank(code: string): Promise<PlacementQuestion[]> {
  if (!hasPlacementTest(code)) return Promise.reject(new Error(`No placement test for “${code}”.`));
  return BANKS[code]();
}

/** Extra full-exam items (vocabulary, listening, writing), one chunk per language. */
const EXAM_EXTRAS: Record<string, () => Promise<ExamItem[]>> = {
  en: () => import('./en-exam').then((m) => m.EN_EXAM_EXTRA),
  fr: () => import('./fr-exam').then((m) => m.FR_EXAM_EXTRA),
  de: () => import('./de-exam').then((m) => m.DE_EXAM_EXTRA),
  es: () => import('./es-exam').then((m) => m.ES_EXAM_EXTRA),
  it: () => import('./it-exam').then((m) => m.IT_EXAM_EXTRA),
  ar: () => import('./ar-exam').then((m) => m.AR_EXAM_EXTRA),
};

/** Second item set per language, doubling the pool so attempts don't repeat. */
const EXAM_POOLS: Record<string, () => Promise<ExamItem[]>> = {
  en: () => import('./en-pool').then((m) => m.EN_EXAM_POOL),
  fr: () => import('./fr-pool').then((m) => m.FR_EXAM_POOL),
  de: () => import('./de-pool').then((m) => m.DE_EXAM_POOL),
  es: () => import('./es-pool').then((m) => m.ES_EXAM_POOL),
  it: () => import('./it-pool').then((m) => m.IT_EXAM_POOL),
  ar: () => import('./ar-pool').then((m) => m.AR_EXAM_POOL),
};

/**
 * Full item pool for a language: placement questions + exam extras + the second set.
 * 14 items per CEFR level (84 in total). Each attempt draws a balanced paper from it.
 */
export async function loadExamBank(code: string): Promise<ExamItem[]> {
  if (
    !hasPlacementTest(code) ||
    !Object.hasOwn(EXAM_EXTRAS, code) ||
    !Object.hasOwn(EXAM_POOLS, code)
  ) {
    throw new Error(`No exam for “${code}”.`);
  }
  const [core, extra, pool] = await Promise.all([
    BANKS[code](),
    EXAM_EXTRAS[code](),
    EXAM_POOLS[code](),
  ]);
  return [...core.map((q): ExamItem => ({ ...q, kind: 'choice' })), ...extra, ...pool];
}
