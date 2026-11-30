import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  linkedSignal,
  model,
  output,
  signal,
} from '@angular/core';
import { Icon } from '../../../shared/components/icon/icon';
import type { CourseLevel, Exercise, ExerciseResponse, GradedExercise } from '../../../shared/models';
import { isGraded } from '../../../shared/models';
import { answerText, grade, type GradeResult, shuffle, wordCount } from '../engine/grading';
import { SpeakingPractice } from './speaking-practice';
import { CorrectedText } from '../writing/corrected-text';
import { MediaView, Picture } from './media-view';
import { WritingChecker, type WritingIssue } from '../writing/writing-checker';

export interface ExerciseOutcome {
  exercise: GradedExercise;
  response: ExerciseResponse;
  result: GradeResult;
}

const KIND_LABEL: Record<Exercise['kind'], string> = {
  picture: 'Choose the picture',
  choice: 'Multiple choice',
  multi: 'Select all that apply',
  gap: 'Fill in the blanks',
  order: 'Build the sentence',
  match: 'Matching',
  correct: 'Correct the sentence',
  'spot-error': 'Find the mistake',
  translate: 'Translation',
  short: 'Short answer',
  dialogue: 'Complete the dialogue',
  writing: 'Guided writing',
  speaking: 'Speaking',
};

/**
 * Renders any exercise. In "practice" mode the learner checks the answer, sees feedback and the
 * explanation, and can retry. In "exam" mode it only collects the response: no answers or
 * feedback are ever shown.
 */
