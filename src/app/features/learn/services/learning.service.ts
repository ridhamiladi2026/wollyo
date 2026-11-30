import { computed, effect, inject, Injectable, signal, untracked } from '@angular/core';
import type { SupabaseClient } from '@supabase/supabase-js';
import { environment } from '../../../../environments/environment';
import { AuthService } from '../../../core/auth/auth.service';
import { SupabaseService } from '../../../core/supabase/supabase.client';
import type {
  CourseLanguage,
  CourseLevel,
  Exercise,
  ExerciseResponse,
  LearnSkill,
  Lesson,
  Unit,
  VocabItem,
  WritingTask,
} from '../../../shared/models';
import { COURSE_LEVELS } from '../../../shared/models';
import { loadLevelExamBank } from '../data';
import {
  DEFAULT_RULES,
  drawPaper,
  examOutcome,
  ExamPassageView,
  type ExamStatus,
  type LearningRules,
  type PaperQuestion,
  scoreObjectiveSections,
  type SectionScores,
} from '../engine/exam-paper';
import type { GradeResult } from '../engine/grading';
import { NEW_CARD, review, type ReviewGrade, type SrsState } from '../engine/srs';

// ---------------------------------------------------------------------------
// State
// ---------------------------------------------------------------------------

export interface LessonState {
  language: CourseLanguage;
  level: CourseLevel;
  status: 'started' | 'completed';
  /** Section the learner was on, to resume exactly there. */
  section: number;
  quizBest: number | null;
  /** Objective indexes answered correctly in the revision quiz. */
  mastered: number[];
  updatedAt: string;
}

export interface AttemptRecord {
  language: CourseLanguage;
  level: CourseLevel;
  /** Lesson or unit id. */
  contextId: string;
  exerciseId: string;
  skill: LearnSkill;
  correct: boolean;
  at: string;
}

export interface UnitAttempt {
  score: number;
  max: number;
  mastered: boolean;
  at: string;
}

export interface LevelRecord {
  status: 'unlocked' | 'passed';
  source: 'default' | 'placement' | 'exam';
  at: string;
  passedAt?: string;
}

export interface ExamRecord {
  id: string;
  language: CourseLanguage;
  level: CourseLevel;
  version: string;
  status: ExamStatus | 'in_progress';
  startedAt: string;
  submittedAt: string | null;
  sectionScores: SectionScores | null;
  overall: number | null;
  evaluatedBy: 'ai' | 'staff' | null;
}

export interface VocabCard {
  id: string;
  language: CourseLanguage;
  term: string;
  translation: string;
  example: string;
  lessonId: string | null;
  srs: SrsState;
  flag: 'none' | 'difficult' | 'mastered';
}

export interface VocabReview {
  cardId: string;
  grade: ReviewGrade;
  at: string;
}

/** One practice text checked in the writing coach. */
export interface WritingRecord {
  id: string;
  language: CourseLanguage;
  targetLevel: CourseLevel;
  promptId: string | null;
  text: string;
  words: number;
  issues: number;
  /** Indicative level from measurable features (null when too short). */
  indicativeLevel: CourseLevel | null;
  /** Level given by the AI coach, when used. */
  aiLevel: CourseLevel | null;
  at: string;
}

export interface LearningData {
  lessons: Record<string, LessonState>;
  attempts: AttemptRecord[];
  units: Record<string, { language: CourseLanguage; level: CourseLevel; attempts: UnitAttempt[] }>;
  levels: Partial<Record<CourseLanguage, Partial<Record<CourseLevel, LevelRecord>>>>;
  exams: ExamRecord[];
  /** Seconds of active learning per day (YYYY-MM-DD, UTC) and language. */
  activity: Record<string, Partial<Record<CourseLanguage, number>>>;
  goal: { dailyMinutes: number; text: string };
  vocab: VocabCard[];
  vocabReviews: VocabReview[];
  writings: WritingRecord[];
  /** Per-course choices made by the learner when starting the course. */
  prefs: Partial<Record<CourseLanguage, { gloss: string }>>;
  /** Last lesson opened per language, for "Continue learning". */
  current: Partial<Record<CourseLanguage, string>>;
}

const EMPTY: LearningData = {
  lessons: {},
  attempts: [],
  units: {},
  levels: {},
  exams: [],
  activity: {},
  goal: { dailyMinutes: 15, text: '' },
  vocab: [],
  vocabReviews: [],
  current: {},
  prefs: {},
  writings: [],
};

