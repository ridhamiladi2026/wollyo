import type { Course, CourseLanguage } from '../../../shared/models';
import { courseLessons, courseUnits, type LessonLocation } from '../data';
import type { LearningData } from '../services/learning.service';
import { isDue } from './srs';

const DAY = 86_400_000;
const dayKey = (t: number) => new Date(t).toISOString().slice(0, 10);

/** Seconds learned on a day, all languages or one. */
export function secondsOn(data: LearningData, day: string, language?: CourseLanguage): number {
  const rec = data.activity[day] ?? {};
  return language ? (rec[language] ?? 0) : Object.values(rec).reduce((a, b) => a + (b ?? 0), 0);
}

export function totalSeconds(data: LearningData, language?: CourseLanguage): number {
  return Object.keys(data.activity).reduce((sum, d) => sum + secondsOn(data, d, language), 0);
}

/**
 * Consecutive days with at least one minute of learning, ending today (or yesterday, so the
 * streak isn't shown as lost before the learner has had a chance to study today).
 */
export function streak(data: LearningData, now = Date.now(), language?: CourseLanguage): number {
  const active = (t: number) => secondsOn(data, dayKey(t), language) >= 60;
  let t = active(now) ? now : now - DAY;
  let days = 0;
  while (active(t)) {
    days++;
    t -= DAY;
  }
  return days;
}

export interface CourseStats {
  total: number;
  completed: number;
  percent: number;
  /** Next lesson to open: the one in progress, else the first not completed. */
  next: LessonLocation | null;
  /** Section index to resume in `next`. */
  resumeSection: number;
}

export function courseStats(course: Course, data: LearningData): CourseStats {
  const lessons = courseLessons(course);
  const completed = lessons.filter((l) => data.lessons[l.lesson.id]?.status === 'completed').length;
  const currentId = data.current[course.language];
  const inProgress = lessons.find(
    (l) => l.lesson.id === currentId && data.lessons[l.lesson.id]?.status !== 'completed',
  );
  const next =
    inProgress ?? lessons.find((l) => data.lessons[l.lesson.id]?.status !== 'completed') ?? null;
  return {
    total: lessons.length,
    completed,
    percent: lessons.length ? Math.round((completed / lessons.length) * 100) : 0,
    next,
    resumeSection: next ? (data.lessons[next.lesson.id]?.section ?? 0) : 0,
  };
}

export interface Recommendation {
  location: LessonLocation;
  reason: string;
  mistakes: number;
}

/**
 * Lessons to revisit, from recorded mistakes in the last 30 days (exercises answered wrong
 * and not answered right since), then from unit assessments that are not mastered yet.
 */
export function recommendations(course: Course, data: LearningData, now = Date.now()): Recommendation[] {
  const lessons = courseLessons(course);
  const byId = new Map(lessons.map((l) => [l.lesson.id, l]));
  const since = now - 30 * DAY;
  const lastResult = new Map<string, { correct: boolean; contextId: string }>();
  for (const a of data.attempts) {
    if (a.language !== course.language || Date.parse(a.at) < since) continue;
    lastResult.set(`${a.contextId}/${a.exerciseId}`, { correct: a.correct, contextId: a.contextId });
  }
  const mistakes = new Map<string, number>();
  for (const r of lastResult.values()) {
    if (!r.correct) mistakes.set(r.contextId, (mistakes.get(r.contextId) ?? 0) + 1);
  }
  const out: Recommendation[] = [];
  for (const [contextId, n] of [...mistakes].sort((a, b) => b[1] - a[1])) {
    const loc = byId.get(contextId);
    if (loc) out.push({ location: loc, mistakes: n, reason: `${n} exercise${n > 1 ? 's' : ''} still to get right` });
  }
  for (const { unit } of courseUnits(course)) {
    const rec = data.units[unit.id];
    if (!rec?.attempts.length || rec.attempts.some((a) => a.mastered)) continue;
    const loc = byId.get(unit.lessons[0].id);
    if (loc && !out.some((o) => o.location.lesson.id === loc.lesson.id)) {
      out.push({ location: loc, mistakes: 0, reason: `Unit “${unit.title}” not mastered yet` });
    }
  }
  return out.slice(0, 4);
}

export interface RevisionItem {
  kind: 'vocab' | 'quiz' | 'unit';
  label: string;
  link: string[];
}

/** Revision activities due now. */
export function revisionDue(course: Course, data: LearningData, now = new Date()): RevisionItem[] {
  const items: RevisionItem[] = [];
  const due = data.vocab.filter((c) => c.language === course.language && isDue(c.srs, now)).length;
  if (due) {
    items.push({
      kind: 'vocab',
      label: `${due} word${due > 1 ? 's' : ''} to review`,
      link: ['/dashboard/learn', course.language, 'vocabulary'],
    });
  }
  for (const l of courseLessons(course)) {
    const s = data.lessons[l.lesson.id];
    if (s?.status === 'completed' && (s.quizBest ?? 0) < 80) {
      items.push({
        kind: 'quiz',
        label: `Retake the quiz: ${l.lesson.title}`,
        link: ['/dashboard/learn', course.language, 'lesson', l.lesson.id],
      });
    }
  }
  for (const { unit } of courseUnits(course)) {
    const done = unit.lessons.every((le) => data.lessons[le.id]?.status === 'completed');
    if (done && !data.units[unit.id]?.attempts.some((a) => a.mastered)) {
      items.push({
        kind: 'unit',
        label: `Unit test: ${unit.title}`,
        link: ['/dashboard/learn', course.language, 'unit', unit.id],
      });
    }
  }
  return items.slice(0, 5);
}

/** Formats seconds as "1 h 05 min" / "12 min". */
export function formatDuration(seconds: number): string {
  const m = Math.floor(seconds / 60);
  if (m < 60) return `${m} min`;
  return `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')} min`;
}