@Component({
  selector: 'app-exercise',
  imports: [Icon, SpeakingPractice, CorrectedText, MediaView, Picture],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
  template: `
    @let e = exercise();
    <div class="flex flex-wrap items-center gap-2 text-xs text-mist-500">
      <span class="chip">{{ kindLabel() }}</span>
      @if (e.ref && mode() === 'practice') {
        <span>Practises: {{ e.ref }}</span>
      }
    </div>
    <p class="mt-3 font-medium text-white">{{ e.prompt }}</p>
    @if (e.context) {
      <p class="mt-2 rounded-xl bg-white/[0.04] px-3 py-2 text-sm text-mist-200" [attr.lang]="language()">
        {{ e.context }}
      </p>
    }

    @if (e.media) {
      <app-media-view class="mt-3" [media]="e.media" [language]="language()" [level]="level()" />
    }
    <div class="mt-4" [attr.lang]="language()">
      @switch (e.kind) {
        @case ('picture') {
          <div class="grid grid-cols-2 gap-3 sm:grid-cols-4" role="radiogroup" [attr.aria-label]="e.prompt">
            @for (i of optionOrder(); track i) {
              <button type="button" role="radio" [attr.aria-checked]="response() === i" [attr.aria-label]="e.options[i].alt"
                class="rounded-2xl border p-2 transition" [class]="optionClass(i)" [disabled]="locked()" (click)="pick(i)">
                <app-picture [image]="e.options[i]" size="sm" />
                @if (checked() && mode() === 'practice') { <span class="mt-1 block text-xs text-mist-400" lang="en">{{ e.options[i].alt }}</span> }
              </button>
            }
          </div>
        }
        @case ('choice') {
          <div class="grid gap-2 sm:grid-cols-2" role="radiogroup" [attr.aria-label]="e.prompt">
            @for (i of optionOrder(); track i) {
              <button type="button" role="radio" [attr.aria-checked]="response() === i"
                class="rounded-xl border px-4 py-3 text-left text-sm transition"
                [class]="optionClass(i)" [disabled]="locked()" (click)="pick(i)">
                {{ e.options[i] }}
              </button>
            }
          </div>
        }
        @case ('dialogue') {
          <ol class="space-y-2 text-sm">
            @for (line of e.lines; track $index) {
              <li class="flex gap-2">
                <span class="min-w-20 font-semibold text-mist-300">{{ line.speaker }}</span>
                @if ($index === e.gapLine) {
                  <span class="italic text-aurora-300">{{ response() !== null && response() !== undefined ? e.options[$any(response())] : '…' }}</span>
                } @else {
                  <span class="text-mist-100">{{ line.text }}</span>
                }
              </li>
            }
          </ol>
          <div class="mt-3 grid gap-2" role="radiogroup" aria-label="Choose the missing line">
            @for (i of optionOrder(); track i) {
              <button type="button" role="radio" [attr.aria-checked]="response() === i"
                class="rounded-xl border px-4 py-2.5 text-left text-sm transition"
                [class]="optionClass(i)" [disabled]="locked()" (click)="pick(i)">
                {{ e.options[i] }}
              </button>
            }
          </div>
        }
        @case ('multi') {
          <div class="grid gap-2 sm:grid-cols-2">
            @for (i of optionOrder(); track i) {
              <label class="flex cursor-pointer items-center gap-3 rounded-xl border px-4 py-3 text-sm transition"
                [class]="optionClass(i)">
                <input type="checkbox" class="accent-aurora-400" [checked]="multiPicked().includes(i)"
                  [disabled]="locked()" (change)="toggleMulti(i)" />
                {{ e.options[i] }}
              </label>
            }
          </div>
        }
        @case ('gap') {
          <p class="leading-10 text-mist-100">
            @for (part of gapParts(); track $index; let last = $last) {
              <span>{{ part }}</span>
              @if (!last) {
                <input type="text" class="field-input mx-1 inline-block w-36 py-1.5 align-baseline"
                  autocomplete="off" autocapitalize="off" spellcheck="false"
                  [attr.aria-label]="'Blank ' + ($index + 1)"
                  [class.border-aurora-400]="checked() && gapOk($index)"
                  [class.border-rose-400]="checked() && !gapOk($index)"
                  [value]="gapValues()[$index] ?? ''" [disabled]="locked()"
                  (input)="setGap($index, $any($event.target).value)"
                  (keydown.enter)="mode() === 'practice' && check()" />
              }
            }
          </p>
        }
        @case ('order') {
          <div class="min-h-12 rounded-xl border border-dashed border-white/15 p-2" aria-live="polite">
            @if (!orderPicked().length) {
              <span class="px-2 text-sm text-mist-500">Click the words in order…</span>
            }
            @for (i of orderPicked(); track $index) {
              <button type="button" class="chip m-1 border-aurora-400/40 text-white" [disabled]="locked()"
                (click)="unpickTile($index)">{{ e.words[i] }}</button>
            }
          </div>
          <div class="mt-3 flex flex-wrap">
            @for (i of tileOrder(); track i) {
              @if (!orderPicked().includes(i)) {
                <button type="button" class="chip m-1 hover:border-white/30" [disabled]="locked()"
                  (click)="pickTile(i)">{{ e.words[i] }}</button>
              }
            }
          </div>
        }
        @case ('match') {
          <div class="space-y-2">
            @for (pair of e.pairs; track $index; let i = $index) {
              <div class="grid grid-cols-[1fr_1.4fr] items-center gap-3">
                <span class="text-sm font-medium text-white">{{ pair[0] }}</span>
                <select class="field-input" [disabled]="locked()"
                  [attr.aria-label]="'Match for ' + pair[0]"
                  [class.border-aurora-400]="checked() && matchPicked()[i] === i"
                  [class.border-rose-400]="checked() && matchPicked()[i] !== i"
                  (change)="setMatch(i, $any($event.target).value)">
                  <option value="">Choose…</option>
                  @for (j of rightOrder(); track j) {
                    <option [value]="j" [selected]="matchPicked()[i] === j">{{ e.pairs[j][1] }}</option>
                  }
                </select>
              </div>
            }
          </div>
        }
        @case ('spot-error') {
          <p class="flex flex-wrap gap-1.5">
            @for (t of e.tokens; track $index) {
              <button type="button" class="rounded-lg border px-2 py-1 text-sm transition"
                [class]="tokenClass($index)" [disabled]="locked()" (click)="pick($index)">{{ t }}</button>
            }
          </p>
        }
        @case ('correct') {
          <p class="mb-2 text-sm text-mist-300 line-through decoration-rose-400/60">{{ e.sentence }}</p>
          <input type="text" class="field-input" autocomplete="off" spellcheck="false"
            aria-label="Corrected sentence" [value]="textValue()" [disabled]="locked()"
            (input)="setText($any($event.target).value)" (keydown.enter)="mode() === 'practice' && check()" />
        }
        @case ('translate') {
          @if (e.source) {
            <p class="mb-2 rounded-xl bg-white/[0.04] px-3 py-2 text-sm text-mist-200" lang="">{{ e.source }}</p>
          }
          <input type="text" class="field-input" autocomplete="off" spellcheck="false"
            aria-label="Your translation" [value]="textValue()" [disabled]="locked()"
            (input)="setText($any($event.target).value)" (keydown.enter)="mode() === 'practice' && check()" />
        }
        @case ('short') {
          <input type="text" class="field-input" autocomplete="off" spellcheck="false"
            aria-label="Your answer" [value]="textValue()" [disabled]="locked()"
            (input)="setText($any($event.target).value)" (keydown.enter)="mode() === 'practice' && check()" />
        }
        @case ('writing') {
          <textarea class="field-input min-h-40" [value]="textValue()" aria-label="Your text"
            (input)="setText($any($event.target).value); writingIssues.set(null)"></textarea>
          <p class="field-hint" [class.text-ember-400]="words() > 0 && (words() < e.minWords || words() > e.maxWords)">
            {{ words() }} words · aim for {{ e.minWords }}–{{ e.maxWords }}
          </p>
          @if (mode() === 'practice') {
            <div class="mt-3 flex flex-wrap gap-2" lang="en">
              @if (checker.consent()) {
                <button type="button" class="btn-secondary btn-sm" [disabled]="words() < 3 || checking()" (click)="checkWriting()">
                  <app-icon name="check" [size]="14" /> {{ checking() ? 'Checking…' : 'Correct my mistakes' }}
                </button>
              } @else {
                <button type="button" class="btn-secondary btn-sm" (click)="checker.setConsent(true)"
                  title="Your text is sent to languagetool.org to be checked">Allow corrections (LanguageTool)</button>
              }
            </div>
            @if (writingIssues(); as wi) {
              <app-corrected-text class="mt-3 block" lang="en" [text]="textValue()" [issues]="wi" [language]="language()" (apply)="applyWritingFix($event)" />
            }
            @if (checkError()) { <p class="field-error" lang="en">{{ checkError() }}</p> }
          }
          @if (!showModel()) {
            <button type="button" class="btn-secondary btn-sm mt-3" [disabled]="words() < 5" (click)="showModel.set(true)">
              Compare with a model answer
            </button>
          } @else {
            <div class="mt-4 grid gap-4 md:grid-cols-2">
              <div class="rounded-xl border border-white/10 p-4">
                <p class="text-xs font-semibold uppercase tracking-wide text-mist-500" lang="en">Self-check</p>
                <ul class="mt-2 space-y-2 text-sm" lang="en">
                  @for (c of e.checklist; track c) {
                    <li><label class="flex gap-2"><input type="checkbox" class="accent-aurora-400" /> {{ c }}</label></li>
                  }
                </ul>
              </div>
              <div class="rounded-xl border border-aurora-400/30 bg-aurora-400/[0.06] p-4">
                <p class="text-xs font-semibold uppercase tracking-wide text-aurora-300" lang="en">Model answer</p>
                <p class="mt-2 text-sm text-mist-100">{{ e.model }}</p>
              </div>
            </div>
            <p class="field-hint" lang="en">Guided writing is not scored automatically: other good answers are possible.</p>
          }
        }
        @case ('speaking') {
          <app-speaking-practice [exercise]="e" [language]="language()" [prepSeconds]="level() === 'A1' ? 0 : 30" [speakSeconds]="level() === 'A1' ? 0 : 60" />
        }
      }
    </div>

    @if (mode() === 'practice' && graded()) {
      @if (!checked()) {
        <button type="button" class="btn-primary btn-sm mt-4" [disabled]="!answered()" (click)="check()">
          Check
        </button>
      } @else {
        @let r = result()!;
        <div class="mt-4 rounded-xl border p-4 text-sm" role="status" lang="en"
          [class]="r.correct ? 'border-aurora-400/40 bg-aurora-400/[0.07]' : 'border-rose-400/40 bg-rose-400/[0.07]'">
          <p class="flex items-center gap-2 font-semibold" [class]="r.correct ? 'text-aurora-300' : 'text-rose-300'">
            <app-icon [name]="r.correct ? 'check' : 'x'" [size]="16" />
            {{ r.correct ? 'Correct!' : r.score > 0 ? 'Partly right' : 'Not quite' }}
          </p>
          @if (r.hint) {
            <p class="mt-1 text-ember-400">{{ r.hint }}</p>
          }
          @if (!r.correct && revealed()) {
            <p class="mt-2 text-mist-200">Answer: <strong class="text-white" [attr.lang]="language()">{{ answer() }}</strong></p>
          }
          <p class="mt-2 text-mist-300">{{ e.explanation }}</p>
          @if (!r.correct) {
            <div class="mt-3 flex flex-wrap gap-2">
              <button type="button" class="btn-secondary btn-sm" (click)="retry()">
                <app-icon name="repeat" [size]="14" /> Try again
              </button>
              @if (!revealed()) {
                <button type="button" class="btn-ghost btn-sm" (click)="revealed.set(true)">Show the answer</button>
              }
            </div>
          }
        </div>
      }
    }
  `,
})
export class ExercisePlayer {
  readonly exercise = input.required<Exercise>();
  readonly language = input.required<string>();
  readonly mode = input<'practice' | 'exam'>('practice');
  readonly level = input<CourseLevel>('A1');
  /** Exam mode: options are already shuffled by the paper; keep them as given. */
  readonly response = model<ExerciseResponse | null>(null);
  readonly graded$ = output<ExerciseOutcome>({ alias: 'graded' });