const STORAGE_KEY = 'wollyo.learn.v1';
const MAX_ATTEMPTS = 600;

/** A level exam in progress or finished, as the exam page needs it. */
export interface ExamSession {
  attemptId: string;
  language: CourseLanguage;
  level: CourseLevel;
  version: string;
  status: ExamStatus | 'in_progress';
  startedAt: string;
  deadline: string;
  passages: ExamPassageView[];
  questions: PaperQuestion[];
  writing: WritingTask;
  answers: Record<string, ExerciseResponse>;
  writingText: string;
  sectionScores: SectionScores | null;
  overall: number | null;
  writingRubric: Record<string, number> | null;
  writingFeedback: string | null;
  evaluatedBy: 'ai' | 'staff' | null;
}

export const today = (d = new Date()) => d.toISOString().slice(0, 10);
const id = () => crypto.randomUUID();

/**
 * Learning progress and level exams.
 *
 * Two storage modes:
 *  - "account": Supabase (environment.learning.useSupabase + signed in). Progression and exam
 *    scoring are enforced by Postgres functions; this service only calls them.
 *  - "device": localStorage. Used until the learning migration is applied. Progress is real
 *    (recorded from actual activity) but stays on this device, and level exams are practice
 *    only: writing cannot be evaluated, so no level can be passed in this mode.
 */
@Injectable({ providedIn: 'root' })
export class LearningService {
  private readonly supabase = inject(SupabaseService);
  private readonly auth = inject(AuthService);

  private readonly _data = signal<LearningData>(readLocal());
  readonly data = this._data.asReadonly();
  private readonly _rules = signal<LearningRules>(DEFAULT_RULES);
  readonly rules = this._rules.asReadonly();
  private readonly _ready = signal(false);
  readonly ready = this._ready.asReadonly();

  readonly mode = computed<'account' | 'device'>(() =>
    environment.learning.useSupabase && this.supabase.isConfigured && this.auth.user()
      ? 'account'
      : 'device',
  );
  readonly aiWritingEvaluation = environment.learning.aiWritingEvaluation;

  constructor() {
    // (Re)load whenever the signed-in user changes.
    effect(() => {
      this.auth.user();
      untracked(() => void this.load());
    });
  }

  private async db(): Promise<SupabaseClient | null> {
    return this.mode() === 'account' ? this.supabase.client() : null;
  }

  async load(): Promise<void> {
    const client = await this.db();
    if (!client) {
      this._data.set(readLocal());
      this._ready.set(true);
      return;
    }
    try {
      this._data.set(await loadRemote(client));
      const { data: rules } = await client.from('learning_settings').select('*').single();
      if (rules) {
        this._rules.set({
          examPassPct: rules.exam_pass_pct,
          sectionMinPct: rules.section_min_pct,
          unitMasteryPct: rules.unit_mastery_pct,
          retakeHours: rules.retake_hours,
        });
      }
    } finally {
      this._ready.set(true);
    }
  }

  private patch(fn: (d: LearningData) => LearningData) {
    this._data.update(fn);
    if (this.mode() === 'device') writeLocal(this._data());
  }

  // -------------------------------------------------------------------------
  // Levels
  // -------------------------------------------------------------------------

  levelRecord(language: CourseLanguage, level: CourseLevel): LevelRecord | null {
    const rec = this._data().levels[language]?.[level];
    if (rec) return rec;
    return level === 'A1' ? { status: 'unlocked', source: 'default', at: '' } : null;
  }

  hasAccess(language: CourseLanguage, level: CourseLevel): boolean {
    return this.levelRecord(language, level) !== null;
  }

  /** Highest level the learner may study. */
  currentLevel(language: CourseLanguage): CourseLevel {
    let current: CourseLevel = 'A1';
    for (const l of COURSE_LEVELS) if (this.levelRecord(language, l)?.status === 'unlocked') current = l;
    for (const l of COURSE_LEVELS) {
      if (this.levelRecord(language, l)?.status === 'passed') {
        const next = COURSE_LEVELS[COURSE_LEVELS.indexOf(l) + 1];
        if (next && this.hasAccess(language, next)) current = next;
      }
    }
    return current;
  }

