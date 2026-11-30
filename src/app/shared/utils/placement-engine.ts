import {
  CEFR_LEVELS,
  CefrLevel,
  PlacementQuestion,
  PlacementSkill,
} from '../models/language.model';

/**
 * Adaptive CEFR placement test ("quick check").
 *
 * The test climbs one level at a time (A1 → C2). Each level is tested in up to two stages:
 *   - stage 1: 4 questions (grammar, vocabulary, a mixed item and a reading item);
 *   - a clear result decides at once: 4/4 passes, 0–1 correct fails;
 *   - anything in between is uncertain, so up to 4 more questions at the same level are asked
 *     before deciding on all of them.
 *
 * Scores are corrected for guessing: a wrong answer costs 1/(options − 1) of a point and
 * "I don't know" costs nothing, so lucky guesses don't inflate the result and honest
 * "I don't know"s don't deflate it. With the corrected score s (0–100%) after stage 2:
 *   - pass ≥ 65%, borderline ("weak") ≥ 40%, otherwise fail.
 * A pass climbs to the next level; one borderline level gets one more chance at the next
 * level, two in a row stop; a fail stops. The estimate is the highest level passed, a
 * borderline level right above it is reported as "approaching", and the result carries a
 * confidence rating. Pure functions only, so the logic is fully unit-tested.
 */

/** Original option index chosen, or null for "I don't know". */
export type PlacementAnswer = number | null;
export type SectionOutcome = 'pass' | 'weak' | 'fail';

/** Questions asked first at every level. */
export const STAGE_ONE = 4;
/** Most questions asked at one level (stage 1 + extension). */
export const MAX_PER_LEVEL = 8;
const PASS_PCT = 65;
const WEAK_PCT = 40;

export interface PlacementItem {
  question: PlacementQuestion;
  /** Display order: `order[displayIndex]` is the original option index. */
  order: number[];
}

export interface PlacementSection {
  level: CefrLevel;
  /** Stage-1 questions first, then the extension questions. */
  items: PlacementItem[];
  /** How many items are asked at this level (grows to the extension when uncertain). */
  asked: number;
}

export interface SectionResult {
  level: CefrLevel;
  correct: number;
  wrong: number;
  unsure: number;
  total: number;
  /** Guessing-corrected score, 0–100. */
  score: number;
  outcome: SectionOutcome;
  /** True when the level needed the extension questions. */
  extended: boolean;
}

export interface PlacementState {
  sections: PlacementSection[];
  sectionIndex: number;
  itemIndex: number;
  answers: Record<string, PlacementAnswer>;
  results: SectionResult[];
  finished: boolean;
}

export type Confidence = 'high' | 'medium' | 'low';

export interface PlacementResult {
  /** Estimated level, or null when below A1. */
  level: CefrLevel | null;
  /** The next level, when the learner was close to it (borderline section). */
  approaching: CefrLevel | null;
  confidence: Confidence;
  sections: SectionResult[];
  skills: Record<PlacementSkill, { correct: number; total: number }>;
  correct: number;
  total: number;
  review: { question: PlacementQuestion; answer: PlacementAnswer; isCorrect: boolean }[];
}

function shuffle<T>(items: readonly T[], rng: () => number): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/** Guessing-corrected score (0–100) of a set of answered questions. */
export function correctedScore(
  items: readonly { question: PlacementQuestion }[],
  answers: Record<string, PlacementAnswer>,
): number {
  if (!items.length) return 0;
  let points = 0;
  for (const { question } of items) {
    const a = answers[question.id];
    if (a === question.answerIndex) points += 1;
    else if (a !== null && a !== undefined) points -= 1 / Math.max(1, question.options.length - 1);
  }
  return Math.max(0, Math.round((points / items.length) * 100));
}

/** Decision after the full set of questions asked at a level. */
export function sectionOutcome(score: number): SectionOutcome {
  if (score >= PASS_PCT) return 'pass';
  if (score >= WEAK_PCT) return 'weak';
  return 'fail';
}

