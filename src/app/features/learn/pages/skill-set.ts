import { ChangeDetectionStrategy, Component, computed, effect, inject, input, signal, untracked } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Icon } from '../../../shared/components/icon/icon';
import { EmptyState } from '../../../shared/components/states/states';
import type { ExerciseResponse, GradedExercise, SkillSet, Unit } from '../../../shared/models';
import { isGraded } from '../../../shared/models';
import { isCourseLanguage } from '../data';
import { loadSkillSets } from '../data/skills';
import { shuffleOptions } from '../engine/exam-paper';
import { answerText, grade } from '../engine/grading';
import { ActivityTracker } from '../services/activity-tracker';
import { LearningService } from '../services/learning.service';
import { ExercisePlayer } from '../ui/exercise-player';
import { Picture } from '../ui/media-view';
import { VideoEmbed } from '../ui/video-embed';
import { asLanguage, languageName } from './shared';

/**
 * One practice set. Listening and reading sets work like a practice test: answer everything,
 * then check to see the score, the explanations and the transcripts. Speaking sets are
 * practised with the recorder and model answers (not scored).
 */
@Component({
  selector: 'app-skill-set',
  imports: [RouterLink, Icon, EmptyState, ExercisePlayer, Picture, VideoEmbed],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [ActivityTracker],
  template: `
    @if (missing()) {
      <app-empty-state icon="book" heading="Practice set not found" message="This set doesn’t exist.">
        <a routerLink="/dashboard/learn/skills" class="btn-primary">Skills practice</a>
      </app-empty-state>
    } @else if (set(); as s) {
      <a routerLink="/dashboard/learn/skills" class="inline-flex items-center gap-1 text-sm text-mist-400 hover:text-white">
        <app-icon name="arrow-left" [size]="14" /> Skills practice
      </a>
      @if (locked()) {
        <app-empty-state class="mt-4" icon="lock" heading="This level is locked" [message]="'Reach ' + s.level + ' to practise this set.'">
          <a [routerLink]="['/dashboard/learn', s.language]" class="btn-primary">Course map</a>
        </app-empty-state>
      } @else {
        <header class="mt-3">
          <p class="eyebrow">{{ name() }} · {{ s.level }} · {{ skillLabel() }}</p>
          <h1 class="mt-1 text-2xl font-semibold tracking-tight" [attr.lang]="s.language">{{ s.title }}</h1>
          <p class="mt-1 text-sm text-mist-400">{{ s.instructions }}</p>
        </header>

        @if (result(); as r) {
          <div class="surface mt-6 flex flex-wrap items-center gap-4 p-5" role="status">
            <span class="font-display text-3xl font-semibold" [class]="r.pct >= 80 ? 'text-aurora-300' : 'text-ember-400'">{{ r.pct }}%</span>
            <span class="flex-1 text-sm text-mist-300">{{ r.correct }} of {{ r.total }} correct. Read the explanations below{{ s.skill === 'listening' ? ' and the transcripts' : '' }}.</span>
            <button type="button" class="btn-secondary btn-sm" (click)="restart()"><app-icon name="repeat" [size]="14" /> Try again</button>
          </div>
        }

        <div class="mt-6 grid gap-6" [class.lg:grid-cols-2]="!!s.text">
          @if (s.text || s.image || s.video) {
            <section class="surface self-start p-6 lg:sticky lg:top-20">
              @if (s.image) { <app-picture class="mb-4" [image]="s.image" /> }
              @if (s.video) { <app-video-embed class="mb-4" [video]="s.video" [language]="s.language" /> }
              @if (s.text; as t) {
                <p class="text-xs font-semibold uppercase tracking-wide text-mist-500">{{ t.title }}</p>
                <div class="mt-2 space-y-2 leading-relaxed text-mist-100" [attr.lang]="s.language">
                  @for (l of t.lines; track $index) {
                    <p>@if (l.speaker) { <strong class="text-mist-300">{{ l.speaker }}: </strong> }{{ l.text }}</p>
                  }
                </div>
              }
            </section>
          }

          <ol class="space-y-4">
            @for (q of questions(); track q.id; let i = $index) {
              <li class="surface p-5">
                <p class="mb-2 text-xs text-mist-500">{{ s.skill === 'speaking' ? 'Task' : 'Question' }} {{ i + 1 }} of {{ questions().length }}</p>
                @if (s.skill === 'speaking') {
                  <app-exercise [exercise]="q" [language]="s.language" [level]="s.level" />
                } @else {
                  <app-exercise [exercise]="q" [language]="s.language" [level]="s.level" mode="exam"
                    [response]="responses()[q.id] ?? null" (responseChange)="setResponse(q.id, $event)" />
                  @if (result(); as r) {
                    @let ok = r.ok[q.id];
                    <div class="mt-3 rounded-xl border p-3 text-sm" [class]="ok ? 'border-aurora-400/40 bg-aurora-400/[0.06]' : 'border-rose-400/40 bg-rose-400/[0.06]'">
                      <p class="font-semibold" [class]="ok ? 'text-aurora-300' : 'text-rose-300'">{{ ok ? 'Correct' : 'Answer: ' + answer(q) }}</p>
                      <p class="mt-1 text-mist-300">{{ q.explanation }}</p>
                      @if (q.media?.audio?.length) {
                        <p class="mt-2 text-xs text-mist-400" [attr.lang]="s.language">
                          <span lang="en" class="font-semibold">Transcript: </span>
                          @for (l of q.media!.audio!; track $index) { {{ l.speaker }}: {{ l.text }} }
                        </p>
                      }
                    </div>
                  }
                }
              </li>
            }
          </ol>
        </div>

        @if (s.skill !== 'speaking' && !result()) {
          <div class="mt-6 flex flex-wrap items-center gap-3">
            <button type="button" class="btn-primary" (click)="submit()">Check my answers</button>
            <span class="text-sm text-mist-400">{{ unanswered() }} unanswered</span>
          </div>
        }
      }
    } @else {
      <div class="skeleton h-60"></div>
    }
  `,
})
export class SkillSetPage {
  private readonly learning = inject(LearningService);
  private readonly tracker = inject(ActivityTracker);