  /**
   * Placement policy: opens every level up to the estimate for study, never marks a level as
   * passed. The exam of the highest opened level is still required to go further.
   */
  async applyPlacement(language: CourseLanguage, level: CourseLevel): Promise<void> {
    const client = await this.db();
    if (client) {
      const { error } = await client.rpc('apply_placement', {
        p_language_code: language,
        p_level: level,
      });
      if (error) throw error;
      await this.load();
      return;
    }
    const at = new Date().toISOString();
    this.patch((d) => {
      const levels = { ...(d.levels[language] ?? {}) };
      for (const l of COURSE_LEVELS.slice(0, COURSE_LEVELS.indexOf(level) + 1)) {
        levels[l] ??= { status: 'unlocked', source: l === 'A1' ? 'default' : 'placement', at };
      }
      return { ...d, levels: { ...d.levels, [language]: levels } };
    });
  }

  // -------------------------------------------------------------------------
  // Lessons, exercises, units
  // -------------------------------------------------------------------------

  async saveLesson(
    lesson: Lesson,
    change: { section: number; completed?: boolean; quizPct?: number; mastered?: number[] },
  ): Promise<void> {
    const prev = this._data().lessons[lesson.id];
    const next: LessonState = {
      language: lesson.language,
      level: lesson.level,
      status: prev?.status === 'completed' || change.completed ? 'completed' : 'started',
      section: change.section,
      quizBest:
        change.quizPct === undefined
          ? (prev?.quizBest ?? null)
          : Math.max(prev?.quizBest ?? 0, change.quizPct),
      mastered: [...new Set([...(prev?.mastered ?? []), ...(change.mastered ?? [])])].sort(),
      updatedAt: new Date().toISOString(),
    };
    this.patch((d) => ({
      ...d,
      lessons: { ...d.lessons, [lesson.id]: next },
      current: { ...d.current, [lesson.language]: lesson.id },
    }));
    const client = await this.db();
    if (client) {
      const { error } = await client.rpc('save_lesson_progress', {
        p_lesson_id: lesson.id,
        p_language_code: lesson.language,
        p_level: lesson.level,
        p_completed: next.status === 'completed',
        p_section: change.section,
        p_quiz_pct: change.quizPct ?? null,
        p_objectives: change.mastered ?? [],
      });
      if (error) throw error;
    }
  }

  async recordExercise(
    language: CourseLanguage,
    level: CourseLevel,
    contextId: string,
    exercise: Exercise,
    result: GradeResult,
  ): Promise<void> {
    const rec: AttemptRecord = {
      language,
      level,
      contextId,
      exerciseId: exercise.id,
      skill: exercise.skill,
      correct: result.correct,
      at: new Date().toISOString(),
    };
    this.patch((d) => ({ ...d, attempts: [...d.attempts, rec].slice(-MAX_ATTEMPTS) }));
    const client = await this.db();
    if (client) {
      const { error } = await client.from('exercise_attempts').insert({
        language_code: language,
        level,
        context_id: contextId,
        exercise_id: exercise.id,
        skill: exercise.skill,
        correct: result.correct,
        score: Math.round(result.score * 1000) / 1000,
      });
      if (error) console.warn('[Learning] attempt not saved', error);
    }
  }

  /** Records a unit assessment; returns whether the unit is now mastered. */
  async recordUnit(
    unit: Unit,
    language: CourseLanguage,
    level: CourseLevel,
    score: number,
    max: number,
  ): Promise<boolean> {
    let mastered = score * 100 >= this._rules().unitMasteryPct * max;
    const client = await this.db();
    if (client) {
      const { data, error } = await client.rpc('record_unit_attempt', {
        p_unit_id: unit.id,
        p_language_code: language,
        p_level: level,
        p_score: score,
        p_max_score: max,
      });
      if (error) throw error;
      mastered = Boolean(data);
    }
    const attempt: UnitAttempt = { score, max, mastered, at: new Date().toISOString() };
    this.patch((d) => ({
      ...d,
      units: {
        ...d.units,
        [unit.id]: { language, level, attempts: [...(d.units[unit.id]?.attempts ?? []), attempt] },
      },
    }));
    return mastered;
  }

  unitMastered(unitId: string): boolean {
    return this._data().units[unitId]?.attempts.some((a) => a.mastered) ?? false;
  }