/** Stage-1 decision: a clear result, or null when more questions are needed. */
function stageOneOutcome(correct: number, total: number): SectionOutcome | null {
  if (correct === total) return 'pass';
  if (correct <= 1) return 'fail';
  return null;
}

/**
 * Builds a new attempt. Questions arrive grouped by level in blueprint order (the first four
 * of each level cover every skill); stage 1 and the extension are shuffled separately, and
 * option order is shuffled too.
 */
export function createPlacement(
  bank: readonly PlacementQuestion[],
  rng: () => number = Math.random,
): PlacementState {
  const sections = CEFR_LEVELS.map((level) => {
    const atLevel = bank.filter((question) => question.level === level).slice(0, MAX_PER_LEVEL);
    const ordered = [
      ...shuffle(atLevel.slice(0, STAGE_ONE), rng),
      ...shuffle(atLevel.slice(STAGE_ONE), rng),
    ];
    return {
      level,
      asked: Math.min(STAGE_ONE, ordered.length),
      items: ordered.map((question) => ({
        question,
        order: shuffle(
          question.options.map((_, i) => i),
          rng,
        ),
      })),
    };
  }).filter((section) => section.items.length > 0);

  return {
    sections,
    sectionIndex: 0,
    itemIndex: 0,
    answers: {},
    results: [],
    finished: sections.length === 0,
  };
}

export function currentItem(state: PlacementState): PlacementItem | null {
  if (state.finished) return null;
  return state.sections[state.sectionIndex]?.items[state.itemIndex] ?? null;
}

function shouldContinue(results: SectionResult[]): boolean {
  const last = results.at(-1);
  if (!last || last.outcome === 'fail') return false;
  if (last.outcome === 'weak' && results.at(-2)?.outcome === 'weak') return false;
  return true;
}

function scoreSection(
  section: PlacementSection,
  answers: Record<string, PlacementAnswer>,
  outcome?: SectionOutcome,
): SectionResult {
  const asked = section.items.slice(0, section.asked);
  const correct = asked.filter((i) => answers[i.question.id] === i.question.answerIndex).length;
  const unsure = asked.filter((i) => answers[i.question.id] === null).length;
  const score = correctedScore(asked, answers);
  return {
    level: section.level,
    correct,
    unsure,
    wrong: asked.length - correct - unsure,
    total: asked.length,
    score,
    outcome: outcome ?? sectionOutcome(score),
    extended: section.asked > STAGE_ONE,
  };
}

/** Records the answer to the current question and advances (immutably). */
export function answerCurrent(state: PlacementState, answer: PlacementAnswer): PlacementState {
  const item = currentItem(state);
  if (!item) return state;

  const answers = { ...state.answers, [item.question.id]: answer };
  let section = state.sections[state.sectionIndex];

  if (state.itemIndex + 1 < section.asked) {
    return { ...state, answers, itemIndex: state.itemIndex + 1 };
  }

  // End of stage 1: decide now if the result is clear, otherwise extend this level.
  let decided: SectionOutcome | undefined;
  if (section.asked <= STAGE_ONE) {
    const asked = section.items.slice(0, section.asked);
    const correct = asked.filter((i) => answers[i.question.id] === i.question.answerIndex).length;
    const clear = stageOneOutcome(correct, asked.length);
    if (clear) {
      decided = clear;
    } else if (section.items.length > section.asked) {
      section = { ...section, asked: section.items.length };
      const sections = state.sections.map((s, i) => (i === state.sectionIndex ? section : s));
      return { ...state, sections, answers, itemIndex: state.itemIndex + 1 };
    }
  }

  // Level complete: score it and decide whether to climb.
  const results = [...state.results, scoreSection(section, answers, decided)];
  const hasNext = state.sectionIndex + 1 < state.sections.length;
  if (hasNext && shouldContinue(results)) {
    return { ...state, answers, results, sectionIndex: state.sectionIndex + 1, itemIndex: 0 };
  }
  return { ...state, answers, results, finished: true };
}

