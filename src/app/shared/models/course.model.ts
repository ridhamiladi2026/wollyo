/**
 * WOLLYO courses: language → CEFR level → modules → units → lessons → exercises,
 * with a unit assessment per unit and a final examination per level.
 */

export type CourseLevel = 'A1' | 'A2' | 'B1' | 'B2' | 'C1';
export const COURSE_LEVELS: readonly CourseLevel[] = ['A1', 'A2', 'B1', 'B2', 'C1'];
export const COURSE_LANGUAGES = ['en', 'fr', 'de', 'es'] as const;
export type CourseLanguage = (typeof COURSE_LANGUAGES)[number];

export type LearnSkill = 'grammar' | 'vocabulary' | 'reading' | 'listening' | 'writing' | 'speaking';

// ---------------------------------------------------------------------------
// Media
// ---------------------------------------------------------------------------

/** A picture: an illustration (emoji) or an image file with alt text and credit. */
export interface ImageMedia {
  emoji?: string;
  /** Image URL (Supabase Storage or an approved, licensed source). */
  src?: string;
  alt: string;
  credit?: string;
}

/** A video: YouTube (privacy-enhanced embed) or a file in Supabase Storage. */
export interface VideoMedia {
  provider: 'youtube' | 'file';
  /** YouTube video id, or the file URL. */
  id: string;
  title: string;
  /** Seconds. */
  start?: number;
  end?: number;
  credit?: string;
  transcript?: DialogueLine[];
}

/** Media shown with a question: a picture, a recording (spoken by TTS) or a video. */
export interface ExerciseMedia {
  image?: ImageMedia;
  audio?: DialogueLine[];
  video?: VideoMedia;
}

// ---------------------------------------------------------------------------
// Exercises
// ---------------------------------------------------------------------------

interface ExerciseBase {
  id: string;
  skill: LearnSkill;
  /** Instruction or question. */
  prompt: string;
  /** Shown after the learner answers. */
  explanation: string;
  /** Grammar or vocabulary point the item practises (shown as "Review: …"). */
  ref?: string;
  /** Index into the lesson's objectives, for the mastery indicator. */
  objective?: number;
  /** Optional sentence, text or situation shown above the question. */
  context?: string;
  media?: ExerciseMedia;
}

/** One correct option. */
export interface ChoiceExercise extends ExerciseBase {
  kind: 'choice';
  options: string[];
  answer: number;
}

/** Choose the picture that matches the word, sentence or recording. */
export interface PictureExercise extends ExerciseBase {
  kind: 'picture';
  options: ImageMedia[];
  answer: number;
}

/** Several correct options ("select all that apply"). */
export interface MultiExercise extends ExerciseBase {
  kind: 'multi';
  options: string[];
  answers: number[];
}

/** Type the missing words. `text` marks each gap with ___; `answers[i]` lists accepted words. */
export interface GapExercise extends ExerciseBase {
  kind: 'gap';
  text: string;
  answers: string[][];
}

/** Build the sentence from word tiles. `words` is a correct order. */
export interface OrderExercise extends ExerciseBase {
  kind: 'order';
  words: string[];
  /** Other correct sentences made of the same words. */
  alternatives?: string[];
}

/** Match each left item with its partner (translations or definitions). */
export interface MatchExercise extends ExerciseBase {
  kind: 'match';
  pairs: [string, string][];
}

/** Rewrite the incorrect sentence correctly. */
export interface CorrectExercise extends ExerciseBase {
  kind: 'correct';
  sentence: string;
  accepted: string[];
}

/** Click the word that contains the mistake. */
export interface SpotErrorExercise extends ExerciseBase {
  kind: 'spot-error';
  tokens: string[];
  wrong: number;
  fix: string;
}

/** Free-text answer checked against an accepted-answer set (translation, short answer). */
export interface TextExercise extends ExerciseBase {
  kind: 'translate' | 'short';
  source?: string;
  accepted: string[];
}

/** Choose the missing line of a dialogue. */
export interface DialogueExercise extends ExerciseBase {
  kind: 'dialogue';
  lines: { speaker: string; text: string }[];
  /** Index of the line replaced by the options. */
  gapLine: number;
  options: string[];
  answer: number;
}

/** Guided writing: not auto-scored. Saved with a self-check against the checklist. */
export interface WritingExercise extends ExerciseBase {
  kind: 'writing';
  minWords: number;
  maxWords: number;
  checklist: string[];
  model: string;
}

/** Speaking prompt with a model answer. Never scored automatically. */
export interface SpeakingExercise extends ExerciseBase {
  kind: 'speaking';
  model: string;
  tips: string[];
}

export type Exercise =
  | PictureExercise
  | ChoiceExercise
  | MultiExercise
  | GapExercise
  | OrderExercise
  | MatchExercise
  | CorrectExercise
  | SpotErrorExercise
  | TextExercise
  | DialogueExercise
  | WritingExercise
  | SpeakingExercise;

export type OpenExercise = WritingExercise | SpeakingExercise;
export type GradedExercise = Exclude<Exercise, OpenExercise>;

export const isGraded = (e: Exercise): e is GradedExercise =>
  e.kind !== 'writing' && e.kind !== 'speaking';

/**
 * A learner's answer: option index (choice/dialogue/spot-error), option indexes (multi),
 * typed gaps (gap), tile indexes (order), chosen right-hand index per pair (match),
 * or text (correct/translate/short/writing/speaking).
 */
export type ExerciseResponse = number | number[] | string | string[];

// ---------------------------------------------------------------------------
// Lessons
// ---------------------------------------------------------------------------