  /** Adds active learning time (called by the activity tracker, at most every minute). */
  async logTime(language: CourseLanguage, seconds: number): Promise<void> {
    const s = Math.max(1, Math.min(300, Math.round(seconds)));
    const day = today();
    this.patch((d) => {
      const dayRec = { ...(d.activity[day] ?? {}) };
      dayRec[language] = (dayRec[language] ?? 0) + s;
      return { ...d, activity: { ...d.activity, [day]: dayRec } };
    });
    const client = await this.db();
    if (client) {
      const { error } = await client.rpc('log_learning_time', {
        p_language_code: language,
        p_seconds: s,
      });
      if (error) console.warn('[Learning] time not saved', error);
    }
  }

  /** The translation language the learner chose for a course (null until they choose). */
  gloss(language: CourseLanguage): string | null {
    return this._data().prefs?.[language]?.gloss ?? null;
  }

  async setGloss(language: CourseLanguage, gloss: string): Promise<void> {
    this.patch((d) => ({ ...d, prefs: { ...d.prefs, [language]: { gloss } } }));
    const client = await this.db();
    if (client) {
      const { error } = await client.from('course_preferences').upsert({
        user_id: this.auth.user()!.id,
        language_code: language,
        gloss_language: gloss,
      });
      if (error) throw error;
    }
  }

  /** Saves a checked practice text (kept to the latest 100). */
  async saveWriting(rec: Omit<WritingRecord, 'id' | 'at'>): Promise<void> {
    const full: WritingRecord = { ...rec, id: id(), at: new Date().toISOString() };
    this.patch((d) => ({ ...d, writings: [...(d.writings ?? []), full].slice(-100) }));
    const client = await this.db();
    if (client) {
      const { error } = await client.from('writing_submissions').insert({
        id: full.id,
        language_code: rec.language,
        target_level: rec.targetLevel,
        prompt_id: rec.promptId,
        body: rec.text,
        words: rec.words,
        issues: rec.issues,
        indicative_level: rec.indicativeLevel,
        ai_level: rec.aiLevel,
      });
      if (error) console.warn('[Learning] writing not saved', error);
    }
  }

  async setGoal(goal: { dailyMinutes: number; text: string }): Promise<void> {
    this.patch((d) => ({ ...d, goal }));
    const client = await this.db();
    if (client) {
      const { error } = await client.from('learning_goals').upsert({
        user_id: this.auth.user()!.id,
        daily_minutes: goal.dailyMinutes,
        goal_text: goal.text,
      });
      if (error) throw error;
    }
  }

  // -------------------------------------------------------------------------
  // Vocabulary trainer
  // -------------------------------------------------------------------------

  hasCard(language: CourseLanguage, term: string): boolean {
    return this._data().vocab.some((c) => c.language === language && c.term === term);
  }

  async addCards(language: CourseLanguage, items: VocabItem[], lessonId: string): Promise<number> {
    const fresh = items.filter((v) => !this.hasCard(language, v.term));
    if (!fresh.length) return 0;
    const cards: VocabCard[] = fresh.map((v) => ({
      id: id(),
      language,
      term: v.term,
      translation: v.gender ? `${v.translation} (${v.gender})` : v.translation,
      example: `${v.example} — ${v.exampleTranslation}`,
      lessonId,
      srs: NEW_CARD(),
      flag: 'none',
    }));
    const client = await this.db();
    if (client) {
      const { error } = await client.from('vocab_cards').upsert(
        cards.map((c) => ({
          id: c.id,
          language_code: c.language,
          term: c.term,
          translation: c.translation,
          example: c.example,
          lesson_id: c.lessonId,
        })),
        { onConflict: 'user_id,language_code,term', ignoreDuplicates: true },
      );
      if (error) throw error;
    }
    this.patch((d) => ({ ...d, vocab: [...d.vocab, ...cards] }));
    return cards.length;
  }

  async reviewCard(cardId: string, grade: ReviewGrade): Promise<void> {
    const card = this._data().vocab.find((c) => c.id === cardId);
    if (!card) return;
    const srs = review(card.srs, grade);
    const flag = card.flag === 'mastered' && grade === 0 ? 'none' : card.flag;
    this.patch((d) => ({
      ...d,
      vocab: d.vocab.map((c) => (c.id === cardId ? { ...c, srs, flag } : c)),
      vocabReviews: [...d.vocabReviews, { cardId, grade, at: new Date().toISOString() }].slice(-2000),
    }));
    const client = await this.db();
    if (client) {
      await Promise.all([
        client
          .from('vocab_cards')
          .update({
            ease: srs.ease,
            interval_days: srs.intervalDays,
            repetitions: srs.repetitions,
            lapses: srs.lapses,
            due_at: srs.dueAt,
            flag,
          })
          .eq('id', cardId),
        client.from('vocab_reviews').insert({ card_id: cardId, grade }),
      ]);
    }
  }

