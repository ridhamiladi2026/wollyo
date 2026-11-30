import { ExamItem, ExamResponse, ExamSkill } from '../models/exam.model';
import { CEFR_LEVELS, CefrLevel } from '../models/language.model';

/**
 * Full CEFR level exam (fixed form, about 20 minutes).
 *
 * Each attempt draws a balanced 42-item paper from the language's pool (14 items per level):
 * per level 2 grammar, 2 vocabulary, 1 reading, 1 listening and 1 writing item, preferring items
 * the candidate did not see last time, so consecutive attempts differ. Items are ordered
 * easy → hard inside each part, like a printed placement exam.
 * A level counts as achieved with at least 55% of its items correct (4/7). The estimate is the
 * highest achieved level, allowing one weaker level below it (a single slip shouldn't cap
 * someone). The next level up is reported as "approaching" from 40%. Unanswered items count
 * as wrong. Listening is left out entirely when the browser can't speak the language.
 */

export const EXAM_MINUTES = 20;
export const LEVEL_PASS_RATIO = 0.55;
export const APPROACHING_RATIO = 0.4;

export type ExamPartId = 'use' | 'reading' | 'listening' | 'writing';

export interface ExamPart {
  id: ExamPartId;
  title: string;
  description: string;
  skills: ExamSkill[];
}

export const EXAM_PARTS: ExamPart[] = [
  {
    id: 'use',
    title: 'Grammar & vocabulary',
    description: 'Choose the word or phrase that best completes each sentence.',
    skills: ['grammar', 'vocabulary'],
  },
  {
    id: 'reading',
    title: 'Reading',
    description: 'Read each short text and answer the question.',
    skills: ['reading'],
  },
  {
    id: 'listening',
    title: 'Listening',
    description: 'Listen to each recording (you can play it twice) and answer the question.',
    skills: ['listening'],
  },
  {
    id: 'writing',
    title: 'Writing',
    description: 'Build correct sentences and type the missing words.',
    skills: ['writing'],
  },
];

export interface PaperItem {
  /** 1-based question number in the paper. */
  number: number;
  part: ExamPartId;
  item: ExamItem;
  /** Choice: display order of options. Order: display order of word tiles. Gap: unused. */
  order: number[];
}

export interface ExamPaper {
  items: PaperItem[];
  parts: { part: ExamPart; first: number; last: number }[];
  listening: boolean;
}

export interface LevelScore {
  level: CefrLevel;
  correct: number;
  total: number;
}

export interface ExamResult {
  level: CefrLevel | null;
  approaching: CefrLevel | null;
  /** 0–100, share of items answered correctly. */
  score: number;
  correct: number;
  total: number;
  answered: number;
  levels: LevelScore[];
  skills: Partial<Record<ExamSkill, { correct: number; total: number }>>;
  review: { paperItem: PaperItem; response: ExamResponse; isCorrect: boolean }[];
}

function shuffle<T>(items: readonly T[], rng: () => number): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/** How many items of each kind one level contributes to a paper. */
export interface BlueprintSlot {
  skills: ExamSkill[];
  count: number;
  /** Skills that may fill this slot when the pool runs short at a level. */
  fallback?: ExamSkill[];
}

/** Full exam: 7 items per level. */
export const EXAM_BLUEPRINT: BlueprintSlot[] = [
  { skills: ['grammar'], count: 2, fallback: ['vocabulary'] },
  { skills: ['vocabulary'], count: 2, fallback: ['grammar'] },
  { skills: ['reading'], count: 1 },
  { skills: ['listening'], count: 1 },
  { skills: ['writing'], count: 1 },
];

/**
 * Quick check: up to 8 multiple-choice items per level, no audio and no writing. The first four
 * (one grammar, one vocabulary, one mixed, one reading) are always asked; the other four are
 * only used when the first four leave the level uncertain (see placement-engine.ts).
 */