  protected readonly kindLabel = computed(() => KIND_LABEL[this.exercise().kind]);
  protected readonly graded = computed(() => isGraded(this.exercise()));

  protected readonly checked = linkedSignal({ source: this.exercise, computation: () => false });
  protected readonly revealed = linkedSignal({ source: this.exercise, computation: () => false });
  protected readonly showModel = linkedSignal({ source: this.exercise, computation: () => false });
  protected readonly result = signal<GradeResult | null>(null);
  protected readonly locked = computed(() => this.mode() === 'practice' && this.checked());

  /** Display order of options (indexes into the original list). */
  protected readonly optionOrder = computed(() => {
    const e = this.exercise();
    const n = 'options' in e ? e.options.length : 0;
    const idx = [...Array(n).keys()];
    return this.mode() === 'exam' ? idx : shuffle(idx);
  });
  protected readonly tileOrder = computed(() => {
    const e = this.exercise();
    return e.kind === 'order' ? shuffle([...e.words.keys()]) : [];
  });
  protected readonly rightOrder = computed(() => {
    const e = this.exercise();
    return e.kind === 'match' ? shuffle([...e.pairs.keys()]) : [];
  });
  protected readonly gapParts = computed(() => {
    const e = this.exercise();
    return e.kind === 'gap' ? e.text.split('___') : [];
  });

