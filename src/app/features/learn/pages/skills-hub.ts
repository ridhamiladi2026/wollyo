import { ChangeDetectionStrategy, Component, computed, effect, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Flag } from '../../../shared/components/flag/flag';
import { Icon, type IconName } from '../../../shared/components/icon/icon';
import type { CourseLanguage, CourseLevel, PracticeSkill, SkillSet } from '../../../shared/models';
import { COURSE_LANGUAGES, COURSE_LEVELS } from '../../../shared/models';
import { loadSkillSets } from '../data/skills';
import { LearningService } from '../services/learning.service';
import { PRACTICE_PROMPTS } from '../writing/practice-prompts';
import { languageName } from './shared';

const SKILLS: { key: PracticeSkill; label: string; icon: IconName; text: string }[] = [
  { key: 'listening', label: 'Listening', icon: 'volume', text: 'Recordings with notes to complete, pictures to choose and questions.' },
  { key: 'reading', label: 'Reading', icon: 'book', text: 'Real-life texts: true / false / not given, matching and summaries.' },
  { key: 'writing', label: 'Writing', icon: 'file-text', text: 'Chat-style practice and writing tasks, corrected with a better version.' },
  { key: 'speaking', label: 'Speaking', icon: 'mic', text: 'Questions and pictures to talk about. Record yourself and compare.' },
];

