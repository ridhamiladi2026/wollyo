import { ChangeDetectionStrategy, Component, computed, inject, input, linkedSignal, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PlacementResultsService } from '../../../core/services/placement-results.service';
import { Flag } from '../../../shared/components/flag/flag';
import { Icon } from '../../../shared/components/icon/icon';
import { EmptyState } from '../../../shared/components/states/states';
import type { CourseLevel } from '../../../shared/models';
import { COURSE_LEVELS } from '../../../shared/models';
import { courseStats } from '../engine/progress';
import { EXAM_BLUEPRINTS } from '../engine/exam-paper';
import { LearningService } from '../services/learning.service';
import { ModeNotice } from '../ui/mode-notice';
import { glossChoices } from '../data/glosses';
import { asLanguage, courseFor, languageName } from './shared';

@Component({
  selector: 'app-course-map',
  imports: [RouterLink, Icon, Flag, EmptyState, ModeNotice],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (missing()) {
      <app-empty-state icon="languages" heading="Course not found" message="Courses are available in English, French, German and Spanish.">
        <a routerLink="/dashboard/learn" class="btn-primary">All courses</a>
      </app-empty-state>
    } @else if (course(); as c) {
      <a routerLink="/dashboard/learn" class="inline-flex items-center gap-1 text-sm text-mist-400 hover:text-white">
        <app-icon name="arrow-left" [size]="14" /> All courses
      </a>
      <header class="mt-3 flex flex-wrap items-center gap-4">
        <app-flag [language]="lang()" [width]="44" />
        <div class="flex-1">
          <h1 class="text-2xl font-semibold tracking-tight sm:text-3xl">{{ name() }} course</h1>
          <p class="text-mist-400">{{ stats().completed }} of {{ stats().total }} available lessons completed · current level {{ current() }}</p>
        </div>
        @if (!needsSetup()) {
          <label class="flex items-center gap-2 text-sm text-mist-400">
            Translations
            <select class="field-input w-auto min-w-32 py-1.5" aria-label="Translation language" (change)="changeGloss($any($event.target).value)">
              @for (g of glossChoices(); track g.code) {
                <option [value]="g.code" [selected]="learning.gloss(language()) === g.code">{{ g.native }}</option>
              }
            </select>
          </label>
        }
        <a class="btn-secondary" [routerLink]="['/dashboard/learn', lang(), 'writing']">
          <app-icon name="file-text" [size]="16" /> Writing coach
        </a>
        <a class="btn-secondary" [routerLink]="['/dashboard/learn', lang(), 'vocabulary']">
          <app-icon name="book" [size]="16" /> Vocabulary trainer
        </a>
      </header>

      <app-mode-notice class="mt-6" />

      @if (needsSetup()) {
        <form class="surface mt-6 p-6" (submit)="$event.preventDefault(); finishSetup()" aria-labelledby="setup-h">
          <h2 id="setup-h" class="font-sans text-lg font-semibold">Set up your {{ name() }} course</h2>
          <fieldset class="mt-5">
            <legend class="field-label">1. In which language do you want the translations?</legend>
            <div class="flex flex-wrap gap-2">
              @for (g of glossChoices(); track g.code) {
                <label class="chip-toggle px-4 py-2 text-sm">
                  <input type="radio" name="gloss" class="sr-only" [value]="g.code" [checked]="setupGloss() === g.code" (change)="setupGloss.set(g.code)" />
                  <span [attr.lang]="g.code" [attr.dir]="g.dir">{{ g.native }}</span>
                </label>
              }
            </div>
            <p class="field-hint">Vocabulary is translated into this language. Explanations are in English. You can change it at any time.</p>
          </fieldset>
          <fieldset class="mt-6">
            <legend class="field-label">2. Where do you want to start?</legend>
            <div class="flex flex-wrap gap-2">
              <label class="chip-toggle px-4 py-2 text-sm">
                <input type="radio" name="start" class="sr-only" value="A1" [checked]="setupLevel() === 'A1'" (change)="setupLevel.set('A1')" />
                From the beginning (A1)
              </label>
              @if (estimate(); as e) {
                @if (e !== 'A1') {
                  <label class="chip-toggle px-4 py-2 text-sm">
                    <input type="radio" name="start" class="sr-only" [value]="e" [checked]="setupLevel() === e" (change)="setupLevel.set(e)" />
                    At my level-test result ({{ e }})
                  </label>
                }
              }
            </div>
            @if (estimate()) {
              <p class="field-hint">
                Starting at your level-test result opens the levels up to it. It’s an estimate, not a pass: to go
                beyond it you still need that level’s final exam.
              </p>
            } @else {
              <p class="field-hint">
                Already know some {{ name() }}?
                <a routerLink="/languages" [queryParams]="{ test: lang() }" fragment="placement" class="font-semibold text-aurora-300 hover:underline">Take the level test</a>
                and start at the level you earn.
              </p>
            }
          </fieldset>
          <button type="submit" class="btn-primary mt-6" [disabled]="!setupGloss() || busy()">Start my course</button>
        </form>
      } @else if (placementOffer(); as p) {
        <div class="surface mt-6 flex flex-wrap items-center gap-4 p-5">
          <app-icon name="target" [size]="22" class="text-aurora-300" />
          <div class="min-w-0 flex-1 text-sm">
            <p class="font-semibold text-white">Your placement test estimated {{ p }}.</p>
            <p class="mt-1 text-mist-400">
              You can open the levels up to {{ p }} and start there. This is an estimate, not a pass: earlier levels
              are not marked as completed, and you still need the {{ p }} exam to go further.
            </p>
          </div>
          <button type="button" class="btn-primary btn-sm" [disabled]="busy()" (click)="applyPlacement(p)">Start from {{ p }}</button>
        </div>
      }
      @if (error()) {
        <p class="field-error mt-3">{{ error() }}</p>
      }

      <!-- Level tabs -->
      <div class="mt-8 flex flex-wrap gap-2" role="tablist" aria-label="CEFR levels">
        @for (l of levels; track l) {
          @let st = levelState(l);
          <button type="button" role="tab" class="chip px-4 py-2 text-sm" [attr.aria-selected]="selected() === l"
            [class.border-aurora-400]="selected() === l" [class.text-white]="selected() === l" (click)="selected.set(l)">
            @if (st === 'locked') {
              <app-icon name="lock" [size]="12" />
            } @else if (st === 'passed') {
              <app-icon name="check" [size]="12" class="text-aurora-300" />
            }
            {{ l }}
          </button>
        }
      </div>

      @let lvl = levelCourse();
      @let state = levelState(selected());
      <section class="mt-6" [attr.aria-label]="'Level ' + selected()">
        <div class="surface p-6">
          <p class="eyebrow">{{ lvl.level }} · {{ lvl.name }}</p>
          <p class="mt-2 text-lg text-white">{{ lvl.goal }}</p>
          @if (state === 'locked') {
            <p class="mt-3 flex items-center gap-2 text-sm text-ember-400">
              <app-icon name="lock" [size]="14" /> Pass the {{ previous() }} exam to unlock this level.
            </p>
          } @else if (state === 'passed') {
            <p class="mt-3 flex items-center gap-2 text-sm text-aurora-300">
              <app-icon name="award" [size]="14" /> Level passed.
              <a class="font-semibold underline" [routerLink]="['/dashboard/learn', lang(), 'report', selected()]">Completion record</a>
            </p>
          }
        </div>

        <ol class="mt-4 space-y-3">
          @for (m of lvl.modules; track m.id) {
            <li class="surface p-5" [class.opacity-60]="state === 'locked'">
              <div class="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <span class="text-xs font-semibold text-mist-500">Module {{ m.number }}</span>
                <h2 class="font-sans text-base font-semibold text-white">{{ m.title }}</h2>
                @if (!m.units.length) {
                  <span class="chip ml-auto">In preparation</span>
                }
              </div>
              @if (m.focus) {
                <p class="mt-1 text-sm text-mist-400" [attr.lang]="lang()">{{ m.focus }}</p>
              }
              @for (u of m.units; track u.id) {
                <div class="mt-4 rounded-xl border border-white/[0.07] p-4">
                  <p class="text-sm font-semibold text-mist-200" [attr.lang]="lang()">{{ u.title }}</p>
                  <ul class="mt-2 space-y-1">
                    @for (le of u.lessons; track le.id) {
                      @let ls = learning.data().lessons[le.id];
                      <li>
                        @if (state === 'locked') {
                          <span class="flex items-center gap-3 px-2 py-2 text-sm text-mist-400">
                            <app-icon name="lock" [size]="14" /> {{ le.title }}
                          </span>
                        } @else {
                          <a [routerLink]="['/dashboard/learn', lang(), 'lesson', le.id]"
                            class="flex items-center gap-3 rounded-lg px-2 py-2 text-sm hover:bg-white/[0.04]">
                            <span class="grid size-6 shrink-0 place-items-center rounded-full border text-[10px]"
                              [class]="ls?.status === 'completed' ? 'border-aurora-400 bg-aurora-400/15 text-aurora-300' : ls ? 'border-ember-400 text-ember-400' : 'border-white/20 text-mist-500'">
                              @if (ls?.status === 'completed') { <app-icon name="check" [size]="12" /> } @else { {{ $index + 1 }} }
                            </span>
                            <span class="flex-1 text-mist-100">{{ le.title }}</span>
                            <span class="hidden text-xs text-mist-500 sm:inline">{{ le.minutes }} min</span>
                            @if (ls?.quizBest !== null && ls?.quizBest !== undefined) {
                              <span class="text-xs text-mist-400">quiz {{ ls!.quizBest }}%</span>
                            }
                          </a>
                        }
                      </li>
                    }
                  </ul>
                  @if (state !== 'locked') {
                    @let ua = learning.data().units[u.id];
                    <a [routerLink]="['/dashboard/learn', lang(), 'unit', u.id]"
                      class="mt-2 flex items-center gap-3 rounded-lg border border-dashed border-white/15 px-3 py-2 text-sm hover:border-white/30">
                      <app-icon name="target" [size]="14" />
                      <span class="flex-1">Unit assessment ({{ u.assessment.length }} questions, {{ learning.rules().unitMasteryPct }}% to master)</span>
                      @if (ua?.attempts?.length) {
                        <span class="text-xs" [class]="learning.unitMastered(u.id) ? 'text-aurora-300' : 'text-ember-400'">
                          {{ learning.unitMastered(u.id) ? 'Mastered' : 'Best ' + best(u.id) + '%' }}
                        </span>
                      }
                    </a>
                  }
                </div>
              }
            </li>
          }
        </ol>

        <!-- Exam -->
        <div class="surface mt-4 flex flex-wrap items-center gap-4 p-6">
          <app-icon name="award" [size]="26" class="text-aurora-300" />
          <div class="min-w-0 flex-1">
            <p class="font-semibold text-white">{{ selected() }} final examination</p>
            <p class="text-sm text-mist-400">
              Reading, listening, grammar &amp; vocabulary and writing · about {{ minutes() }} minutes ·
              {{ learning.rules().examPassPct }}% overall and {{ learning.rules().sectionMinPct }}% in every section to pass.
            </p>
          </div>
          @if (state === 'locked') {
            <span class="chip"><app-icon name="lock" [size]="12" /> Locked</span>
          } @else {
            <a class="btn-primary btn-sm" [routerLink]="['/dashboard/learn', lang(), 'exam', selected()]">
              {{ state === 'passed' ? 'View results' : 'Exam details' }}
            </a>
          }
        </div>
      </section>
    } @else {
      <div class="skeleton h-40"></div>
    }
  `,
})
export class CourseMap {
  protected readonly learning = inject(LearningService);
  private readonly placements = inject(PlacementResultsService);

  readonly lang = input.required<string>();
  /** Query param from the level-test result: the level to start at. */
  readonly start = input<string>();
  private readonly loaded = courseFor(this.lang);
  protected readonly course = this.loaded.course;
  protected readonly missing = this.loaded.missing;

  protected readonly levels = COURSE_LEVELS;
  protected readonly name = computed(() => languageName(this.lang()));
  protected readonly current = computed(() => {
    this.learning.data();
    return this.learning.currentLevel(asLanguage(this.lang()));
  });
  protected readonly selected = linkedSignal<CourseLevel>(() => this.current());
  protected readonly busy = signal(false);
  protected readonly error = signal('');

  protected readonly stats = computed(() =>
    this.course() ? courseStats(this.course()!, this.learning.data()) : { completed: 0, total: 0 },
  );
  protected readonly levelCourse = computed(
    () => this.course()!.levels.find((l) => l.level === this.selected())!,
  );
  protected readonly previous = computed(() => COURSE_LEVELS[COURSE_LEVELS.indexOf(this.selected()) - 1]);
  protected readonly minutes = computed(() => EXAM_BLUEPRINTS[this.selected()].minutes);

  /** Offer to start from the placement estimate when it is above the current level. */
  protected readonly placementOffer = computed<CourseLevel | null>(() => {
    const p = this.placements.results()[this.lang()];
    if (!p?.level) return null;
    const level = (p.level === 'C2' ? 'C1' : p.level) as CourseLevel;
    return COURSE_LEVELS.indexOf(level) > COURSE_LEVELS.indexOf(this.current()) &&
      !this.learning.hasAccess(asLanguage(this.lang()), level)
      ? level
      : null;
  });

  /** Level from the latest saved level test (capped at C1). The ?start link only brings the learner here. */
  protected readonly estimate = computed<CourseLevel | null>(() => {
    const p = this.placements.results()[this.lang()]?.level;
    const fromTest = p ? ((p === 'C2' ? 'C1' : p) as CourseLevel) : null;
    return fromTest;
  });
  protected readonly language = computed(() => asLanguage(this.lang()));
  protected readonly glossChoices = computed(() => glossChoices(this.language()));
  protected readonly needsSetup = computed(() => {
    this.learning.data();
    return !this.missing() && !this.learning.gloss(this.language());
  });
  protected readonly setupGloss = linkedSignal<string | null>(() => this.glossChoices()[0]?.code ?? null);
  protected readonly setupLevel = linkedSignal<CourseLevel>(() => this.estimate() ?? 'A1');

  protected async finishSetup() {
    const gloss = this.setupGloss();
    if (!gloss) return;
    this.busy.set(true);
    this.error.set('');
    try {
      await this.learning.setGloss(this.language(), gloss);
      const level = this.setupLevel();
      if (level !== 'A1' && !this.learning.hasAccess(this.language(), level)) {
        await this.learning.applyPlacement(this.language(), level);
      }
      this.selected.set(level);
    } catch (e) {
      this.error.set(e instanceof Error ? e.message : 'Could not save your choices.');
    } finally {
      this.busy.set(false);
    }
  }

  protected changeGloss(code: string) {
    void this.learning.setGloss(this.language(), code);
  }

  protected levelState(level: CourseLevel): 'locked' | 'open' | 'passed' {
    this.learning.data();
    const rec = this.learning.levelRecord(asLanguage(this.lang()), level);
    return !rec ? 'locked' : rec.status === 'passed' ? 'passed' : 'open';
  }

  protected best(unitId: string): number {
    const a = this.learning.data().units[unitId]?.attempts ?? [];
    return Math.max(0, ...a.map((x) => Math.round((x.score / x.max) * 100)));
  }

  protected async applyPlacement(level: CourseLevel) {
    this.busy.set(true);
    this.error.set('');
    try {
      await this.learning.applyPlacement(asLanguage(this.lang()), level);
      this.selected.set(level);
    } catch (e) {
      this.error.set(e instanceof Error ? e.message : 'Could not apply the placement result.');
    } finally {
      this.busy.set(false);
    }
  }
}