  protected readonly gapValues = computed(() => (Array.isArray(this.response()) ? (this.response() as string[]) : []));
  protected readonly multiPicked = computed(() => (Array.isArray(this.response()) ? (this.response() as number[]) : []));
  protected readonly orderPicked = this.multiPicked;
  protected readonly matchPicked = this.multiPicked;
  protected readonly textValue = computed(() => (typeof this.response() === 'string' ? (this.response() as string) : ''));
  protected readonly words = computed(() => wordCount(this.textValue()));
  protected readonly answer = computed(() => answerText(this.exercise()));

  protected readonly answered = computed(() => {
    const e = this.exercise();
    const r = this.response();
    switch (e.kind) {
      case 'gap':
        return this.gapValues().filter((v) => v?.trim()).length === this.gapParts().length - 1;
      case 'order':
        return this.orderPicked().length === e.words.length;
      case 'match':
        return e.pairs.every((_, i) => typeof this.matchPicked()[i] === 'number');
      case 'multi':
        return this.multiPicked().length > 0;
      case 'correct':
      case 'translate':
      case 'short':
        return this.textValue().trim().length > 0;
      default:
        return r !== null && r !== undefined;
    }
  });

  protected readonly checker = inject(WritingChecker);
  protected readonly writingIssues = linkedSignal<Exercise, WritingIssue[] | null>({ source: this.exercise, computation: () => null });
  protected readonly checking = signal(false);
  protected readonly checkError = signal('');

