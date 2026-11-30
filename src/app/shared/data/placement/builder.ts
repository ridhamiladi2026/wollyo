import type { ChoiceItem, GapItem, OrderItem } from '../../models/exam.model';
import type { CefrLevel, PlacementQuestion, PlacementSkill } from '../../models/language.model';

/**
 * Authoring helper: the correct answer is always written first, which keeps the banks easy to
 * review. Option order is shuffled for every attempt by the test engine, so learners never see
 * this pattern.
 */
export function q(
  id: string,
  level: CefrLevel,
  skill: PlacementSkill,
  prompt: string,
  correct: string,
  wrong: [string, string, string],
  explanation: string,
  passage?: string,
): PlacementQuestion {
  return {
    id,
    level,
    skill,
    prompt,
    passage,
    options: [correct, ...wrong],
    answerIndex: 0,
    explanation,
  };
}

/** Listening item: `audio` is spoken by the browser, never displayed. Correct answer first. */
export function listen(
  id: string,
  level: CefrLevel,
  audio: string,
  prompt: string,
  correct: string,
  wrong: [string, string, string],
  explanation: string,
): ChoiceItem {
  return {
    kind: 'choice',
    id,
    level,
    skill: 'listening',
    prompt,
    audio,
    options: [correct, ...wrong],
    answerIndex: 0,
    explanation,
  };
}

/** Vocabulary or grammar multiple choice for the full exam. Correct answer first. */
export function choice(
  id: string,
  level: CefrLevel,
  skill: 'grammar' | 'vocabulary',
  prompt: string,
  correct: string,
  wrong: [string, string, string],
  explanation: string,
): ChoiceItem {
  return {
    kind: 'choice',
    id,
    level,
    skill,
    prompt,
    options: [correct, ...wrong],
    answerIndex: 0,
    explanation,
  };
}

/** Sentence building: `sentence` is the correct sentence, split on spaces into word tiles. */
export function order(
  id: string,
  level: CefrLevel,
  sentence: string,
  explanation: string,
  alternatives: string[] = [],
): OrderItem {
  return {
    kind: 'order',
    id,
    level,
    skill: 'writing',
    prompt: 'Put the words in the correct order.',
    words: sentence.split(' '),
    alternatives,
    explanation,
  };
}

/** Typed gap-fill. The first answer is shown as the model answer in the review. */
export function gap(
  id: string,
  level: CefrLevel,
  sentence: string,
  answers: string[],
  explanation: string,
): GapItem {
  return {
    kind: 'gap',
    id,
    level,
    skill: 'writing',
    prompt: 'Type the missing word(s).',
    sentence,
    answers,
    explanation,
  };
}

/** Reading item for the exam pool: a short text and a question. Correct answer first. */
export function read(
  id: string,
  level: CefrLevel,
  passage: string,
  prompt: string,
  correct: string,
  wrong: [string, string, string],
  explanation: string,
): ChoiceItem {
  return {
    kind: 'choice',
    id,
    level,
    skill: 'reading',
    passage,
    prompt,
    options: [correct, ...wrong],
    answerIndex: 0,
    explanation,
  };
}