  async flagCard(cardId: string, flag: VocabCard['flag']): Promise<void> {
    this.patch((d) => ({ ...d, vocab: d.vocab.map((c) => (c.id === cardId ? { ...c, flag } : c)) }));
    const client = await this.db();
    if (client) await client.from('vocab_cards').update({ flag }).eq('id', cardId);
  }

  // -------------------------------------------------------------------------
  // Level exams
  // -------------------------------------------------------------------------

  /** Last exam record for a level, if any. */
  lastExam(language: CourseLanguage, level: CourseLevel): ExamRecord | null {
    return (
      this._data()
        .exams.filter((e) => e.language === language && e.level === level)
        .sort((a, b) => b.startedAt.localeCompare(a.startedAt))[0] ?? null
    );
  }

  /** When the learner may start a new attempt (null = now). */
  retakeAvailableAt(language: CourseLanguage, level: CourseLevel): Date | null {
    const last = this.lastExam(language, level);
    if (!last?.submittedAt || last.status === 'in_progress') return null;
    const at = new Date(Date.parse(last.submittedAt) + this._rules().retakeHours * 3_600_000);
    return at.getTime() > Date.now() ? at : null;
  }

  async startExam(language: CourseLanguage, level: CourseLevel): Promise<ExamSession> {
    const client = await this.db();
    if (client) {
      const { data, error } = await client.rpc('start_exam', {
        p_language_code: language,
        p_level: level,
      });
      if (error) throw error;
      const session = fromServer(data);
      this.upsertExamRecord(session);
      return session;
    }

    const existing = readLocalExam(language, level);
    if (existing && existing.status === 'in_progress') return existing;
    if (!this.hasAccess(language, level)) throw new Error('This level is locked.');
    if (this.retakeAvailableAt(language, level)) throw new Error('The retake waiting time is not over yet.');

    const bank = await loadLevelExamBank(language, level);
    const last = existing;
    const recent = new Set(
      last ? [...last.questions.map((q) => q.id), ...last.passages.map((p) => p.id)] : [],
    );
    const paper = drawPaper(bank, recent);
    const now = new Date();
    const session: ExamSession = {
      attemptId: id(),
      language,
      level,
      version: paper.version,
      status: 'in_progress',
      startedAt: now.toISOString(),
      deadline: new Date(now.getTime() + paper.minutes * 60_000).toISOString(),
      passages: paper.passages,
      questions: paper.questions,
      writing: paper.writing,
      answers: {},
      writingText: '',
      sectionScores: null,
      overall: null,
      writingRubric: null,
      writingFeedback: null,
      evaluatedBy: null,
    };
    writeLocalExam(session);
    this.upsertExamRecord(session);
    return session;
  }

  /** Re-opens the open or latest attempt for a level (after a refresh), without starting one. */
  async resumeExam(language: CourseLanguage, level: CourseLevel): Promise<ExamSession | null> {
    const client = await this.db();
    if (!client) return readLocalExam(language, level);
    const last = this.lastExam(language, level);
    if (!last) return null;
    const { data, error } = await client.rpc('get_exam_attempt', { p_attempt: last.id });
    if (error) throw error;
    return data ? fromServer(data) : null;
  }

  async saveExamAnswer(session: ExamSession, itemId: string, response: ExerciseResponse) {
    const client = await this.db();
    if (client) {
      const { error } = await client.rpc('save_exam_answer', {
        p_attempt: session.attemptId,
        p_item_id: itemId,
        p_response: response,
      });
      if (error) throw error;
    } else {
      writeLocalExam({ ...session, answers: { ...session.answers, [itemId]: response } });
    }
  }

  async saveExamWriting(session: ExamSession, text: string) {
    const client = await this.db();
    if (client) {
      const { error } = await client.rpc('save_exam_writing', {
        p_attempt: session.attemptId,
        p_text: text,
      });
      if (error) throw error;
    } else {
      writeLocalExam({ ...session, writingText: text });
    }
  }

