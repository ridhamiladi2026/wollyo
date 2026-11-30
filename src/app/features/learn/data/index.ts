import type {
  Course,
  CourseLanguage,
  CourseLevel,
  Lesson,
  LevelExamBank,
  Unit,
} from '../../../shared/models';
import { COURSE_LANGUAGES } from '../../../shared/models';
import { loadExamBank as loadPlacementItems } from '../../../shared/data/placement';
import { mergePlacementItems } from '../engine/exam-paper';
import { buildCourse } from './build';

/** Authored units, one chunk per language. Add a language here to add a course. */
const UNITS: Record<CourseLanguage, () => Promise<Record<string, Unit[]>>> = {
  en: () => import('./en/a1').then((m) => m.EN_A1_UNITS),
  fr: () => import('./fr/a1').then((m) => m.FR_A1_UNITS),
  de: () => import('./de/a1').then((m) => m.DE_A1_UNITS),
  es: () => import('./es/a1').then((m) => m.ES_A1_UNITS),
};

export const isCourseLanguage = (code: string): code is CourseLanguage =>
  (COURSE_LANGUAGES as readonly string[]).includes(code);

const cache = new Map<CourseLanguage, Promise<Course>>();

export function loadCourse(language: CourseLanguage): Promise<Course> {
  let course = cache.get(language);
  if (!course) {
    course = UNITS[language]().then((units) => buildCourse(language, units));
    cache.set(language, course);
  }
  return course;
}

export interface LessonLocation {
  lesson: Lesson;
  unit: Unit;
  moduleTitle: string;
  level: CourseLevel;
}

/** Every authored lesson of a course, in curriculum order. */
export function courseLessons(course: Course): LessonLocation[] {
  return course.levels.flatMap((l) =>
    l.modules.flatMap((m) =>
      m.units.flatMap((unit) =>
        unit.lessons.map((lesson) => ({ lesson, unit, moduleTitle: m.title, level: l.level })),
      ),
    ),
  );
}

export function courseUnits(course: Course): { unit: Unit; level: CourseLevel }[] {
  return course.levels.flatMap((l) =>
    l.modules.flatMap((m) => m.units.map((unit) => ({ unit, level: l.level }))),
  );
}

/** Level exam bank: authored passages and items + placement items calibrated for the level. */
export async function loadLevelExamBank(
  language: CourseLanguage,
  level: CourseLevel,
): Promise<LevelExamBank> {
  const [{ authoredExamBank }, placement] = await Promise.all([
    import('./exams'),
    loadPlacementItems(language),
  ]);
  return mergePlacementItems(authoredExamBank(language, level), placement);
}

export { futureTracks } from './future';
export { LEVEL_INFO } from './outline';
