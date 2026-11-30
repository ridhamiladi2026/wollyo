import { ChangeDetectionStrategy, Component, computed, effect, inject, input, signal, untracked } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Icon } from '../../../shared/components/icon/icon';
import { EmptyState } from '../../../shared/components/states/states';
import type { ExerciseResponse, GradedExercise } from '../../../shared/models';
import { isGraded } from '../../../shared/models';
import { courseUnits } from '../data';
import { shuffleOptions } from '../engine/exam-paper';
import { answerText, grade, shuffle } from '../engine/grading';
import { ActivityTracker } from '../services/activity-tracker';
import { LearningService } from '../services/learning.service';
import { ExercisePlayer } from '../ui/exercise-player';
import { asLanguage, courseFor, languageName } from './shared';

/**
 * End-of-unit assessment: answered without feedback, then scored. Mastery requires the
 * configured threshold (80% by default). Retakes are allowed; every attempt is recorded.
 */
@Component({
  selector: 'app-unit-assessment',
  imports: [RouterLink, Icon, EmptyState, ExercisePlayer],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [ActivityTracker],
  template: `
    @if (missing() || (course() && !found())) {
      <app-empty-state icon="target" heading="Assessment not found" message="This unit doesn’t exist.">
        <a [routerLink]="['/dashboard/learn', lang()]" class="btn-primary">Course map</a>
      </app-empty-state>
    } @else if (found(); as f) {
      @if (!learning.hasAccess(language(), f.level)) {
        <app-empty-state icon="lock" heading="This level is locked" message="Pass the previous level exam first.">
          <a [routerLink]="['/dashboard/learn', lang()]" class="btn-primary">Course map</a>
        </app-empty-state>
      } @else {
        <a [routerLink]="['/dashboard/learn', lang()]" class="inline-flex items-center gap-1 text-sm text-mist-400 hover:text-white">
          <app-icon name="arrow-left" [size]="14" /> {{ name() }} · {{ f.level }}
        </a>
        <h1 class="mt-3 text-2xl font-semibold tracking-tight">Unit assessment: <span [attr.lang]="lang()">{{ f.unit.title }}</span></h1>
        <p class="mt-1 text-mist-400">
          {{ items().length }} questions on this unit’s lessons. {{ learning.rules().unitMasteryPct }}% marks the unit as mastered.
          No feedback until you submit.
        </p>

        @if (result(); as r) {
          <div class="surface mt-6 p-6" role="status">
            <p class="font-display text-3xl font-semibold" [class]="r.mastered ? 'text-aurora-300' : 'text-ember-400'">{{ r.pct }}%</p>
            <p class="mt-1 text-white">{{ r.mastered ? 'Unit mastered!' : 'Not mastered yet' }} · {{ r.score }} / {{ r.max }}</p>
            @if (!r.mastered) {
              <p class="mt-2 text-sm text-mist-400">Review the lessons below, then try again. Questions come in a new order.</p>
            }
            <div class="mt-4 flex flex-wrap gap-2">
              <button type="button" class="btn-secondary btn-sm" (click)="restart()"><app-icon name="repeat" [size]="14" /> Retake</button>
              @for (le of f.unit.lessons; track le.id) {
                <a class="btn-ghost btn-sm" [routerLink]="['/dashboard/learn', lang(), 'lesson', le.id]">Review: {{ le.title }}</a>
              }
            </div>
          </div>
          <ol class="mt-6 space-y-3">
            @for (it of items(); track it.id; let i = $index) {
              @let ok = r.correct[i];
              <li class="surface p-5 text-sm">
                <p class="flex items-start gap-2 font-medium text-white">
                  <app-icon [name]="ok ? 'check' : 'x'" [size]="16" [class]="ok ? 'text-aurora-300 mt-0.5' : 'text-rose-300 mt-0.5'" />
                  {{ i + 1 }}. {{ it.prompt }}
                </p>
                @if (!ok) {
                  <p class="mt-2 text-mist-300">Answer: <strong class="text-white" [attr.lang]="lang()">{{ answer(it) }}</strong></p>
                }
                <p class="mt-1 text-mist-400">{{ it.explanation }}</p>
              </li>
            }
          </ol>
        } @else {
          <ol class="mt-6 space-y-4">
            @for (it of items(); track it.id; let i = $index) {
              <li class="surface p-5">
                <p class="mb-2 text-xs text-mist-500">Question {{ i + 1 }} of {{ items().length }}</p>
                <app-exercise [exercise]="it" [language]="lang()" mode="exam" [response]="responses()[it.id] ?? null"
                  (responseChange)="setResponse(it.id, $event)" />
              </li>
            }
          </ol>
          <div class="mt-6 flex flex-wrap items-center gap-3">
            <button type="button" class="btn-primary" (click)="submit()" [disabled]="busy()">Submit answers</button>
            <span class="text-sm text-mist-400">{{ unanswered() }} unanswered</span>
          </div>
        }
      }
    } @else {
      <div class="skeleton h-60"></div>
    }
  `,
})
export class UnitAssessment {
  protected readonly learning = inject(LearningService);
  private readonly tracker = inject(ActivityTracker);

  readonly lang = input.required<string>();
  readonly unitId = input.required<string>();
  private readonly loaded = courseFor(this.lang);
  protected readonly course = this.loaded.course;
  protected readonly missing = this.loaded.missing;
  protected readonly name = computed(() => languageName(this.lang()));
  protected readonly language = computed(() => asLanguage(this.lang()));

  protected readonly found = computed(() => {
    const c = this.course();
    return c ? (courseUnits(c).find((u) => u.unit.id === this.unitId()) ?? null) : null;
  });
  protected readonly items = signal<GradedExercise[]>([]);
  protected readonly responses = signal<Record<string, ExerciseResponse | null>>({});
  protected readonly busy = signal(false);
  protected readonly result = signal<{ score: number; max: number; pct: number; mastered: boolean; correct: boolean[] } | null>(null);
  protected readonly unanswered = computed(
    () => this.items().filter((i) => this.responses()[i.id] === undefined || this.responses()[i.id] === null).length,
  );

  constructor() {
    effect(() => {
      if (this.found()) untracked(() => this.restart());
    });
  }

  protected restart() {
    const f = this.found();
    if (!f) return;
    this.items.set(shuffle(f.unit.assessment.filter(isGraded)).map((e) => shuffleOptions(e)));
    this.responses.set({});
    this.result.set(null);
    this.tracker.start(this.language());
  }

  protected setResponse(id: string, r: ExerciseResponse | null) {
    this.responses.update((m) => ({ ...m, [id]: r }));
  }

  protected answer(e: GradedExercise) {
    return answerText(e);
  }

  protected async submit() {
    const f = this.found()!;
    this.busy.set(true);
    try {
      const results = this.items().map((e) => {
        const r = this.responses()[e.id];
        return r === undefined || r === null ? { correct: false, score: 0 } : grade(e, r);
      });
      const score = results.filter((r) => r.correct).length;
      const max = results.length;
      for (const [i, e] of this.items().entries()) {
        void this.learning.recordExercise(this.language(), f.level, f.unit.id, e, results[i]);
      }
      const mastered = await this.learning.recordUnit(f.unit, this.language(), f.level, score, max);
      this.result.set({ score, max, pct: Math.round((score / max) * 100), mastered, correct: results.map((r) => r.correct) });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      this.busy.set(false);
    }
  }
}
