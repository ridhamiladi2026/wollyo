import type {
  ChoiceExercise,
  Course,
  CourseLanguage,
  CourseLevel,
  CourseModule,
  CorrectExercise,
  DialogueExercise,
  ExerciseMedia,
  ImageMedia,
  PictureExercise,
  GapExercise,
  LearnSkill,
  MatchExercise,
  MultiExercise,
  OrderExercise,
  SpeakingExercise,
  SpotErrorExercise,
  TextExercise,
  Unit,
  WritingExercise,
} from '../../../shared/models';
import { COURSE_LEVELS } from '../../../shared/models';
import { LEVEL_INFO, MODULE_FOCUS, MODULE_OUTLINE } from './outline';

/*
 * Authoring helpers. The correct option is always written first so banks are easy to review;
 * the exercise player and exam engine shuffle options for every attempt.
 */

type Extra = { ref?: string; objective?: number; context?: string; media?: ExerciseMedia };

export const mc = (
  id: string,
  skill: LearnSkill,
  prompt: string,
  correct: string,
  wrong: string[],
  explanation: string,
  extra: Extra = {},
): ChoiceExercise => ({
  kind: 'choice',
  id,
  skill,
  prompt,
  options: [correct, ...wrong],
  answer: 0,
  explanation,
  ...extra,
});

export const multi = (
  id: string,
  skill: LearnSkill,
  prompt: string,
  correct: string[],
  wrong: string[],
  explanation: string,
  extra: Extra = {},
): MultiExercise => ({
  kind: 'multi',
  id,
  skill,
  prompt,
  options: [...correct, ...wrong],
  answers: correct.map((_, i) => i),
  explanation,
  ...extra,
});

/** `text` marks gaps with ___; each entry of `answers` lists the accepted words for one gap. */
export const gap = (
  id: string,
  text: string,
  answers: (string | string[])[],
  explanation: string,
  extra: Extra & { prompt?: string; skill?: LearnSkill } = {},
): GapExercise => ({
  kind: 'gap',
  id,
  skill: extra.skill ?? 'grammar',
  prompt: extra.prompt ?? 'Type the missing word(s).',
  text,
  answers: answers.map((a) => (Array.isArray(a) ? a : [a])),
  explanation,
  ref: extra.ref,
  objective: extra.objective,
  context: extra.context,
  media: extra.media,
});

export const order = (
  id: string,
  sentence: string,
  explanation: string,
  extra: Extra & { alternatives?: string[] } = {},
): OrderExercise => ({
  kind: 'order',
  id,
  skill: 'grammar',
  prompt: 'Put the words in the right order.',
  words: sentence.split(' '),
  explanation,
  ...extra,
});

export const match = (
  id: string,
  prompt: string,
  pairs: [string, string][],
  explanation: string,
  extra: Extra = {},
): MatchExercise => ({
  kind: 'match',
  id,
  skill: 'vocabulary',
  prompt,
  pairs,
  explanation,
  ...extra,
});

export const fix = (
  id: string,
  sentence: string,
  accepted: string[],
  explanation: string,
  extra: Extra = {},
): CorrectExercise => ({
  kind: 'correct',
  id,
  skill: 'grammar',
  prompt: 'This sentence has a mistake. Write it correctly.',
  sentence,
  accepted,
  explanation,
  ...extra,
});

/** `sentence` is split on spaces; `wrong` is the index of the incorrect word. */
export const spot = (
  id: string,
  sentence: string,
  wrong: number,
  correction: string,
  explanation: string,
  extra: Extra = {},
): SpotErrorExercise => ({
  kind: 'spot-error',
  id,
  skill: 'grammar',
  prompt: 'Click the word that is wrong.',
  tokens: sentence.split(' '),
  wrong,
  fix: correction,
  explanation,
  ...extra,
});

export const translate = (
  id: string,
  source: string,
  accepted: string[],
  explanation: string,
  extra: Extra & { prompt?: string } = {},
): TextExercise => ({
  kind: 'translate',
  id,
  skill: 'writing',
  prompt: extra.prompt ?? 'Translate into the language you are learning.',
  source,
  accepted,
  explanation,
  ref: extra.ref,
  objective: extra.objective,
  context: extra.context,
  media: extra.media,
});

export const short = (
  id: string,
  prompt: string,
  accepted: string[],
  explanation: string,
  extra: Extra & { skill?: LearnSkill } = {},
): TextExercise => ({
  kind: 'short',
  id,
  skill: extra.skill ?? 'writing',
  prompt,
  accepted,
  explanation,
  ref: extra.ref,
  objective: extra.objective,
  context: extra.context,
  media: extra.media,
});

export const dialogue = (
  id: string,
  lines: [string, string][],
  gapLine: number,
  correct: string,
  wrong: string[],
  explanation: string,
  extra: Extra = {},
): DialogueExercise => ({
  kind: 'dialogue',
  id,
  skill: 'speaking',
  prompt: 'Choose the line that best completes the conversation.',
  lines: lines.map(([speaker, text]) => ({ speaker, text })),
  gapLine,
  options: [correct, ...wrong],
  answer: 0,
  explanation,
  ...extra,
});

export const writing = (
  id: string,
  prompt: string,
  words: [number, number],
  checklist: string[],
  model: string,
  extra: Extra = {},
): WritingExercise => ({
  kind: 'writing',
  id,
  skill: 'writing',
  prompt,
  minWords: words[0],
  maxWords: words[1],
  checklist,
  model,
  explanation: 'Compare your text with the model answer and tick each point of the checklist.',
  ...extra,
});

export const speaking = (
  id: string,
  prompt: string,
  model: string,
  tips: string[],
  extra: Extra = {},
): SpeakingExercise => ({
  kind: 'speaking',
  id,
  skill: 'speaking',
  prompt,
  model,
  tips,
  explanation: 'Listen to the model answer and compare it with yours.',
  ...extra,
});

/**
 * Builds the full A1–C1 course of a language from the shared outline, inserting the units
 * authored so far. Keys of `units` are "<level>-<module number>", e.g. "A1-2".
 */
export function buildCourse(language: CourseLanguage, units: Record<string, Unit[]>): Course {
  return {
    language,
    levels: COURSE_LEVELS.map((level: CourseLevel) => ({
      level,
      ...LEVEL_INFO[level],
      modules: MODULE_OUTLINE[level].map(
        (title, i): CourseModule => ({
          id: `${language}-${level.toLowerCase()}-m${i + 1}`,
          number: i + 1,
          title,
          focus: MODULE_FOCUS[language][`${level}-${i + 1}`],
          units: units[`${level}-${i + 1}`] ?? [],
        }),
      ),
    })),
  };
}

/** An illustration (emoji) with its description, for picture exercises and scenes. */
export const img = (emoji: string, alt: string): ImageMedia => ({ emoji, alt });

/** Choose the matching picture. The correct picture is written first. */
export const pic = (
  id: string,
  skill: LearnSkill,
  prompt: string,
  correct: ImageMedia,
  wrong: ImageMedia[],
  explanation: string,
  extra: Extra & { media?: ExerciseMedia } = {},
): PictureExercise => ({
  kind: 'picture',
  id,
  skill,
  prompt,
  options: [correct, ...wrong],
  answer: 0,
  explanation,
  ...extra,
});

/** Lines of a recording: [speaker, text] pairs. */
export const audio = (...lines: [string, string][]): ExerciseMedia => ({
  audio: lines.map(([speaker, text]) => ({ speaker, text })),
});
