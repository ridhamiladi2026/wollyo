import type { CefrLevel } from './language.model';

export type ExamSkill = 'grammar' | 'vocabulary' | 'reading' | 'listening' | 'writing';

interface ExamItemBase {
  id: string;
  level: CefrLevel;
  skill: ExamSkill;
  /** Instruction or question shown to the candidate. */
  prompt: string;
  /** Shown in the answer review (in English). */
  explanation: string;
}

/** Multiple choice, optionally with a reading passage or a listening script. */
export interface ChoiceItem extends ExamItemBase {
  kind: 'choice';
  passage?: string;
  /** Text spoken by the browser's speech engine for listening items (never shown). */
  audio?: string;
  options: string[];
  answerIndex: number;
}

/** Put the words in order. `words` is the correct order. */
export interface OrderItem extends ExamItemBase {
  kind: 'order';
  words: string[];
  /** Other accepted sentences built from the same words. */
  alternatives?: string[];
}

/** Type the missing word(s) in `sentence` (marked with ___). */
export interface GapItem extends ExamItemBase {
  kind: 'gap';
  sentence: string;
  /** Accepted answers (compared case-insensitively, accents required). */
  answers: string[];
}

export type ExamItem = ChoiceItem | OrderItem | GapItem;

/** A candidate's response: option index, word order (token indexes), typed text, or none. */
export type ExamResponse = number | number[] | string | null;
