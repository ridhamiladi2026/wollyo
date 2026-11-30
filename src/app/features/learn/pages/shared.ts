import { effect, signal, type Signal } from '@angular/core';
import type { Course, CourseLanguage, Lesson } from '../../../shared/models';
import { SAMPLE_LANGUAGES } from '../../../shared/data/sample-languages';
import { courseLessons, futureTracks, isCourseLanguage, loadCourse, type LessonLocation } from '../data';

export const languageName = (code: string) =>
  SAMPLE_LANGUAGES.find((l) => l.code === code)?.name ?? code;
export const nativeName = (code: string) =>
  SAMPLE_LANGUAGES.find((l) => l.code === code)?.nativeName ?? code;

/** Loads the course for a route's `lang` param; null while loading or for unknown languages. */
export function courseFor(lang: Signal<string>) {
  const course = signal<Course | null>(null);
  const missing = signal(false);
  effect(() => {
    const code = lang();
    course.set(null);
    missing.set(!isCourseLanguage(code));
    if (isCourseLanguage(code)) void loadCourse(code).then((c) => course.set(c));
  });
  return { course, missing };
}

/** Finds a lesson in the course or in the language's career tracks. */
export function findLesson(course: Course, lessonId: string): LessonLocation | null {
  const inCourse = courseLessons(course).find((l) => l.lesson.id === lessonId);
  if (inCourse) return inCourse;
  for (const track of futureTracks(course.language)) {
    const lesson = track.lessons.find((l) => l.id === lessonId);
    if (lesson) {
      return {
        lesson,
        level: lesson.level,
        moduleTitle: `Learn for your future · ${track.title}`,
        unit: { id: track.id, title: track.title, lessons: track.lessons, assessment: [] },
      };
    }
  }
  return null;
}

/** Career-track lessons are open to everyone (they're outside the level sequence). */
export const isFutureLesson = (l: Lesson) => l.id.includes('-future-');

export const asLanguage = (code: string) => code as CourseLanguage;