  readonly lang = input.required<string>();
  readonly setId = input.required<string>();

  protected readonly set = signal<SkillSet | null>(null);
  protected readonly missing = signal(false);
  protected readonly questions = signal<GradedExercise[] | never[]>([]);
  protected readonly responses = signal<Record<string, ExerciseResponse | null>>({});
  protected readonly result = signal<{ pct: number; correct: number; total: number; ok: Record<string, boolean> } | null>(null);
  protected readonly name = computed(() => languageName(this.lang()));
  protected readonly skillLabel = computed(() => {
    const s = this.set()?.skill ?? '';
    return s.charAt(0).toUpperCase() + s.slice(1);
  });
  protected readonly locked = computed(() => {
    const s = this.set();
    this.learning.data();
    return !!s && !this.learning.hasAccess(s.language, s.level);
  });
  protected readonly unanswered = computed(
    () => this.questions().filter((q) => this.responses()[q.id] === undefined || this.responses()[q.id] === null).length,
  );

  constructor() {
    effect(() => {
      const lang = this.lang();
      const id = this.setId();
      untracked(() => {
        this.set.set(null);
        this.missing.set(false);
        if (!isCourseLanguage(lang)) {
          this.missing.set(true);
          return;
        }
        void loadSkillSets(lang).then((sets) => {
          const found = sets.find((s) => s.id === id) ?? null;
          this.missing.set(!found);
          this.set.set(found);
          this.restart();
        });
      });
    });
  }

  protected restart() {
    const s = this.set();
    if (!s) return;
    // Speaking tasks stay as written; scored questions get their options shuffled per attempt.
    this.questions.set(
      (s.skill === 'speaking' ? s.questions : s.questions.filter(isGraded).map((q) => shuffleOptions(q))) as GradedExercise[],
    );
    this.responses.set({});
    this.result.set(null);
    this.tracker.start(asLanguage(this.lang()));
  }

  protected setResponse(id: string, r: ExerciseResponse | null) {
    this.responses.update((m) => ({ ...m, [id]: r }));
  }

  protected answer(q: GradedExercise) {
    return answerText(q);
  }

  protected async submit() {
    const s = this.set();
    if (!s) return;
    const ok: Record<string, boolean> = {};
    for (const q of this.questions()) {
      const r = this.responses()[q.id];
      const res = r === undefined || r === null ? { correct: false, score: 0 } : grade(q, r);
      ok[q.id] = res.correct;
      void this.learning.recordExercise(s.language, s.level, s.id, q, res);
    }
    const correct = Object.values(ok).filter(Boolean).length;
    const total = this.questions().length;
    this.result.set({ pct: Math.round((correct / total) * 100), correct, total, ok });
    await this.learning.recordUnit({ id: s.id } as Unit, s.language, s.level, correct, total).catch(() => undefined);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}
