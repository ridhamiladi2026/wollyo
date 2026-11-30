export type CefrLevel = 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';

export const CEFR_LEVELS: readonly CefrLevel[] = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];

export interface Language {
  code: string;
  name: string;
  nativeName: string;
  /** Short line on why this language opens doors. */
  pitch: string;
  /** Number of opportunities that list this language (computed or sample). */
  learners?: number;
  levelsAvailable: CefrLevel[];
}

export interface LanguageProgress {
  languageCode: string;
  currentLevel: CefrLevel;
  xp: number;
  streakDays: number;
  lessonsCompleted: number;
  lastActivityAt: string | null;
}

export type PlacementSkill = 'grammar' | 'vocabulary' | 'reading';

/** One question of a CEFR placement test. */
export interface PlacementQuestion {
  id: string;
  /** CEFR level the question is calibrated for. */
  level: CefrLevel;
  skill: PlacementSkill;
  /** Optional short text to read before answering (reading questions). */
  passage?: string;
  prompt: string;
  options: string[];
  /** Index into `options` of the correct answer. */
  answerIndex: number;
  /** Shown in the review after the test (in English). */
  explanation: string;
}