export interface VocabItem {
  term: string;
  translation: string;
  /** Article or gender for nouns, e.g. "der", "la (f)". */
  gender?: string;
  definition?: string;
  example: string;
  exampleTranslation: string;
  /** Pronunciation hint written for English speakers. */
  pron?: string;
  image?: ImageMedia;
}

export interface Example {
  text: string;
  translation: string;
}

export interface GrammarPoint {
  title: string;
  steps: string[];
  table?: { head: string[]; rows: string[][] };
  examples: Example[];
}

export interface DialogueLine {
  speaker: string;
  text: string;
  translation?: string;
}

export interface LessonText {
  title: string;
  kind: 'dialogue' | 'text';
  setting?: string;
  lines: DialogueLine[];
}

export interface ListeningActivity {
  title: string;
  /** Listening for the main idea or for specific details. */
  focus: 'gist' | 'detail';
  setting: string;
  script: DialogueLine[];
  questions: Exercise[];
}

export interface Lesson {
  id: string;
  language: CourseLanguage;
  level: CourseLevel;
  /** Language of the translations, when it isn't English (e.g. English lessons glossed in French). */
  glossLanguage?: string;
  title: string;
  objectives: string[];
  minutes: number;
  difficulty: 1 | 2 | 3;
  /** Lesson ids recommended before this one. */
  prerequisites: string[];
  intro: string[];
  vocabulary?: VocabItem[];
  grammar?: GrammarPoint[];
  mistakes?: { wrong: string; right: string; why: string }[];
  compare?: { a: string; b: string; note: string }[];
  reading?: LessonText;
  /** A short video with comprehension questions. */
  video?: { title: string; video: VideoMedia; questions: Exercise[] };
  listening?: ListeningActivity;
  pronunciation?: { tips: string[]; drills: { text: string; note: string }[] };
  /** Worked examples: a task solved step by step. */
  guided?: { task: string; steps: string[]; answer: string }[];
  exercises: Exercise[];
  summary: string[];
  /** Short revision quiz: drives the mastery indicator. */
  quiz: Exercise[];
}

export interface Unit {
  id: string;
  title: string;
  lessons: Lesson[];
  /** End-of-unit assessment, covering only this unit's objectives. */
  assessment: Exercise[];
}

export interface CourseModule {
  id: string;
  number: number;
  title: string;
  /** What this module teaches in this language specifically. */
  focus?: string;
  units: Unit[];
}

export interface LevelCourse {
  level: CourseLevel;
  name: string;
  goal: string;
  modules: CourseModule[];
}

export interface Course {
  language: CourseLanguage;
  levels: LevelCourse[];
}

/** "Learn for your future": career-focused language courses, outside the level sequence. */
export interface FutureTrack {
  id: string;
  title: string;
  description: string;
  icon: 'briefcase' | 'file-text' | 'users' | 'graduation' | 'globe';
  recommendedLevel: CourseLevel;
  lessons: Lesson[];
}

// ---------------------------------------------------------------------------
// Skills practice (listening, reading, writing, speaking), outside the lesson sequence
// ---------------------------------------------------------------------------

export type PracticeSkill = 'listening' | 'reading' | 'writing' | 'speaking';

export interface SkillSet {
  id: string;
  language: CourseLanguage;
  level: CourseLevel;
  skill: PracticeSkill;
  title: string;
  /** What the learner does, in English. */
  instructions: string;
  minutes: number;
  /** Reading text, or listening script (played, shown only after answering). */
  text?: LessonText;
  image?: ImageMedia;
  video?: VideoMedia;
  questions: Exercise[];
}

// ---------------------------------------------------------------------------
// Level examinations
// ---------------------------------------------------------------------------

export type ExamSection = 'reading' | 'listening' | 'grammar' | 'writing';
export const EXAM_SECTIONS: readonly ExamSection[] = ['reading', 'listening', 'grammar', 'writing'];

export const EXAM_SECTION_LABELS: Record<ExamSection, string> = {
  reading: 'Reading',
  listening: 'Listening',
  grammar: 'Grammar & vocabulary',
  writing: 'Writing',
};

/** A text or recording with its questions. */
export interface ExamPassage {
  id: string;
  title: string;
  /** Reading text, or the recording script for listening (never displayed during the exam). */
  lines: DialogueLine[];
  questions: ChoiceExercise[];
}

export interface WritingTask {
  id: string;
  prompt: string;
  /** Bullet points the answer must cover. */
  points: string[];
  minWords: number;
  maxWords: number;
}

export interface LevelExamBank {
  language: CourseLanguage;
  level: CourseLevel;
  reading: ExamPassage[];
  listening: ExamPassage[];
  grammar: GradedExercise[];
  writing: WritingTask[];
}

/** How many items each section draws, and the time allowed. */
export interface ExamBlueprint {
  minutes: number;
  readingQuestions: number;
  listeningQuestions: number;
  grammarItems: number;
}

/** Documented writing rubric: four criteria scored 0–5 each. */
export const WRITING_RUBRIC = [
  {
    key: 'task',
    label: 'Task achievement',
    text: 'Covers every point, right length and format.',
  },
  {
    key: 'coherence',
    label: 'Organisation',
    text: 'Ideas are ordered and linked appropriately for the level.',
  },
  {
    key: 'range',
    label: 'Range',
    text: 'Vocabulary and structures are varied enough for the level.',
  },
  {
    key: 'accuracy',
    label: 'Accuracy',
    text: 'Errors do not stop the reader understanding; control matches the level.',
  },
] as const;
