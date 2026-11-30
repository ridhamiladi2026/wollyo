import type { CourseLanguage, SkillSet } from '../../../../shared/models';

/** Skills practice sets, one chunk per language. */
const SETS: Record<CourseLanguage, () => Promise<SkillSet[]>> = {
  en: () => import('./en').then((m) => m.EN_SKILLS),
  fr: () => import('./fr').then((m) => m.FR_SKILLS),
  de: () => import('./de').then((m) => m.DE_SKILLS),
  es: () => import('./es').then((m) => m.ES_SKILLS),
};

export function loadSkillSets(language: CourseLanguage): Promise<SkillSet[]> {
  return SETS[language]();
}