  protected async checkWriting() {
    this.checking.set(true);
    this.checkError.set('');
    try {
      this.writingIssues.set(await this.checker.check(this.language() as never, this.textValue()));
    } catch (e) {
      this.checkError.set(e instanceof Error ? e.message : 'The check failed.');
    } finally {
      this.checking.set(false);
    }
  }

  protected applyWritingFix({ issue, replacement }: { issue: WritingIssue; replacement: string }) {
    const t = this.textValue();
    const delta = replacement.length - issue.length;
    this.writingIssues.update((l) =>
      (l ?? []).filter((i) => i !== issue).map((i) => (i.offset > issue.offset ? { ...i, offset: i.offset + delta } : i)),
    );
    this.response.set(t.slice(0, issue.offset) + replacement + t.slice(issue.offset + issue.length));
  }

  protected pick(i: number) {
    this.response.set(i);
  }
  protected toggleMulti(i: number) {
    const cur = this.multiPicked();
    this.response.set(cur.includes(i) ? cur.filter((x) => x !== i) : [...cur, i]);
  }
  protected setGap(i: number, value: string) {
    const next = [...this.gapValues()];
    next[i] = value;
    this.response.set(next);
  }
  protected pickTile(i: number) {
    this.response.set([...this.orderPicked(), i]);
  }
  protected unpickTile(pos: number) {
    this.response.set(this.orderPicked().filter((_, p) => p !== pos));
  }
  protected setMatch(i: number, value: string) {
    const next = [...this.matchPicked()];
    next[i] = value === '' ? (undefined as unknown as number) : Number(value);
    this.response.set(next);
  }
  protected setText(value: string) {
    this.response.set(value);
  }

  protected check() {
    const e = this.exercise();
    if (!isGraded(e) || !this.answered()) return;
    const response = this.response()!;
    const result = grade(e, response);
    this.result.set(result);
    this.checked.set(true);
    this.graded$.emit({ exercise: e, response, result });
  }

  protected retry() {
    this.checked.set(false);
    this.revealed.set(false);
    this.result.set(null);
    this.response.set(null);
  }

  protected gapOk(i: number): boolean {
    const e = this.exercise();
    if (e.kind !== 'gap') return false;
    return grade({ ...e, answers: [e.answers[i]] }, [this.gapValues()[i] ?? '']).correct;
  }

  protected optionClass(i: number): string {
    const e = this.exercise();
    const selected =
      e.kind === 'multi' ? this.multiPicked().includes(i) : this.response() === i;
    if (this.mode() === 'practice' && this.checked()) {
      const right =
        e.kind === 'multi' ? e.answers.includes(i) : 'answer' in e && e.answer === i;
      if (right && (selected || this.revealed() || this.result()?.correct)) {
        return 'border-aurora-400/60 bg-aurora-400/10 text-white';
      }
      if (selected && !right) return 'border-rose-400/60 bg-rose-400/10 text-white';
      return 'border-white/10 text-mist-400';
    }
    return selected
      ? 'border-aurora-400/60 bg-aurora-400/10 text-white'
      : 'border-white/10 text-mist-100 hover:border-white/25';
  }

  protected tokenClass(i: number): string {
    const e = this.exercise();
    if (e.kind !== 'spot-error') return '';
    if (this.mode() === 'practice' && this.checked()) {
      if (i === e.wrong && (this.result()?.correct || this.revealed())) return 'border-aurora-400/60 bg-aurora-400/10 text-white';
      if (i === this.response() && i !== e.wrong) return 'border-rose-400/60 bg-rose-400/10 text-white';
      return 'border-transparent text-mist-400';
    }
    return this.response() === i
      ? 'border-aurora-400/60 bg-aurora-400/10 text-white'
      : 'border-white/10 text-mist-100 hover:border-white/25';
  }
}
