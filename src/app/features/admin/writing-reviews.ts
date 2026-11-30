import { ChangeDetectionStrategy, Component, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { SupabaseService } from '../../core/supabase/supabase.client';
import { WRITING_RUBRIC } from '../../shared/models';

interface QueueRow {
  id: string;
  language_code: string;
  level: string;
  submitted_at: string;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Paper = any;

/**
 * Staff queue for level-exam writing. Scores are applied by `evaluate_exam_writing`, which
 * re-checks the reviewer's role in Postgres and then settles the exam (pass / fail / unlock).
 */
@Component({
  selector: 'app-writing-reviews',
  imports: [ReactiveFormsModule, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="container-page py-12">
      <a routerLink="/admin" class="text-sm text-mist-400 hover:text-white">← Admin</a>
      <h1 class="mt-3 text-3xl font-semibold tracking-tight">Writing reviews</h1>
      <p class="mt-2 max-w-2xl text-mist-400">
        Level exams waiting for a writing score. Score each criterion 0–5 with the published rubric.
      </p>
      @if (error()) { <p class="field-error mt-4">{{ error() }}</p> }

      <div class="mt-8 grid gap-6 lg:grid-cols-[320px_1fr]">
        <ul class="space-y-2">
          @for (r of queue(); track r.id) {
            <li>
              <button type="button" class="surface-interactive w-full p-4 text-left text-sm" (click)="open(r.id)">
                <span class="font-semibold text-white">{{ r.language_code.toUpperCase() }} {{ r.level }}</span>
                <span class="block text-xs text-mist-500">Submitted {{ date(r.submitted_at) }}</span>
              </button>
            </li>
          } @empty {
            <li class="text-sm text-mist-400">{{ loaded() ? 'Nothing to review.' : 'Loading…' }}</li>
          }
        </ul>

        @if (paper(); as p) {
          <div class="surface p-6">
            <p class="font-semibold text-white">{{ p.writing.prompt }}</p>
            <ul class="mt-2 list-disc pl-5 text-sm text-mist-300">
              @for (pt of p.writing.points; track pt) { <li>{{ pt }}</li> }
            </ul>
            <p class="mt-1 text-xs text-mist-500">{{ p.writing.minWords }}–{{ p.writing.maxWords }} words</p>
            <div class="mt-4 whitespace-pre-wrap rounded-xl bg-white/[0.04] p-4 text-sm text-mist-100" [attr.lang]="p.language">{{ p.writingText }}</div>

            <form class="mt-6 grid gap-4 sm:grid-cols-2" [formGroup]="form" (ngSubmit)="save(p.attemptId)">
              @for (c of rubric; track c.key) {
                <div>
                  <label class="field-label" [for]="'r-' + c.key">{{ c.label }} (0–5)</label>
                  <input class="field-input" type="number" min="0" max="5" [id]="'r-' + c.key" [formControlName]="c.key" />
                  <p class="field-hint">{{ c.text }}</p>
                </div>
              }
              <div class="sm:col-span-2">
                <label class="field-label" for="r-fb">Feedback for the learner</label>
                <textarea id="r-fb" class="field-input min-h-24" formControlName="feedback"></textarea>
              </div>
              <button class="btn-primary sm:col-span-2 sm:justify-self-start" type="submit" [disabled]="form.invalid || busy()">
                Save score and settle the exam
              </button>
            </form>
          </div>
        }
      </div>
    </section>
  `,
})
export class WritingReviews implements OnInit {
  private readonly supabase = inject(SupabaseService);
  private readonly fb = inject(FormBuilder);

  protected readonly rubric = WRITING_RUBRIC;
  protected readonly queue = signal<QueueRow[]>([]);
  protected readonly loaded = signal(false);
  protected readonly paper = signal<Paper | null>(null);
  protected readonly busy = signal(false);
  protected readonly error = signal('');

  private readonly score = () => [0, [Validators.required, Validators.min(0), Validators.max(5)]];
  protected readonly form = this.fb.nonNullable.group({
    task: this.score(),
    coherence: this.score(),
    range: this.score(),
    accuracy: this.score(),
    feedback: ['', Validators.maxLength(3000)],
  });

  async ngOnInit() {
    await this.load();
  }

  private async load() {
    const client = await this.supabase.client();
    if (!client) {
      this.error.set('Supabase is not configured.');
      this.loaded.set(true);
      return;
    }
    const { data, error } = await client
      .from('exam_attempts')
      .select('id, language_code, level, submitted_at')
      .eq('status', 'awaiting_review')
      .order('submitted_at');
    if (error) this.error.set(error.message);
    this.queue.set((data ?? []) as QueueRow[]);
    this.loaded.set(true);
  }

  protected async open(id: string) {
    const client = await this.supabase.client();
    const { data, error } = await client!.rpc('get_exam_attempt', { p_attempt: id });
    if (error) this.error.set(error.message);
    this.paper.set(data);
    this.form.reset();
  }

  protected async save(id: string) {
    const client = await this.supabase.client();
    const v = this.form.getRawValue();
    this.busy.set(true);
    const { error } = await client!.rpc('evaluate_exam_writing', {
      p_attempt: id,
      p_rubric: { task: v.task, coherence: v.coherence, range: v.range, accuracy: v.accuracy },
      p_feedback: v.feedback,
      p_evaluator: 'staff',
    });
    this.busy.set(false);
    if (error) {
      this.error.set(error.message);
      return;
    }
    this.paper.set(null);
    await this.load();
  }

  protected date(iso: string) {
    return new Date(iso).toLocaleString();
  }
}
