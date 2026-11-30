import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SpeechService } from '../../../core/services/speech.service';
import { Flag } from '../../../shared/components/flag/flag';
import { Icon } from '../../../shared/components/icon/icon';
import { matchText, shuffle } from '../engine/grading';
import { isDue, review, type ReviewGrade } from '../engine/srs';
import { ActivityTracker } from '../services/activity-tracker';
import { LearningService, type VocabCard } from '../services/learning.service';
import { asLanguage, languageName } from './shared';

const GRADES: { grade: ReviewGrade; label: string; cls: string }[] = [
  { grade: 0, label: 'Again', cls: 'border-rose-400/50 text-rose-300' },
  { grade: 1, label: 'Hard', cls: 'border-ember-400/50 text-ember-400' },
  { grade: 2, label: 'Good', cls: 'border-aurora-400/50 text-aurora-300' },
  { grade: 3, label: 'Easy', cls: 'border-sky-400/50 text-sky-300' },
];

@Component({
  selector: 'app-vocab-trainer',
  imports: [RouterLink, Icon, Flag],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [ActivityTracker],
  template: `
    <a [routerLink]="['/dashboard/learn', lang()]" class="inline-flex items-center gap-1 text-sm text-mist-400 hover:text-white">
      <app-icon name="arrow-left" [size]="14" /> {{ name() }} course
    </a>
    <header class="mt-3 flex flex-wrap items-center gap-3">
      <app-flag [language]="lang()" [width]="32" />
      <h1 class="flex-1 text-2xl font-semibold tracking-tight">Vocabulary trainer</h1>
    </header>

    <dl class="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
      <div class="surface p-4"><dt class="text-xs text-mist-500">Words</dt><dd class="font-display text-2xl font-semibold text-white">{{ cards().length }}</dd></div>
      <div class="surface p-4"><dt class="text-xs text-mist-500">Due now</dt><dd class="font-display text-2xl font-semibold text-white">{{ due().length }}</dd></div>
      <div class="surface p-4"><dt class="text-xs text-mist-500">Mastered</dt><dd class="font-display text-2xl font-semibold text-white">{{ masteredCount() }}</dd></div>
      <div class="surface p-4"><dt class="text-xs text-mist-500">Recall (30 days)</dt><dd class="font-display text-2xl font-semibold text-white">{{ accuracy() === null ? '—' : accuracy() + '%' }}</dd></div>
    </dl>

    @if (!cards().length) {
      <p class="surface mt-6 p-6 text-sm text-mist-400">
        No words yet. In a lesson’s Vocabulary section, use “Save words to my trainer”.
      </p>
    } @else if (queue().length) {
      @let c = queue()[0];
      <section class="surface mt-6 p-6" aria-live="polite">
        <p class="text-xs text-mist-500">{{ queue().length }} left in this session · {{ mode() === 'cards' ? 'Flashcards' : 'In context' }}</p>
        @if (mode() === 'cards') {
          <div class="mt-4 text-center">
            <p class="font-display text-3xl font-semibold text-white" [attr.lang]="lang()">{{ c.term }}</p>
            <button type="button" class="mt-2 text-mist-500 hover:text-aurora-300" aria-label="Listen" (click)="say(c.term)"><app-icon name="volume" [size]="18" /></button>
            @if (flipped()) {
              <p class="mt-4 text-lg text-mist-100">{{ c.translation }}</p>
              <p class="mt-2 text-sm text-mist-400" [attr.lang]="lang()">{{ c.example }}</p>
            }
          </div>
        } @else {
          @let cl = cloze(c);
          <p class="mt-4 text-sm text-mist-400">{{ c.translation }}</p>
          <p class="mt-2 text-lg text-white" [attr.lang]="lang()">{{ cl.before }}<span class="mx-1 inline-block min-w-16 border-b border-aurora-400 text-aurora-300">{{ flipped() ? c.term : '' }}</span>{{ cl.after }}</p>
          @if (!flipped()) {
            <input class="field-input mt-4" [attr.lang]="lang()" aria-label="Missing word" autocomplete="off" spellcheck="false"
              [value]="typed()" (input)="typed.set($any($event.target).value)" (keydown.enter)="checkTyped(c)" />
          } @else {
            <p class="mt-3 text-sm" [class]="typedOk() ? 'text-aurora-300' : 'text-rose-300'">{{ typedOk() ? 'Correct!' : 'Answer: ' + c.term }}{{ typedHint() ? ' · ' + typedHint() : '' }}</p>
          }
        }

        <div class="mt-6 flex flex-wrap justify-center gap-2">
          @if (!flipped()) {
            @if (mode() === 'cards') {
              <button type="button" class="btn-primary" (click)="flipped.set(true)">Show answer</button>
            } @else {
              <button type="button" class="btn-primary" [disabled]="!typed().trim()" (click)="checkTyped(c)">Check</button>
            }
          } @else if (mode() === 'cards') {
            @for (g of grades; track g.grade) {
              <button type="button" class="btn rounded-full border px-4 py-2 text-sm" [class]="g.cls" (click)="rate(c, g.grade)">
                {{ g.label }} <span class="text-xs opacity-70">· {{ preview(c, g.grade) }}</span>
              </button>
            }
          } @else {
            <button type="button" class="btn-primary" (click)="rate(c, typedOk() ? 2 : 0)">Next</button>
          }
        </div>
        <div class="mt-5 flex justify-center gap-3 text-xs">
          <button type="button" class="text-mist-400 hover:text-white" (click)="flag(c, c.flag === 'difficult' ? 'none' : 'difficult')">{{ c.flag === 'difficult' ? 'Unmark difficult' : 'Mark as difficult' }}</button>
          <button type="button" class="text-mist-400 hover:text-white" (click)="flag(c, 'mastered'); skip()">I know this word (mastered)</button>
        </div>
      </section>
    } @else {
      <section class="surface mt-6 flex flex-wrap items-center gap-3 p-6">
        <p class="flex-1 text-sm text-mist-300">{{ due().length ? due().length + ' words are due.' : 'Nothing is due right now. Well done!' }}</p>
        <button type="button" class="btn-primary btn-sm" [disabled]="!due().length" (click)="begin('cards', due())">Review with flashcards</button>
        <button type="button" class="btn-secondary btn-sm" [disabled]="!contextable().length" (click)="begin('context', due().length ? due() : contextable())">Practise in context</button>
        <button type="button" class="btn-ghost btn-sm" [disabled]="!difficult().length" (click)="begin('cards', difficult())">Difficult words ({{ difficult().length }})</button>
      </section>
    }

    @if (cards().length) {
      <h2 class="mt-10 font-sans text-base font-semibold">All words</h2>
      <ul class="mt-3 divide-y divide-white/[0.06] text-sm">
        @for (c of cards(); track c.id) {
          <li class="flex flex-wrap items-center gap-3 py-2.5">
            <span class="min-w-32 font-semibold text-white" [attr.lang]="lang()">{{ c.term }}</span>
            <span class="flex-1 text-mist-400">{{ c.translation }}</span>
            @if (c.flag !== 'none') { <span class="chip">{{ c.flag }}</span> }
            <span class="text-xs text-mist-500">next {{ nextLabel(c) }}</span>
          </li>
        }
      </ul>
    }
  `,
})
export class VocabTrainer {
  private readonly learning = inject(LearningService);
  private readonly speech = inject(SpeechService);
  private readonly tracker = inject(ActivityTracker);

