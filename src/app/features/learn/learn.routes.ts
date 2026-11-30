import { Routes } from '@angular/router';

/** Language courses (inside the member area; inputs come from route params). */
export const LEARN_ROUTES: Routes = [
  {
    path: '',
    title: 'Language learning',
    data: { heading: 'Language learning' },
    loadComponent: () => import('./pages/learn-home').then((m) => m.LearnHome),
  },
  // Static paths first: ':lang' would otherwise match them.
  {
    path: 'write',
    title: 'Writing practice',
    data: { heading: 'Writing practice' },
    loadComponent: () => import('./pages/writing-chat').then((m) => m.WritingChat),
  },
  {
    path: 'skills',
    title: 'Skills practice',
    data: { heading: 'Skills practice' },
    loadComponent: () => import('./pages/skills-hub').then((m) => m.SkillsHub),
  },
  {
    path: 'skills/:lang/:setId',
    title: 'Practice set',
    data: { heading: 'Skills practice' },
    loadComponent: () => import('./pages/skill-set').then((m) => m.SkillSetPage),
  },
  {
    path: ':lang',
    title: 'Course',
    data: { heading: 'Course' },
    loadComponent: () => import('./pages/course-map').then((m) => m.CourseMap),
  },
  {
    path: ':lang/lesson/:lessonId',
    title: 'Lesson',
    data: { heading: 'Lesson' },
    loadComponent: () => import('./pages/lesson-player').then((m) => m.LessonPlayer),
  },
  {
    path: ':lang/unit/:unitId',
    title: 'Unit assessment',
    data: { heading: 'Unit assessment' },
    loadComponent: () => import('./pages/unit-assessment').then((m) => m.UnitAssessment),
  },
  {
    path: ':lang/exam/:level',
    title: 'Level exam',
    data: { heading: 'Level exam' },
    loadComponent: () => import('./pages/level-exam').then((m) => m.LevelExam),
  },
  {
    path: ':lang/writing',
    title: 'Writing coach',
    data: { heading: 'Writing coach' },
    loadComponent: () => import('./pages/writing-coach').then((m) => m.WritingCoach),
  },
  {
    path: ':lang/vocabulary',
    title: 'Vocabulary trainer',
    data: { heading: 'Vocabulary trainer' },
    loadComponent: () => import('./pages/vocab-trainer').then((m) => m.VocabTrainer),
  },
  {
    path: ':lang/report/:level',
    title: 'Course completion record',
    data: { heading: 'Course completion record' },
    loadComponent: () => import('./pages/completion-report').then((m) => m.CompletionReport),
  },
];