  async submitExam(session: ExamSession): Promise<ExamSession> {
    const client = await this.db();
    let done: ExamSession;
    if (client) {
      const { data, error } = await client.rpc('submit_exam', { p_attempt: session.attemptId });
      if (error) throw error;
      done = fromServer(data);
    } else {
      const deadline = Date.parse(session.deadline) + 120_000;
      // Answers typed after the deadline don't count (they are not saved either).
      const scores = scoreObjectiveSections(
        session,
        Date.now() <= deadline
          ? session.answers
          : (readLocalExam(session.language, session.level)?.answers ?? {}),
      );
      // Writing can't be evaluated on this device: an empty text scores 0, otherwise it waits.
      scores.writing = session.writingText.trim() ? null : 0;
      const outcome = examOutcome(scores, this._rules());
      done = {
        ...session,
        status: outcome.status,
        sectionScores: scores,
        overall: outcome.overall,
      };
      writeLocalExam(done);
    }
    this.upsertExamRecord(done, new Date().toISOString());
    if (client) await this.load();
    return done;
  }

  /** Asks the grade-writing Edge Function for an AI-assisted rubric evaluation. */
  async requestAiEvaluation(session: ExamSession): Promise<ExamSession> {
    const client = await this.db();
    if (!client || !this.aiWritingEvaluation) {
      throw new Error('AI evaluation is not enabled on this installation.');
    }
    const { data, error } = await client.functions.invoke('grade-writing', {
      body: { attemptId: session.attemptId },
    });
    if (error) throw error;
    const done = fromServer(data);
    await this.load();
    return done;
  }

  private upsertExamRecord(s: ExamSession, submittedAt: string | null = null) {
    const rec: ExamRecord = {
      id: s.attemptId,
      language: s.language,
      level: s.level,
      version: s.version,
      status: s.status,
      startedAt: s.startedAt,
      submittedAt: s.status === 'in_progress' ? null : submittedAt,
      sectionScores: s.sectionScores,
      overall: s.overall,
      evaluatedBy: s.evaluatedBy,
    };
    this.patch((d) => ({
      ...d,
      exams: [...d.exams.filter((e) => e.id !== rec.id), rec],
    }));
  }
}

// ---------------------------------------------------------------------------
// Device storage
// ---------------------------------------------------------------------------

function readLocal(): LearningData {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null');
    return parsed && typeof parsed === 'object' ? { ...EMPTY, ...parsed } : structuredClone(EMPTY);
  } catch {
    return structuredClone(EMPTY);
  }
}

function writeLocal(data: LearningData) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Storage full or blocked: progress stays for this visit only.
  }
}

const examKey = (language: string, level: string) => `wollyo.learn.exam.${language}.${level}`;

function readLocalExam(language: string, level: string): ExamSession | null {
  try {
    return JSON.parse(localStorage.getItem(examKey(language, level)) ?? 'null');
  } catch {
    return null;
  }
}

function writeLocalExam(session: ExamSession) {
  try {
    localStorage.setItem(examKey(session.language, session.level), JSON.stringify(session));
  } catch {
    // Not persisted: a refresh would lose unsaved answers.
  }
}

// ---------------------------------------------------------------------------
// Supabase mapping
// ---------------------------------------------------------------------------

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Row = Record<string, any>;

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function fromServer(p: any): ExamSession {
  return {
    attemptId: p.attemptId,
    language: p.language,
    level: p.level,
    version: p.version,
    status: p.status,
    startedAt: p.startedAt,
    deadline: p.deadline,
    passages: p.passages,
    questions: p.questions,
    writing: p.writing,
    answers: p.answers ?? {},
    writingText: p.writingText ?? '',
    sectionScores: p.sectionScores ?? null,
    overall: p.overall ?? null,
    writingRubric: p.writingRubric ?? null,
    writingFeedback: p.writingFeedback ?? null,
    evaluatedBy: p.evaluatedBy ?? null,
  };
}