export const QUICK_BLUEPRINT: BlueprintSlot[] = [
  { skills: ['grammar'], count: 1, fallback: ['vocabulary'] },
  { skills: ['vocabulary'], count: 1, fallback: ['grammar'] },
  { skills: ['grammar', 'vocabulary'], count: 1 },
  { skills: ['reading'], count: 1, fallback: ['grammar', 'vocabulary'] },
  { skills: ['grammar'], count: 1, fallback: ['vocabulary'] },
  { skills: ['vocabulary'], count: 1, fallback: ['grammar'] },
  { skills: ['reading'], count: 1, fallback: ['grammar', 'vocabulary'] },
  { skills: ['grammar', 'vocabulary'], count: 1 },
];

/**
 * Draws items level by level following a blueprint. Items in `avoid` (seen last attempt) are
 * only used when the pool has nothing fresh left, so back-to-back attempts don't repeat.
 */
export function drawItems(
  pool: readonly ExamItem[],
  blueprint: readonly BlueprintSlot[],
  options: { rng?: () => number; avoid?: ReadonlySet<string> } = {},
): ExamItem[] {
  const rng = options.rng ?? Math.random;
  const avoid = options.avoid ?? new Set<string>();
  const picked: ExamItem[] = [];
  const taken = new Set<string>();

  /** Takes up to `count` untaken items with one of `skills` (fresh only, or any if allowed). */
  const take = (
    atLevel: ExamItem[],
    skills: ExamSkill[],
    count: number,
    allowSeen: boolean,
  ): number => {
    if (count <= 0) return 0;
    const candidates = shuffle(
      atLevel.filter(
        (i) => skills.includes(i.skill) && !taken.has(i.id) && (allowSeen || !avoid.has(i.id)),
      ),
      rng,
    );
    const chosen = candidates.slice(0, count);
    for (const item of chosen) {
      picked.push(item);
      taken.add(item.id);
    }
    return chosen.length;
  };

  for (const level of CEFR_LEVELS) {
    const atLevel = pool.filter((i) => i.level === level);
    const missing = new Map(blueprint.map((slot) => [slot, slot.count]));
    const fill = (allowSeen: boolean, useFallback: boolean) => {
      for (const slot of blueprint) {
        const skills = useFallback ? slot.fallback : slot.skills;
        if (!skills) continue;
        missing.set(
          slot,
          missing.get(slot)! - take(atLevel, skills, missing.get(slot)!, allowSeen),
        );
      }
    };
    // Fresh questions first (own skill, then the fallback skill); only then reuse seen ones.
    fill(false, false);
    fill(false, true);
    fill(true, false);
    fill(true, true);
  }
  return picked;
}

/**
 * Builds one paper: draws a balanced set from the pool, then lays it out in parts, sorted by
 * level and shuffled within each level. Answer options and word tiles are shuffled too.
 */
export function buildExam(
  pool: readonly ExamItem[],
  options: { listening: boolean; rng?: () => number; avoid?: ReadonlySet<string> } = {
    listening: true,
  },
): ExamPaper {
  const rng = options.rng ?? Math.random;
  const blueprint = EXAM_BLUEPRINT.filter(
    (s) => options.listening || !s.skills.includes('listening'),
  );
  const bank = drawItems(pool, blueprint, { rng, avoid: options.avoid });
  const items: PaperItem[] = [];
  const parts: ExamPaper['parts'] = [];

  for (const part of EXAM_PARTS) {
    if (part.id === 'listening' && !options.listening) continue;
    const first = items.length + 1;
    for (const level of CEFR_LEVELS) {
      const atLevel = bank.filter((i) => i.level === level && part.skills.includes(i.skill));
      for (const item of shuffle(atLevel, rng)) {
        const count =
          item.kind === 'choice'
            ? item.options.length
            : item.kind === 'order'
              ? item.words.length
              : 0;
        items.push({
          number: items.length + 1,
          part: part.id,
          item,
          order: shuffle(
            Array.from({ length: count }, (_, i) => i),
            rng,
          ),
        });
      }
    }
    if (items.length >= first) parts.push({ part, first, last: items.length });
  }
  return { items, parts, listening: options.listening };
}

