import type {
  CourseLevel,
  ExamBlueprint,
  ExamItem,
  ExamPassage,
  ExamSection,
  GradedExercise,
  LevelExamBank,
  WritingTask,
} from '../../../shared/models';
import { EXAM_SECTIONS } from '../../../shared/models';
import { grade, shuffle } from './grading';

/** Version stamped on every attempt, so results stay comparable when banks change. */
export const EXAM_VERSION = 'level-exam-v1';

export const EXAM_BLUEPRINTS: Record<CourseLevel, ExamBlueprint> = {
  A1: { minutes: 45, readingQuestions: 6, listeningQuestions: 6, grammarItems: 14 },
  A2: { minutes: 55, readingQuestions: 7, listeningQuestions: 7, grammarItems: 16 },
  B1: { minutes: 70, readingQuestions: 8, listeningQuestions: 8, grammarItems: 18 },
  B2: { minutes: 80, readingQuestions: 8, listeningQuestions: 8, grammarItems: 20 },
  C1: { minutes: 90, readingQuestions: 8, listeningQuestions: 8, grammarItems: 20 },
};

/** Configurable thresholds. Defaults match the server's `learning_settings` row. */
export interface LearningRules {
  examPassPct: number;
  sectionMinPct: number;
  unitMasteryPct: number;
  /** Minimum wait between two attempts at the same level exam. */
  retakeHours: number;
}

export const DEFAULT_RULES: LearningRules = {
  examPassPct: 70,
  sectionMinPct: 50,
  unitMasteryPct: 80,
  retakeHours: 24,
};

export interface PaperQuestion {
  id: string;
  section: Exclude<ExamSection, 'writing'>;
  passageId?: string;
  exercise: GradedExercise;
}

export type ExamPassageView = ExamPassage & { section: 'reading' | 'listening' };

export interface ExamPaper {
  language: string;
  level: CourseLevel;
  version: string;
  minutes: number;
  passages: ExamPassageView[];
  questions: PaperQuestion[];
  writing: WritingTask;
}

/**
 * Adds the placement-test items calibrated for `level` to an authored bank: short reading texts
 * and recordings become one-question passages, grammar, vocabulary and sentence-building items
 * join the grammar section.
 */
export function mergePlacementItems(bank: LevelExamBank, items: ExamItem[]): LevelExamBank {
  const out: LevelExamBank = {
    ...bank,
    reading: [...bank.reading],
    listening: [...bank.listening],
    grammar: [...bank.grammar],
  };
  for (const item of items) {
    if (item.level !== bank.level) continue;
    if (item.kind === 'choice') {
      const question = {
        kind: 'choice' as const,
        id: item.id,
        skill: item.skill,
        prompt: item.prompt,
        options: item.options,
        answer: item.answerIndex,
        explanation: item.explanation,
      };
      if (item.skill === 'reading' && item.passage) {
        out.reading.push({
          id: `p-${item.id}`,
          title: 'Short text',
          lines: [{ speaker: '', text: item.passage }],
          questions: [question],
        });
      } else if (item.skill === 'listening' && item.audio) {
        out.listening.push({
          id: `p-${item.id}`,
          title: 'Short recording',
          lines: [{ speaker: '', text: item.audio }],
          questions: [question],
        });
      } else if (item.skill === 'grammar' || item.skill === 'vocabulary') {
        out.grammar.push(question);
      }
    } else if (item.kind === 'order') {
      out.grammar.push({
        kind: 'order',
        id: item.id,
        skill: 'grammar',
        prompt: item.prompt,
        words: item.words,
        alternatives: item.alternatives,
        explanation: item.explanation,
      });
    } else {
      out.grammar.push({
        kind: 'gap',
        id: item.id,
        skill: 'grammar',
        prompt: item.prompt,
        text: item.sentence,
        answers: [item.answers],
        explanation: item.explanation,
      });
    }
  }
  return out;
}

/** Picks passages until the question target is reached, preferring ones not seen last time. */
function pickPassages(
  passages: ExamPassage[],
  target: number,
  recent: ReadonlySet<string>,
  rng: () => number,
): ExamPassage[] {
  const ordered = [
    ...shuffle(
      passages.filter((p) => !recent.has(p.id)),
      rng,
    ),
    ...shuffle(
      passages.filter((p) => recent.has(p.id)),
      rng,
    ),
  ];
  const picked: ExamPassage[] = [];
  let count = 0;
  for (const p of ordered) {
    if (count >= target) break;
    picked.push(p);
    count += p.questions.length;
  }
  return picked;
}