/** Answered so far, and the most questions this attempt could still ask. */
export function progress(state: PlacementState): { answered: number; max: number } {
  const answered = Object.keys(state.answers).length;
  if (state.finished) return { answered, max: answered };
  const remaining = state.sections
    .slice(state.sectionIndex)
    .reduce((sum, s, i) => sum + (i === 0 ? s.asked - state.itemIndex : s.asked), 0);
  return { answered, max: answered + remaining };
}

/** Questions actually asked in this attempt (to rotate them out of the next one). */
export function askedIds(state: PlacementState): string[] {
  return Object.keys(state.answers);
}

/**
 * How sure the estimate is: high when the last level passed was passed clearly and the next
 * level was clearly failed (or the top was reached), low when the decision rests on
 * borderline levels.
 */
function confidenceOf(results: SectionResult[], level: CefrLevel | null): Confidence {
  const passed = level ? results.find((r) => r.level === level) : null;
  const aboveLevel = level ? CEFR_LEVELS[CEFR_LEVELS.indexOf(level) + 1] : 'A1';
  const above = results.find((r) => r.level === aboveLevel);
  if (results.filter((r) => r.outcome === 'weak').length >= 2) return 'low';
  const clearPass = !passed || passed.score >= 85;
  const clearStop = above ? above.outcome === 'fail' && above.score <= 25 : level === 'C2';
  if (clearPass && clearStop) return 'high';
  return above?.outcome === 'weak' && passed && passed.score < 75 ? 'low' : 'medium';
}

export function placementResult(state: PlacementState): PlacementResult {
  const passed = state.results.filter((r) => r.outcome === 'pass');
  const level = passed.at(-1)?.level ?? null;
  const nextIndex = level ? CEFR_LEVELS.indexOf(level) + 1 : 0;
  const next = state.results.find((r) => r.level === CEFR_LEVELS[nextIndex]);
  const approaching = next?.outcome === 'weak' ? next.level : null;

  const skills: PlacementResult['skills'] = {
    grammar: { correct: 0, total: 0 },
    vocabulary: { correct: 0, total: 0 },
    reading: { correct: 0, total: 0 },
  };
  const review: PlacementResult['review'] = [];
  for (const section of state.sections) {
    for (const { question } of section.items) {
      if (!(question.id in state.answers)) continue;
      const answer = state.answers[question.id];
      const isCorrect = answer === question.answerIndex;
      skills[question.skill].total++;
      if (isCorrect) skills[question.skill].correct++;
      review.push({ question, answer, isCorrect });
    }
  }

  return {
    level,
    approaching,
    confidence: confidenceOf(state.results, level),
    sections: state.results,
    skills,
    correct: review.filter((r) => r.isCorrect).length,
    total: review.length,
    review,
  };
}

export const CEFR_DESCRIPTORS: Record<CefrLevel, { title: string; summary: string }> = {
  A1: {
    title: 'Beginner',
    summary: 'You understand and use familiar everyday expressions and very basic phrases.',
  },
  A2: {
    title: 'Elementary',
    summary:
      'You handle simple, routine exchanges on familiar topics like work, shopping and travel.',
  },
  B1: {
    title: 'Intermediate',
    summary:
      'You deal with most everyday situations and can describe experiences, plans and opinions.',
  },
  B2: {
    title: 'Upper intermediate',
    summary:
      'You communicate fluently with native speakers on a wide range of topics. This is the usual bar for scholarships.',
  },
  C1: {
    title: 'Advanced',
    summary:
      'You use the language flexibly and effectively for social, academic and professional purposes.',
  },
  C2: {
    title: 'Proficient',
    summary:
      'You understand virtually everything and express yourself precisely, with fine shades of meaning.',
  },
};