/** Comparison form for typed and built answers: case, spacing, quotes and Arabic vowel marks. */
export function normalizeAnswer(text: string): string {
  return text
    .normalize('NFC')
    .toLowerCase()
    .replace(/[’‘`´]/g, "'")
    .replace(/[ً-ْٰـ]/g, '') // Arabic short vowels, shadda, sukun, tatweel
    .replace(/\s+/g, ' ')
    .replace(/[\s.!?。]+$/u, '')
    .trim();
}

export function isAnswered(response: ExamResponse | undefined): boolean {
  if (response === null || response === undefined) return false;
  if (typeof response === 'number') return true;
  if (Array.isArray(response)) return response.length > 0;
  return response.trim().length > 0;
}

/** The sentence a candidate built from word tiles. */
export function builtSentence(words: readonly string[], tokens: readonly number[]): string {
  return tokens.map((i) => words[i]).join(' ');
}

export function isCorrect(item: ExamItem, response: ExamResponse | undefined): boolean {
  if (!isAnswered(response)) return false;
  switch (item.kind) {
    case 'choice':
      return response === item.answerIndex;
    case 'order': {
      if (!Array.isArray(response) || response.length !== item.words.length) return false;
      const built = normalizeAnswer(builtSentence(item.words, response));
      return [item.words.join(' '), ...(item.alternatives ?? [])].some(
        (accepted) => normalizeAnswer(accepted) === built,
      );
    }
    case 'gap':
      return (
        typeof response === 'string' &&
        item.answers.some((a) => normalizeAnswer(a) === normalizeAnswer(response))
      );
  }
}

export function estimateLevel(levels: readonly LevelScore[]): {
  level: CefrLevel | null;
  approaching: CefrLevel | null;
} {
  const ratio = (s: LevelScore) => (s.total ? s.correct / s.total : 0);
  let level: CefrLevel | null = null;
  let misses = 0;
  for (const s of levels) {
    if (ratio(s) >= LEVEL_PASS_RATIO) {
      if (misses <= 1) level = s.level;
    } else if (++misses > 1) {
      break;
    }
  }
  const nextIndex = level ? CEFR_LEVELS.indexOf(level) + 1 : 0;
  const next = levels.find((s) => s.level === CEFR_LEVELS[nextIndex]);
  const approaching =
    next && ratio(next) >= APPROACHING_RATIO && ratio(next) < LEVEL_PASS_RATIO ? next.level : null;
  return { level, approaching };
}

export function scoreExam(
  paper: ExamPaper,
  responses: Readonly<Record<string, ExamResponse>>,
): ExamResult {
  const review = paper.items.map((paperItem) => {
    const response = responses[paperItem.item.id] ?? null;
    return { paperItem, response, isCorrect: isCorrect(paperItem.item, response) };
  });

  const levels: LevelScore[] = CEFR_LEVELS.map((level) => {
    const rows = review.filter((r) => r.paperItem.item.level === level);
    return { level, correct: rows.filter((r) => r.isCorrect).length, total: rows.length };
  }).filter((s) => s.total > 0);

  const skills: ExamResult['skills'] = {};
  for (const r of review) {
    const s = (skills[r.paperItem.item.skill] ??= { correct: 0, total: 0 });
    s.total++;
    if (r.isCorrect) s.correct++;
  }

  const correct = review.filter((r) => r.isCorrect).length;
  return {
    ...estimateLevel(levels),
    score: review.length ? Math.round((correct / review.length) * 100) : 0,
    correct,
    total: review.length,
    answered: review.filter((r) => isAnswered(r.response)).length,
    levels,
    skills,
    review,
  };
}