/** Skills practice, organised like an exam-prep site: one tab per skill, sets by level. */
@Component({
  selector: 'app-skills-hub',
  imports: [RouterLink, Icon, Flag],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <header class="flex flex-wrap items-end gap-3">
      <div class="flex-1">
        <p class="eyebrow">Skills practice</p>
        <h1 class="mt-1 text-2xl font-semibold tracking-tight">Listening, reading, writing and speaking</h1>
        <p class="mt-1 text-sm text-mist-400">Practise each skill on its own, at your level, with instant feedback.</p>
      </div>
      <label class="flex items-center gap-2 text-sm text-mist-400">
        Language
        <select class="field-input w-auto min-w-32 py-1.5" aria-label="Language" (change)="language.set($any($event.target).value)">
          @for (l of languages; track l) { <option [value]="l" [selected]="l === language()">{{ name(l) }}</option> }
        </select>
      </label>
    </header>

    <div class="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4" role="tablist" aria-label="Skills">
      @for (s of skills; track s.key) {
        <button type="button" role="tab" class="surface-interactive p-5 text-left" [attr.aria-selected]="skill() === s.key"
          [class.border-aurora-400]="skill() === s.key" (click)="skill.set(s.key)">
          <app-icon [name]="s.icon" [size]="22" class="text-aurora-300" />
          <p class="mt-3 font-semibold text-white">{{ s.label }}</p>
          <p class="mt-1 text-xs text-mist-400">{{ s.text }}</p>
          @if (s.key === 'listening' || s.key === 'reading') {
            <p class="mt-2 text-xs text-mist-500">{{ done(s.key) }} / {{ count(s.key) }} sets done</p>
          } @else if (s.key === 'speaking') {
            <p class="mt-2 text-xs text-mist-500">{{ count(s.key) }} sets · not scored</p>
          }
        </button>
      }
    </div>

    @if (skill() === 'writing') {
      <section class="mt-6 grid gap-4 md:grid-cols-2">
        <a routerLink="/dashboard/learn/write" class="surface-interactive block p-6">
          <app-icon name="message" [size]="22" class="text-aurora-300" />
          <p class="mt-3 font-semibold text-white">Writing chat</p>
          <p class="mt-1 text-sm text-mist-400">Answer questions on a topic. Every message is corrected and rewritten in a better version.</p>
        </a>
        <a [routerLink]="['/dashboard/learn', language(), 'writing']" class="surface-interactive block p-6">
          <app-icon name="file-text" [size]="22" class="text-aurora-300" />
          <p class="mt-3 font-semibold text-white">Writing coach</p>
          <p class="mt-1 text-sm text-mist-400">{{ writingTasks() }} longer tasks (emails, stories, essays) with corrections and a writing level.</p>
        </a>
      </section>
    } @else {
      @for (level of levels; track level) {
        @let list = setsAt(level);
        @if (list.length) {
          <h2 class="mt-8 flex items-center gap-2 font-sans text-base font-semibold">
            {{ level }}
            @if (level === current()) { <span class="chip text-aurora-300">Your level</span> }
            @if (locked(level)) { <span class="chip"><app-icon name="lock" [size]="12" /> Unlocks when you reach {{ level }}</span> }
          </h2>
          <ul class="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            @for (set of list; track set.id) {
              <li [class.opacity-50]="locked(level)" [class.pointer-events-none]="locked(level)">
                <a [routerLink]="['/dashboard/learn', 'skills', language(), set.id]" class="surface-interactive flex h-full flex-col p-5" [attr.aria-disabled]="locked(level) || null" [attr.tabindex]="locked(level) ? -1 : null">
                  <span class="flex items-center gap-2 text-xs text-mist-500"><app-flag [language]="language()" [width]="16" /> {{ set.questions.length }} {{ skill() === 'speaking' ? 'tasks' : 'questions' }} · {{ set.minutes }} min</span>
                  <span class="mt-2 font-semibold text-white" [attr.lang]="language()">{{ set.title }}</span>
                  <span class="mt-1 flex-1 text-xs text-mist-400">{{ set.instructions }}</span>
                  @if (best(set.id); as b) {
                    <span class="mt-3 text-xs font-semibold" [class]="b >= 80 ? 'text-aurora-300' : 'text-ember-400'">Best: {{ b }}%</span>
                  }
                </a>
              </li>
            }
          </ul>
        }
      }
      @if (!count(skill())) {
        <p class="surface mt-6 p-6 text-sm text-mist-400">Practice sets for this skill are being written.</p>
      }
      <p class="mt-6 text-xs text-mist-500">New sets are added regularly. B1–C1 sets are in preparation.</p>
    }
  `,
})
export class SkillsHub {
  private readonly learning = inject(LearningService);

  protected readonly skills = SKILLS;
  protected readonly languages = COURSE_LANGUAGES;
  protected readonly levels = COURSE_LEVELS;
  protected readonly name = languageName;

  protected readonly language = signal<CourseLanguage>(this.defaultLanguage());
  protected readonly skill = signal<PracticeSkill>('listening');
  protected readonly sets = signal<SkillSet[]>([]);
  protected readonly current = computed(() => {
    this.learning.data();
    return this.learning.currentLevel(this.language());
  });
  protected readonly writingTasks = computed(() => PRACTICE_PROMPTS.length);

  constructor() {
    effect(() => {
      const lang = this.language();
      void loadSkillSets(lang).then((s) => this.sets.set(s));
    });
  }

  private defaultLanguage(): CourseLanguage {
    const recent = Object.values(this.learning.data().lessons).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))[0];
    return recent?.language ?? 'en';
  }

  protected setsAt(level: CourseLevel) {
    return this.sets().filter((s) => s.skill === this.skill() && s.level === level);
  }

  protected count(skill: PracticeSkill) {
    return this.sets().filter((s) => s.skill === skill).length;
  }

  /** A set is done once every question has been answered at least once. */
  protected done(skill: PracticeSkill) {
    const attempts = this.learning.data().attempts;
    return this.sets()
      .filter((s) => s.skill === skill)
      .filter((s) => s.questions.every((q) => attempts.some((a) => a.contextId === s.id && a.exerciseId === q.id))).length;
  }

  protected best(setId: string): number | null {
    const a = this.learning.data().units[setId]?.attempts ?? [];
    return a.length ? Math.max(...a.map((x) => Math.round((x.score / x.max) * 100))) : null;
  }

  protected locked(level: CourseLevel): boolean {
    this.learning.data();
    return !this.learning.hasAccess(this.language(), level);
  }
}