async function loadRemote(client: SupabaseClient): Promise<LearningData> {
  const since = new Date(Date.now() - 400 * 86_400_000).toISOString().slice(0, 10);
  const [lessons, attempts, units, levels, exams, activity, goal, vocab, reviews, prefs, writings] = await Promise.all([
    client.from('lesson_progress').select('*'),
    client.from('exercise_attempts').select('*').order('created_at', { ascending: false }).limit(MAX_ATTEMPTS),
    client.from('unit_attempts').select('*').order('created_at'),
    client.from('level_enrollments').select('*'),
    client
      .from('exam_attempts')
      .select('id, language_code, level, version, status, started_at, submitted_at, section_scores, overall, evaluated_by'),
    client.from('learning_activity').select('*').gte('day', since),
    client.from('learning_goals').select('*').maybeSingle(),
    client.from('vocab_cards').select('*'),
    client.from('vocab_reviews').select('card_id, grade, reviewed_at').order('reviewed_at', { ascending: false }).limit(2000),
    client.from('course_preferences').select('language_code, gloss_language'),
    client.from('writing_submissions').select('*').order('created_at', { ascending: false }).limit(100),
  ]);
  for (const r of [lessons, attempts, units, levels, exams, activity, vocab, reviews]) if (r.error) throw r.error;

  const data: LearningData = structuredClone(EMPTY);
  for (const r of (lessons.data ?? []) as Row[]) {
    data.lessons[r['lesson_id']] = {
      language: r['language_code'],
      level: r['level'],
      status: r['status'],
      section: r['last_section'],
      quizBest: r['quiz_best'],
      mastered: r['objectives_mastered'] ?? [],
      updatedAt: r['updated_at'],
    };
    const cur = data.current[r['language_code'] as CourseLanguage];
    if (!cur || data.lessons[cur].updatedAt < r['updated_at']) data.current[r['language_code'] as CourseLanguage] = r['lesson_id'];
  }
  data.attempts = ((attempts.data ?? []) as Row[]).reverse().map((r) => ({
    language: r['language_code'],
    level: r['level'],
    contextId: r['context_id'],
    exerciseId: r['exercise_id'],
    skill: r['skill'],
    correct: r['correct'],
    at: r['created_at'],
  }));
  for (const r of (units.data ?? []) as Row[]) {
    const u = (data.units[r['unit_id']] ??= { language: r['language_code'], level: r['level'], attempts: [] });
    u.attempts.push({ score: r['score'], max: r['max_score'], mastered: r['mastered'], at: r['created_at'] });
  }
  for (const r of (levels.data ?? []) as Row[]) {
    const lang = r['language_code'] as CourseLanguage;
    (data.levels[lang] ??= {})[r['level'] as CourseLevel] = {
      status: r['status'],
      source: r['source'],
      at: r['unlocked_at'],
      passedAt: r['passed_at'] ?? undefined,
    };
  }
  data.exams = ((exams.data ?? []) as Row[]).map((r) => ({
    id: r['id'],
    language: r['language_code'],
    level: r['level'],
    version: r['version'],
    status: r['status'],
    startedAt: r['started_at'],
    submittedAt: r['submitted_at'],
    sectionScores: r['section_scores'],
    overall: r['overall'],
    evaluatedBy: r['evaluated_by'],
  }));
  for (const r of (activity.data ?? []) as Row[]) {
    (data.activity[r['day']] ??= {})[r['language_code'] as CourseLanguage] = r['seconds'];
  }
  if (goal.data) data.goal = { dailyMinutes: goal.data['daily_minutes'], text: goal.data['goal_text'] };
  data.vocab = ((vocab.data ?? []) as Row[]).map((r) => ({
    id: r['id'],
    language: r['language_code'],
    term: r['term'],
    translation: r['translation'],
    example: r['example'],
    lessonId: r['lesson_id'],
    flag: r['flag'],
    srs: {
      ease: Number(r['ease']),
      intervalDays: r['interval_days'],
      repetitions: r['repetitions'],
      lapses: r['lapses'],
      dueAt: r['due_at'],
    },
  }));
  data.vocabReviews = ((reviews.data ?? []) as Row[]).reverse().map((r) => ({
    cardId: r['card_id'],
    grade: r['grade'],
    at: r['reviewed_at'],
  }));
  for (const r of (prefs.data ?? []) as Row[]) {
    data.prefs[r['language_code'] as CourseLanguage] = { gloss: r['gloss_language'] };
  }
  data.writings = ((writings.data ?? []) as Row[]).reverse().map((r) => ({
    id: r['id'],
    language: r['language_code'],
    targetLevel: r['target_level'],
    promptId: r['prompt_id'],
    text: r['body'],
    words: r['words'],
    issues: r['issues'],
    indicativeLevel: r['indicative_level'],
    aiLevel: r['ai_level'],
    at: r['created_at'],
  }));
  return data;
}