/** Shuffles answer options and remaps the key, so the correct option moves on every attempt. */
export function shuffleOptions<T extends GradedExercise>(e: T, rng: () => number = Math.random): T {
  if (e.kind !== 'choice' && e.kind !== 'dialogue' && e.kind !== 'multi' && e.kind !== 'picture') return e;
  const order = shuffle(
    e.options.map((_, i) => i),
    rng,
  );
  if (e.kind === 'multi') {
    return { ...e, options: order.map((i) => e.options[i]), answers: e.answers.map((a) => order.indexOf(a)) };
  }
  if (e.kind === 'picture') return { ...e, options: order.map((i) => e.options[i]), answer: order.indexOf(e.answer) };
  return { ...e, options: order.map((i) => e.options[i]), answer: order.indexOf(e.answer) };
}

/** Draws a paper from the bank. `recent` holds item and passage ids from the last attempt. */
export function drawPaper(
  bank: LevelExamBank,
  recent: ReadonlySet<string> = new Set(),
  rng: () => number = Math.random,
): ExamPaper {
  const bp = EXAM_BLUEPRINTS[bank.level];
  const reading = pickPassages(bank.reading, bp.readingQuestions, recent, rng);
  const listening = pickPassages(bank.listening, bp.listeningQuestions, recent, rng);
  const grammar = [
    ...shuffle(
      bank.grammar.filter((g) => !recent.has(g.id)),
      rng,
    ),
    ...shuffle(
      bank.grammar.filter((g) => recent.has(g.id)),
      rng,
    ),
  ].slice(0, bp.grammarItems);
  const writing = shuffle(bank.writing, rng)[0];

  const fromPassages = (list: ExamPassage[], section: 'reading' | 'listening') =>
    list.flatMap((p) =>
      p.questions.map((q) => ({
        id: q.id,
        section,
        passageId: p.id,
        exercise: shuffleOptions(q, rng),
      })),
    );

  return {
    language: bank.language,
    level: bank.level,
    version: EXAM_VERSION,
    minutes: bp.minutes,
    passages: [
      ...reading.map((p) => ({ ...p, section: 'reading' as const })),
      ...listening.map((p) => ({ ...p, section: 'listening' as const })),
    ],
    questions: [
      ...fromPassages(reading, 'reading'),
      ...fromPassages(listening, 'listening'),
      ...grammar.map((g) => ({
        id: g.id,
        section: 'grammar' as const,
        exercise: shuffleOptions(g, rng),
      })),
    ],
    writing,
  };
}

export type SectionScores = Record<ExamSection, number | null>;

/** Percentage per objective section. Writing stays null until it is evaluated. */
export function scoreObjectiveSections(
  paper: Pick<ExamPaper, 'questions'>,
  answers: Record<string, unknown>,
): SectionScores {
  const scores: SectionScores = { reading: null, listening: null, grammar: null, writing: null };
  for (const section of ['reading', 'listening', 'grammar'] as const) {
    const qs = paper.questions.filter((q) => q.section === section);
    if (!qs.length) continue;
    const total = qs.reduce((sum, q) => {
      const a = answers[q.id];
      return a === undefined || a === null ? sum : sum + grade(q.exercise, a as never).score;
    }, 0);
    scores[section] = Math.round((total / qs.length) * 100);
  }
  return scores;
}

export type ExamStatus = 'passed' | 'failed' | 'awaiting_review';

export interface ExamOutcome {
  status: ExamStatus;
  overall: number | null;
  /** Sections below the minimum. */
  weak: ExamSection[];
}

/**
 * Applies the passing rules: every section must be scored, each at least `sectionMinPct`,
 * and the average at least `examPassPct`. A section already below the minimum fails the exam
 * even while writing waits for review; otherwise an unscored section means "awaiting review",
 * never a pass.
 */
export function examOutcome(scores: SectionScores, rules: LearningRules): ExamOutcome {
  const weak = EXAM_SECTIONS.filter((s) => scores[s] !== null && scores[s]! < rules.sectionMinPct);
  const pending = EXAM_SECTIONS.some((s) => scores[s] === null);
  if (weak.length) {
    const known = EXAM_SECTIONS.filter((s) => scores[s] !== null).map((s) => scores[s]!);
    return {
      status: 'failed',
      overall: pending ? null : Math.round(known.reduce((a, b) => a + b, 0) / known.length),
      weak,
    };
  }
  if (pending) return { status: 'awaiting_review', overall: null, weak };
  const overall = Math.round(EXAM_SECTIONS.reduce((sum, s) => sum + scores[s]!, 0) / 4);
  return { status: overall >= rules.examPassPct ? 'passed' : 'failed', overall, weak };
}