  readonly lang = input.required<string>();
  protected readonly name = computed(() => languageName(this.lang()));
  protected readonly grades = GRADES;

  protected readonly cards = computed(() =>
    this.learning.data().vocab.filter((c) => c.language === this.lang()),
  );
  protected readonly due = computed(() =>
    this.cards().filter((c) => c.flag !== 'mastered' && isDue(c.srs)),
  );
  protected readonly difficult = computed(() => this.cards().filter((c) => c.flag === 'difficult'));
  protected readonly masteredCount = computed(
    () => this.cards().filter((c) => c.flag === 'mastered' || c.srs.intervalDays >= 21).length,
  );
  protected readonly contextable = computed(() => this.cards().filter((c) => this.cloze(c).found));
  protected readonly accuracy = computed(() => {
    const ids = new Set(this.cards().map((c) => c.id));
    const since = Date.now() - 30 * 86_400_000;
    const r = this.learning.data().vocabReviews.filter((x) => ids.has(x.cardId) && Date.parse(x.at) >= since);
    return r.length ? Math.round((r.filter((x) => x.grade > 0).length / r.length) * 100) : null;
  });

  protected readonly queue = signal<VocabCard[]>([]);
  protected readonly mode = signal<'cards' | 'context'>('cards');
  protected readonly flipped = signal(false);
  protected readonly typed = signal('');
  protected readonly typedOk = signal(false);
  protected readonly typedHint = signal('');

  protected begin(mode: 'cards' | 'context', cards: VocabCard[]) {
    this.mode.set(mode);
    this.queue.set(shuffle(mode === 'context' ? cards.filter((c) => this.cloze(c).found) : cards).slice(0, 20));
    this.reset();
    this.tracker.start(asLanguage(this.lang()));
  }

  private reset() {
    this.flipped.set(false);
    this.typed.set('');
    this.typedOk.set(false);
    this.typedHint.set('');
  }

  /** The example sentence (target-language part) with the term blanked out. */
  protected cloze(c: VocabCard) {
    const sentence = c.example.split(' — ')[0];
    const term = c.term.replace(/[.!?…]+$/, '');
    const i = sentence.toLowerCase().indexOf(term.toLowerCase());
    return i < 0 || term.length < 2
      ? { found: false, before: sentence, after: '' }
      : { found: true, before: sentence.slice(0, i), after: sentence.slice(i + term.length) };
  }

  protected checkTyped(c: VocabCard) {
    const r = matchText(this.typed(), [c.term.replace(/[.!?…]+$/, '')]);
    this.typedOk.set(r.correct);
    this.typedHint.set(r.hint ?? '');
    this.flipped.set(true);
  }

  protected async rate(c: VocabCard, grade: ReviewGrade) {
    await this.learning.reviewCard(c.id, grade);
    // A forgotten card comes back at the end of this session.
    this.queue.update((q) => (grade === 0 ? [...q.slice(1), c] : q.slice(1)));
    this.reset();
  }

  protected skip() {
    this.queue.update((q) => q.slice(1));
    this.reset();
  }

  protected flag(c: VocabCard, flag: VocabCard['flag']) {
    void this.learning.flagCard(c.id, flag);
  }

  protected preview(c: VocabCard, grade: ReviewGrade): string {
    const next = review(c.srs, grade);
    return grade === 0 ? '10 min' : `${next.intervalDays} d`;
  }

  protected nextLabel(c: VocabCard): string {
    const days = Math.ceil((Date.parse(c.srs.dueAt) - Date.now()) / 86_400_000);
    return days <= 0 ? 'now' : days === 1 ? 'tomorrow' : `in ${days} days`;
  }

  protected say(text: string) {
    void this.speech.speakLine(text, this.lang(), 0.85).catch(() => undefined);
  }
}
