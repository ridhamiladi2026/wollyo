import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  OnInit,
  signal,
} from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../core/auth/auth.service';
import { PlacementResultsService } from '../../../core/services/placement-results.service';
import { Flag } from '../../../shared/components/flag/flag';
import { Icon } from '../../../shared/components/icon/icon';
import type { Course, CourseLanguage } from '../../../shared/models';
import { COURSE_LANGUAGES, EXAM_SECTION_LABELS, EXAM_SECTIONS } from '../../../shared/models';
import { courseLessons, futureTracks, loadCourse } from '../data';
import {
  courseStats,
  formatDuration,
  recommendations,
  revisionDue,
  secondsOn,
  streak,
  totalSeconds,
} from '../engine/progress';
import { LearningService, today } from '../services/learning.service';
import { languageName, nativeName } from './shared';
import { ModeNotice } from '../ui/mode-notice';

@Component({
  selector: 'app-learn-home',
  imports: [RouterLink, ReactiveFormsModule, Icon, Flag, ModeNotice],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <header class="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
      <div>
        <p class="eyebrow">Language learning · A1 to C1</p>
        <h1 class="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">
          Welcome{{ hasActivity() ? ' back' : '' }}, {{ firstName() }}
        </h1>
        @if (learning.data().goal.text && !editingGoal()) {
          <p class="mt-1 text-mist-400">Your goal: <span class="text-white">{{ learning.data().goal.text }}</span></p>
        }
      </div>
      @if (continueTarget(); as c) {
        <a class="btn-primary btn-lg" [routerLink]="['/dashboard/learn', c.language, 'lesson', c.lessonId]">
          <app-icon name="play" [size]="18" /> Continue learning
          <span class="hidden font-normal opacity-80 sm:inline">· {{ c.title }}</span>
        </a>
      }
    </header>

    <app-mode-notice class="mt-6" />

    <!-- Daily stats -->
    <section class="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4" aria-label="Your learning today">
      <div class="surface p-5">
        <p class="text-xs text-mist-500">Today</p>
        <p class="mt-1 font-display text-2xl font-semibold text-white">
          {{ todayMinutes() }}<span class="text-base text-mist-400"> / {{ learning.data().goal.dailyMinutes }} min</span>
        </p>
        <div class="mt-3 h-1.5 rounded-full bg-white/10" role="progressbar" aria-label="Daily goal"
          [attr.aria-valuenow]="goalPct()" aria-valuemin="0" aria-valuemax="100">
          <div class="h-full rounded-full bg-aurora-400 transition-all" [style.width.%]="goalPct()"></div>
        </div>
        <button type="button" class="mt-3 text-xs font-semibold text-aurora-300 hover:underline" (click)="editingGoal.set(!editingGoal())">
          {{ editingGoal() ? 'Close' : 'Change my goal' }}
        </button>
      </div>
      <div class="surface p-5">
        <p class="text-xs text-mist-500">Streak</p>
        <p class="mt-1 flex items-center gap-2 font-display text-2xl font-semibold text-white">
          <app-icon name="flame" [size]="20" class="text-ember-400" /> {{ streakDays() }} day{{ streakDays() === 1 ? '' : 's' }}
        </p>
        <p class="mt-2 text-xs text-mist-500">At least 1 minute of learning a day.</p>
      </div>
      <div class="surface p-5">
        <p class="text-xs text-mist-500">Total learning time</p>
        <p class="mt-1 font-display text-2xl font-semibold text-white">{{ totalTime() }}</p>
        <p class="mt-2 text-xs text-mist-500">Measured while you study (pauses when you leave the page).</p>
      </div>
      <div class="surface p-5">
        <p class="text-xs text-mist-500">Words saved</p>
        <p class="mt-1 font-display text-2xl font-semibold text-white">{{ learning.data().vocab.length }}</p>
        <p class="mt-2 text-xs text-mist-500">{{ dueWords() }} due for review</p>
      </div>
    </section>

    @if (editingGoal()) {
      <form class="surface mt-3 grid gap-4 p-5 sm:grid-cols-[1fr_200px_auto] sm:items-end" [formGroup]="goalForm" (ngSubmit)="saveGoal()">
        <div>
          <label class="field-label" for="goal-text">My learning goal</label>
          <input id="goal-text" class="field-input" formControlName="text" maxlength="200"
            placeholder="e.g. Reach B2 in German for a master’s in Munich" />
        </div>
        <div>
          <label class="field-label" for="goal-min">Daily minutes</label>
          <select id="goal-min" class="field-input" formControlName="dailyMinutes">
            @for (m of [5, 10, 15, 20, 30, 45, 60]; track m) {
              <option [ngValue]="m">{{ m }} min</option>
            }
          </select>
        </div>
        <button class="btn-primary" type="submit">Save</button>
      </form>
    }

    <!-- Language cards -->
    <section class="mt-10" aria-labelledby="courses-h">
      <h2 id="courses-h" class="font-sans text-base font-semibold">Your courses</h2>
      <ul class="mt-4 grid gap-4 md:grid-cols-2">
        @for (row of rows(); track row.code) {
          <li class="surface flex flex-col p-6">
            <div class="flex items-start justify-between gap-3">
              <div class="flex items-center gap-3">
                <app-flag [language]="row.code" [width]="36" />
                <div>
                  <p class="font-display text-xl font-semibold text-white" [attr.lang]="row.code">{{ row.native }}</p>
                  <p class="text-sm text-mist-500">{{ row.name }}</p>
                </div>
              </div>
              <span class="chip">Level {{ row.level }}</span>
            </div>
            @if (row.started) {
              <div class="mt-5 h-1.5 rounded-full bg-white/10" role="progressbar" [attr.aria-label]="row.name + ' progress'"
                [attr.aria-valuenow]="row.percent" aria-valuemin="0" aria-valuemax="100">
                <div class="h-full rounded-full bg-aurora-400" [style.width.%]="row.percent"></div>
              </div>
              <p class="mt-2 flex flex-wrap justify-between gap-2 text-sm text-mist-400">
                <span>{{ row.percent }}% of available lessons</span>
                <span>{{ row.completed }} done · {{ row.remaining }} to go</span>
              </p>
              @if (row.nextTitle) {
                <p class="mt-3 text-sm text-mist-300">Next: <span class="text-white">{{ row.nextTitle }}</span></p>
              }
              <p class="mt-1 text-xs text-mist-500">{{ row.time }} learned · {{ row.streak }}-day streak</p>
            } @else {
              <p class="mt-4 text-sm text-mist-400">Not started yet. Choose your translation language and start at A1 or at your level-test result.</p>
            }
            <div class="mt-5 flex flex-wrap gap-2 pt-1">
              @if (row.nextId) {
                <a class="btn-primary btn-sm" [routerLink]="['/dashboard/learn', row.code, 'lesson', row.nextId]">
                  {{ row.started ? 'Continue' : 'Start A1' }}
                </a>
              }
              @if (!row.setUp) {
                <a class="btn-primary btn-sm" [routerLink]="['/dashboard/learn', row.code]">Start this course</a>
              }
              <a class="btn-secondary btn-sm" [routerLink]="['/dashboard/learn', row.code]">Course map</a>
              <a class="btn-ghost btn-sm" [routerLink]="['/dashboard/learn', row.code, 'writing']">Writing coach</a>
              <a class="btn-ghost btn-sm" [routerLink]="['/dashboard/learn', row.code, 'vocabulary']">Vocabulary</a>
            </div>
          </li>
        }
      </ul>
    </section>

    <div class="mt-10 grid gap-6 lg:grid-cols-2">
      <!-- Revision -->
      <section class="surface p-6" aria-labelledby="rev-h">
        <h2 id="rev-h" class="flex items-center gap-2 font-sans text-base font-semibold">
          <app-icon name="repeat" [size]="18" /> Revision due
        </h2>
        @if (revision().length) {
          <ul class="mt-4 space-y-2">
            @for (r of revision(); track r.label) {
              <li>
                <a [routerLink]="r.link" class="flex items-center gap-3 rounded-xl border border-white/[0.07] px-4 py-3 text-sm hover:border-white/20">
                  <app-flag [language]="r.language" [width]="18" />
                  <span class="flex-1 text-mist-100">{{ r.label }}</span>
                  <app-icon name="chevron-right" [size]="16" />
                </a>
              </li>
            }
          </ul>
        } @else {
          <p class="mt-3 text-sm text-mist-400">Nothing due. Revision appears here when words are due or a quiz needs another try.</p>
        }
      </section>

      <!-- Recommendations -->
      <section class="surface p-6" aria-labelledby="reco-h">
        <h2 id="reco-h" class="flex items-center gap-2 font-sans text-base font-semibold">
          <app-icon name="target" [size]="18" /> Recommended from your mistakes
        </h2>
        @if (recos().length) {
          <ul class="mt-4 space-y-2">
            @for (r of recos(); track r.id) {
              <li>
                <a [routerLink]="['/dashboard/learn', r.language, 'lesson', r.id]" class="block rounded-xl border border-white/[0.07] px-4 py-3 text-sm hover:border-white/20">
                  <span class="flex items-center gap-2 text-white"><app-flag [language]="r.language" [width]="18" /> {{ r.title }}</span>
                  <span class="mt-0.5 block text-xs text-mist-500">{{ r.reason }}</span>
                </a>
              </li>
            }
          </ul>
        } @else {
          <p class="mt-3 text-sm text-mist-400">No weak areas recorded yet. Exercises you get wrong will bring their lesson here.</p>
        }
      </section>

      <!-- Recent results -->
      <section class="surface p-6" aria-labelledby="res-h">
        <h2 id="res-h" class="flex items-center gap-2 font-sans text-base font-semibold">
          <app-icon name="chart" [size]="18" /> Recent quiz results
        </h2>
        @if (results().length) {
          <ul class="mt-4 divide-y divide-white/[0.06] text-sm">
            @for (r of results(); track r.key) {
              <li class="flex items-center gap-3 py-2.5">
                <app-flag [language]="r.language" [width]="18" />
                <span class="flex-1 text-mist-100">{{ r.label }}</span>
                <span class="font-semibold" [class]="r.pct >= 80 ? 'text-aurora-300' : 'text-ember-400'">{{ r.pct }}%</span>
              </li>
            }
          </ul>
        } @else {
          <p class="mt-3 text-sm text-mist-400">Lesson quizzes and unit tests you complete will show here.</p>
        }
      </section>

      <!-- Exams -->
      <section class="surface p-6" aria-labelledby="exam-h">
        <h2 id="exam-h" class="flex items-center gap-2 font-sans text-base font-semibold">
          <app-icon name="award" [size]="18" /> Level exams
        </h2>
        <ul class="mt-4 space-y-2 text-sm">
          @for (e of exams(); track e.language) {
            <li class="flex flex-wrap items-center gap-3 rounded-xl border border-white/[0.07] px-4 py-3">
              <app-flag [language]="e.language" [width]="18" />
              <span class="flex-1 text-mist-100">{{ e.name }} {{ e.level }} exam</span>
              <span class="text-xs text-mist-500">{{ e.status }}</span>
              <a class="btn-secondary btn-sm" [routerLink]="['/dashboard/learn', e.language, 'exam', e.level]">Details</a>
            </li>
          } @empty {
            <li class="text-mist-400">Start a course to see when its level exam is available.</li>
          }
        </ul>
        @if (history().length) {
          <h3 class="mt-5 text-xs font-semibold uppercase tracking-wide text-mist-500">History</h3>
          <ul class="mt-2 divide-y divide-white/[0.06] text-sm">
            @for (h of history(); track h.id) {
              <li class="flex flex-wrap items-center gap-2 py-2">
                <span class="text-mist-100">{{ h.name }} {{ h.level }}</span>
                <span class="text-xs text-mist-500">{{ h.date }}</span>
                <span class="ml-auto text-xs font-semibold" [class]="h.status === 'passed' ? 'text-aurora-300' : h.status === 'failed' ? 'text-rose-300' : 'text-ember-400'">
                  {{ h.label }}
                </span>
              </li>
            }
          </ul>
        }
      </section>
    </div>

    <!-- Learn for your future -->
    <section class="mt-10" aria-labelledby="future-h">
      <div class="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 id="future-h" class="font-sans text-base font-semibold">Learn for your future</h2>
          <p class="mt-1 text-sm text-mist-400">Language for interviews, CVs, the workplace, university and relocation.</p>
        </div>
        <div class="flex gap-1" role="tablist" aria-label="Language">
          @for (code of languages; track code) {
            <button type="button" role="tab" class="chip" [attr.aria-selected]="futureLang() === code"
              [class.border-aurora-400]="futureLang() === code" (click)="futureLang.set(code)">
              <app-flag [language]="code" [width]="16" /> {{ name(code) }}
            </button>
          }
        </div>
      </div>
      <ul class="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        @for (t of tracks(); track t.id) {
          <li class="surface flex flex-col p-5">
            <app-icon [name]="t.icon" [size]="22" class="text-aurora-300" />
            <p class="mt-3 font-semibold text-white">{{ t.title }}</p>
            <p class="mt-1 flex-1 text-xs text-mist-400">{{ t.description }}</p>
            <p class="mt-3 text-xs text-mist-500">Recommended from {{ t.recommendedLevel }}</p>
            @if (t.lessons.length) {
              <a class="btn-secondary btn-sm mt-3" [routerLink]="['/dashboard/learn', futureLang(), 'lesson', t.lessons[0].id]">Open lesson</a>
            } @else {
              <span class="chip mt-3 self-start">In preparation</span>
            }
          </li>
        }
      </ul>
    </section>
  `,
})
export class LearnHome implements OnInit {
  protected readonly learning = inject(LearningService);
  private readonly auth = inject(AuthService);
  private readonly placements = inject(PlacementResultsService);
  private readonly fb = inject(FormBuilder);

  protected readonly languages = COURSE_LANGUAGES;
  protected readonly courses = signal<Course[]>([]);
  protected readonly editingGoal = signal(false);
  protected readonly futureLang = signal<CourseLanguage>('en');
  protected readonly name = languageName;

  protected readonly goalForm = this.fb.nonNullable.group({
    text: [this.learning.data().goal.text, Validators.maxLength(200)],
    dailyMinutes: [this.learning.data().goal.dailyMinutes],
  });

  protected readonly firstName = computed(() => {
    const meta = this.auth.user()?.user_metadata as { full_name?: string } | undefined;
    return meta?.full_name?.split(' ')[0] || 'there';
  });

  protected readonly hasActivity = computed(() => Object.keys(this.learning.data().lessons).length > 0);
  protected readonly todayMinutes = computed(() => Math.floor(secondsOn(this.learning.data(), today()) / 60));
  protected readonly goalPct = computed(() =>
    Math.min(100, Math.round((this.todayMinutes() / this.learning.data().goal.dailyMinutes) * 100)),
  );
  protected readonly streakDays = computed(() => streak(this.learning.data()));
  protected readonly totalTime = computed(() => formatDuration(totalSeconds(this.learning.data())));
  protected readonly dueWords = computed(
    () => this.learning.data().vocab.filter((c) => Date.parse(c.srs.dueAt) <= Date.now()).length,
  );

  protected readonly rows = computed(() => {
    const data = this.learning.data();
    return this.courses().map((course) => {
      const code = course.language;
      const stats = courseStats(course, data);
      return {
        code,
        name: languageName(code),
        native: nativeName(code),
        level: this.learning.currentLevel(code),
        started: Object.values(data.lessons).some((l) => l.language === code),
        percent: stats.percent,
        completed: stats.completed,
        remaining: stats.total - stats.completed,
        nextId: this.learning.gloss(code) ? (stats.next?.lesson.id ?? null) : null,
        setUp: !!this.learning.gloss(code),
        nextTitle: stats.next?.lesson.title ?? null,
        time: formatDuration(totalSeconds(data, code)),
        streak: streak(data, Date.now(), code),
      };
    });
  });

  /** The most recently studied course, resumed at its saved lesson. */
  protected readonly continueTarget = computed(() => {
    const data = this.learning.data();
    const recent = Object.entries(data.lessons).sort(([, a], [, b]) => b.updatedAt.localeCompare(a.updatedAt))[0];
    if (!recent) return null;
    const course = this.courses().find((c) => c.language === recent[1].language);
    if (!course) return null;
    const next = courseStats(course, data).next;
    const lessonId = data.lessons[recent[0]].status === 'completed' ? next?.lesson.id : recent[0];
    const title = courseLessons(course).find((l) => l.lesson.id === lessonId)?.lesson.title ?? '';
    return lessonId ? { language: course.language, lessonId, title } : null;
  });

  protected readonly revision = computed(() =>
    this.courses().flatMap((c) =>
      revisionDue(c, this.learning.data()).map((r) => ({ ...r, language: c.language })),
    ).slice(0, 6),
  );

  protected readonly recos = computed(() =>
    this.courses()
      .flatMap((c) =>
        recommendations(c, this.learning.data()).map((r) => ({
          id: r.location.lesson.id,
          title: r.location.lesson.title,
          reason: r.reason,
          language: c.language,
          mistakes: r.mistakes,
        })),
      )
      .sort((a, b) => b.mistakes - a.mistakes)
      .slice(0, 5),
  );

  protected readonly results = computed(() => {
    const data = this.learning.data();
    const titles = new Map(this.courses().flatMap((c) => courseLessons(c).map((l) => [l.lesson.id, l])));
    const unitTitles = new Map(
      this.courses().flatMap((c) => courseLessons(c).map((l) => [l.unit.id, l.unit.title])),
    );
    const unitRows = Object.entries(data.units).flatMap(([id, u]) =>
      u.attempts.map((a) => ({
        key: id + a.at,
        language: u.language,
        label: `Unit test · ${unitTitles.get(id) ?? id}`,
        pct: Math.round((a.score / a.max) * 100),
        at: a.at,
      })),
    );
    const quizRows = Object.entries(data.lessons)
      .filter(([, l]) => l.quizBest !== null)
      .map(([id, l]) => ({
        key: id,
        language: l.language,
        label: `Quiz · ${titles.get(id)?.lesson.title ?? id}`,
        pct: l.quizBest!,
        at: l.updatedAt,
      }));
    return [...unitRows, ...quizRows].sort((a, b) => b.at.localeCompare(a.at)).slice(0, 6);
  });

  protected readonly exams = computed(() => {
    this.learning.data();
    return this.rows()
      .filter((r) => r.started)
      .map((r) => {
        const last = this.learning.lastExam(r.code, r.level);
        const wait = this.learning.retakeAvailableAt(r.code, r.level);
        const status =
          this.learning.levelRecord(r.code, r.level)?.status === 'passed'
            ? 'Passed'
            : last?.status === 'awaiting_review'
              ? 'Writing awaiting evaluation'
              : last?.status === 'in_progress'
                ? 'In progress'
                : wait
                  ? `Retake from ${wait.toLocaleString()}`
                  : 'Available';
        return { language: r.code, name: r.name, level: r.level, status };
      });
  });

  protected readonly history = computed(() => {
    const labels: Record<string, string> = {
      passed: 'Passed',
      failed: 'Not passed',
      awaiting_review: 'Awaiting evaluation',
      in_progress: 'In progress',
    };
    return [...this.learning.data().exams]
      .sort((a, b) => b.startedAt.localeCompare(a.startedAt))
      .slice(0, 6)
      .map((e) => ({
        id: e.id,
        name: languageName(e.language),
        level: e.level,
        status: e.status,
        label: `${labels[e.status]}${e.overall !== null ? ` · ${e.overall}%` : ''}`,
        date: new Date(e.startedAt).toLocaleDateString(),
        sections: EXAM_SECTIONS.map((s) => `${EXAM_SECTION_LABELS[s]} ${e.sectionScores?.[s] ?? '–'}`),
      }));
  });

  protected readonly tracks = computed(() => futureTracks(this.futureLang()));

  async ngOnInit() {
    this.courses.set(await Promise.all(COURSE_LANGUAGES.map((c) => loadCourse(c))));
    // Default the career tracks to the language studied most recently, else the latest placement.
    const recent = Object.values(this.learning.data().lessons).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))[0];
    const placed = Object.keys(this.placements.results()).find((c) => (COURSE_LANGUAGES as readonly string[]).includes(c));
    this.futureLang.set((recent?.language ?? placed ?? 'en') as CourseLanguage);
  }

  protected async saveGoal() {
    const v = this.goalForm.getRawValue();
    await this.learning.setGoal({ text: v.text.trim(), dailyMinutes: Number(v.dailyMinutes) });
    this.editingGoal.set(false);
  }
}
