import {
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  inject,
  input,
  linkedSignal,
  signal,
  viewChild,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { Flag } from '../../../shared/components/flag/flag';
import { Icon } from '../../../shared/components/icon/icon';
import { EmptyState } from '../../../shared/components/states/states';
import type { CourseLevel } from '../../../shared/models';
import { COURSE_LEVELS, WRITING_RUBRIC } from '../../../shared/models';
import { isCourseLanguage } from '../data';
import { ActivityTracker } from '../services/activity-tracker';
import { LearningService } from '../services/learning.service';
import { CorrectedText } from '../writing/corrected-text';
import { phrasesFor, PRACTICE_PROMPTS, type PracticePrompt } from '../writing/practice-prompts';
import { estimateLevel, MIN_WORDS_FOR_LEVEL, words, type LevelEstimate } from '../writing/writing-analysis';
import { type AiFeedback, countsAsError, WritingChecker, type WritingIssue } from '../writing/writing-checker';
import { asLanguage, languageName } from './shared';

const draftKey = (lang: string) => `wollyo.writing.draft.${lang}`;

/**
 * Writing coach: practise a task (or write freely), get corrections highlighted in the text,
 * an indicative CEFR level with what to improve, and, when enabled, detailed AI feedback.
 */
@Component({
  selector: 'app-writing-coach',
  imports: [RouterLink, Icon, Flag, EmptyState, CorrectedText],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [ActivityTracker],
  template: `
    @if (!valid()) {
      <app-empty-state icon="file-text" heading="Writing coach not available" message="The writing coach supports English, French, German and Spanish.">
        <a routerLink="/dashboard/learn" class="btn-primary">All courses</a>
      </app-empty-state>
    } @else {
      <a [routerLink]="['/dashboard/learn', lang()]" class="inline-flex items-center gap-1 text-sm text-mist-400 hover:text-white">
        <app-icon name="arrow-left" [size]="14" /> {{ name() }} course
      </a>
      <header class="mt-3 flex flex-wrap items-center gap-3">
        <app-flag [language]="lang()" [width]="32" />
        <div class="flex-1">
          <h1 class="text-2xl font-semibold tracking-tight">Writing coach</h1>
          <p class="text-sm text-mist-400">Write, get your mistakes corrected and see your writing level.</p>
        </div>
        <label class="flex items-center gap-2 text-sm text-mist-400">
          Level
          <select class="field-input w-auto min-w-20 py-1.5" aria-label="Target level" (change)="setLevel($any($event.target).value)">
            @for (l of levels; track l) { <option [value]="l" [selected]="l === level()">{{ l }}</option> }
          </select>
        </label>
      </header>

      <!-- Task picker -->
      <section class="mt-6" aria-labelledby="task-h">
        <h2 id="task-h" class="sr-only">Choose a task</h2>
        <div class="flex flex-wrap gap-2">
          @for (p of prompts(); track p.id) {
            <button type="button" class="chip px-3 py-1.5 text-sm" [attr.aria-pressed]="prompt()?.id === p.id"
              [class.border-aurora-400]="prompt()?.id === p.id" [class.text-white]="prompt()?.id === p.id" (click)="prompt.set(p)">{{ p.title }}</button>
          }
          <button type="button" class="chip px-3 py-1.5 text-sm" [attr.aria-pressed]="!prompt()"
            [class.border-aurora-400]="!prompt()" (click)="prompt.set(null)">Free writing</button>
        </div>
      </section>

      <div class="mt-4 grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
        <section class="min-w-0">
          <div class="surface p-5">
            @if (prompt(); as p) {
              <p class="font-semibold text-white">{{ p.task }}</p>
              <ul class="mt-2 space-y-1 text-sm">
                @for (pt of p.points; track pt) {
                  <li><label class="flex gap-2 text-mist-300"><input type="checkbox" class="accent-aurora-400" /> {{ pt }}</label></li>
                }
              </ul>
              <p class="mt-2 text-xs text-mist-500">{{ p.words[0] }}–{{ p.words[1] }} words</p>
            } @else {
              <p class="text-sm text-mist-300">Write about anything: an email, a story, your opinion… The coach corrects it and estimates your level.</p>
            }

            <textarea #editor class="field-input mt-4 min-h-72 text-base leading-7" [attr.lang]="lang()" spellcheck="false"
              aria-label="Your text" placeholder="Start writing here…" [value]="text()" (input)="onInput($any($event.target).value)"></textarea>
            <div class="mt-2 flex flex-wrap items-center gap-3 text-xs text-mist-500">
              <span [class.text-ember-400]="!!prompt() && wordCount() > 0 && (wordCount() < prompt()!.words[0] || wordCount() > prompt()!.words[1])">{{ wordCount() }} words</span>
              <span>Draft saved on this device</span>
            </div>

            @if (!checker.consent()) {
              <div class="mt-4 rounded-xl border border-white/10 bg-white/[0.03] p-4 text-sm">
                <p class="text-mist-200">
                  Grammar and spelling corrections use <strong class="text-white">LanguageTool</strong> (languagetool.org):
                  your text is sent to their server to be checked. Don’t include personal information you don’t want to share.
                </p>
                <div class="mt-3 flex flex-wrap gap-2">
                  <button type="button" class="btn-primary btn-sm" (click)="checker.setConsent(true)">Allow corrections</button>
                  <button type="button" class="btn-ghost btn-sm" [disabled]="wordCount() < 1" (click)="analyse(false)">Only estimate my level (no correction)</button>
                </div>
              </div>
            }

            <div class="mt-4 flex flex-wrap gap-2">
              <button type="button" class="btn-primary" [disabled]="busy() || wordCount() < 3 || !checker.consent()" (click)="analyse(true)">
                <app-icon name="check" [size]="16" /> {{ busy() ? 'Checking…' : 'Check my writing' }}
              </button>
              @if (checker.aiAvailable) {
                <button type="button" class="btn-secondary" [disabled]="aiBusy() || wordCount() < 10" (click)="askAi()">
                  <app-icon name="sparkles" [size]="16" /> {{ aiBusy() ? 'Analysing…' : 'Detailed AI feedback' }}
                </button>
              }
            </div>
            @if (error()) { <p class="field-error mt-3">{{ error() }}</p> }
          </div>

          <!-- Corrections -->
          @if (issues() !== null) {
            <section class="surface mt-4 p-5" aria-labelledby="corr-h">
              <h2 id="corr-h" class="font-sans text-base font-semibold">Corrections</h2>
              @if (stale()) {
                <p class="mt-2 text-sm text-ember-400">You edited the text since the last check. Check again to update the corrections.</p>
              } @else {
                <app-corrected-text class="mt-3 block" [text]="text()" [issues]="issues()!" [language]="lang()" (apply)="applyFix($event)" />
                <p class="mt-3 text-xs text-mist-500">Automatic checkers miss some mistakes and occasionally flag correct text. Use your judgement.</p>
              }
            </section>
          }

          <!-- AI feedback -->
          @if (ai(); as f) {
            <section class="surface mt-4 p-5" aria-labelledby="ai-h">
              <h2 id="ai-h" class="flex items-center gap-2 font-sans text-base font-semibold"><app-icon name="sparkles" [size]="16" /> AI feedback</h2>
              <div class="mt-3 flex flex-wrap items-center gap-4">
                <span class="grid size-16 place-items-center rounded-full border-[4px] border-double border-aurora-400/70 font-display text-xl font-semibold text-white">{{ f.level }}</span>
                <ul class="grid flex-1 gap-1 text-sm sm:grid-cols-2">
                  @for (c of rubric; track c.key) { <li class="text-mist-300">{{ c.label }}: <strong class="text-white">{{ f.rubric[c.key] }}/5</strong></li> }
                </ul>
              </div>
              @if (f.issues.length) {
                <h3 class="mt-5 text-xs font-semibold uppercase tracking-wide text-mist-500">Corrections with explanations</h3>
                <app-corrected-text class="mt-2 block" [text]="aiText()" [issues]="f.issues" [language]="lang()" (apply)="applyAiFix($event)" />
              }
              <div class="mt-5 grid gap-4 sm:grid-cols-2 text-sm">
                <div><p class="font-semibold text-aurora-300">Strengths</p><ul class="mt-1 list-disc pl-5 text-mist-300">@for (s of f.strengths; track s) { <li>{{ s }}</li> }</ul></div>
                <div><p class="font-semibold text-ember-400">Next steps</p><ul class="mt-1 list-disc pl-5 text-mist-300">@for (s of f.nextSteps; track s) { <li>{{ s }}</li> }</ul></div>
              </div>
              <details class="mt-4 text-sm">
                <summary class="cursor-pointer text-mist-200">Improved version</summary>
                <p class="mt-2 whitespace-pre-wrap rounded-xl bg-aurora-400/[0.06] p-4 text-mist-100" [attr.lang]="lang()">{{ f.improved }}</p>
              </details>
              <p class="mt-3 text-xs text-mist-500">AI-assisted feedback (Claude). It can make mistakes; it doesn’t change any exam result.</p>
            </section>
          }
        </section>

        <!-- Level & help -->
        <aside class="space-y-4">
          @if (estimate(); as e) {
            <section class="surface p-5" aria-labelledby="lvl-h">
              <h2 id="lvl-h" class="font-sans text-base font-semibold">Your writing level</h2>
              @if (e.tooShort) {
                <p class="mt-2 text-sm text-mist-400">Write at least {{ minWords }} words to get a level estimate.</p>
              } @else {
                <p class="mt-2 flex items-center gap-3">
                  <span class="grid size-14 place-items-center rounded-full border-[4px] border-double border-aurora-400/70 font-display text-lg font-semibold text-white">{{ e.level }}</span>
                  <span class="text-xs text-mist-400">Indicative estimate from measurable features. It doesn’t judge your ideas or the task.</span>
                </p>
              }
              <ul class="mt-4 space-y-3 text-sm">
                @for (d of e.dimensions; track d.key) {
                  <li>
                    <p class="flex justify-between"><span class="text-mist-200">{{ d.label }}</span><strong class="text-white">{{ d.level }}</strong></p>
                    <p class="text-xs text-mist-500">{{ d.detail }}</p>
                    @if (d.tip) { <p class="mt-0.5 text-xs text-aurora-300">{{ d.tip }}</p> }
                  </li>
                }
              </ul>
            </section>
          }

          <section class="surface p-5" aria-labelledby="help-h">
            <h2 id="help-h" class="flex items-center gap-2 font-sans text-base font-semibold"><app-icon name="sparkles" [size]="16" /> Help</h2>
            @if (prompt(); as p) {
              <p class="mt-3 text-xs font-semibold uppercase tracking-wide text-mist-500">Plan</p>
              <ol class="mt-1 list-decimal space-y-1 pl-5 text-sm text-mist-300">
                @for (s of p.plan; track s) { <li>{{ s }}</li> }
              </ol>
            }
            <p class="mt-4 text-xs font-semibold uppercase tracking-wide text-mist-500">Useful phrases ({{ level() }})</p>
            @for (g of phrases(); track g.label) {
              <p class="mt-2 text-xs text-mist-400">{{ g.label }}</p>
              <div class="mt-1 flex flex-wrap gap-1">
                @for (ph of g.phrases; track ph) {
                  <button type="button" class="chip hover:border-white/30" [attr.lang]="lang()" [attr.aria-label]="'Insert ' + ph" (click)="insert(ph)">{{ ph }}</button>
                }
              </div>
            }
            <p class="mt-3 text-xs text-mist-500">Click a phrase to insert it where your cursor is.</p>
          </section>

          @if (history().length) {
            <section class="surface p-5" aria-labelledby="hist-h">
              <h2 id="hist-h" class="font-sans text-base font-semibold">Your progress</h2>
              <ul class="mt-3 space-y-2 text-sm">
                @for (h of history(); track h.id) {
                  <li class="flex items-center gap-2">
                    <span class="w-20 text-xs text-mist-500">{{ date(h.at) }}</span>
                    <span class="flex-1 truncate text-mist-200">{{ h.title }}</span>
                    <span class="text-xs text-mist-400">{{ h.issues }} issues</span>
                    <strong class="w-8 text-right text-white">{{ h.aiLevel ?? h.indicativeLevel ?? '–' }}</strong>
                  </li>
                }
              </ul>
            </section>
          }
        </aside>
      </div>
    }
  `,
})
export class WritingCoach {
  private readonly learning = inject(LearningService);
  protected readonly checker = inject(WritingChecker);
  private readonly tracker = inject(ActivityTracker);
  private readonly editor = viewChild<ElementRef<HTMLTextAreaElement>>('editor');

  readonly lang = input.required<string>();
  protected readonly valid = computed(() => isCourseLanguage(this.lang()));
  protected readonly language = computed(() => asLanguage(this.lang()));
  protected readonly name = computed(() => languageName(this.lang()));
  protected readonly levels = COURSE_LEVELS;
  protected readonly rubric = WRITING_RUBRIC;
  protected readonly minWords = MIN_WORDS_FOR_LEVEL;

  protected readonly level = linkedSignal<CourseLevel>(() => {
    this.learning.data();
    return this.valid() ? this.learning.currentLevel(this.language()) : 'A1';
  });
  protected readonly prompts = computed(() => PRACTICE_PROMPTS.filter((p) => p.level === this.level()));
  protected readonly prompt = linkedSignal<PracticePrompt | null>(() => this.prompts()[0] ?? null);
  protected readonly phrases = computed(() => (this.valid() ? phrasesFor(this.language(), this.level()) : []));

  protected readonly text = linkedSignal(() => readDraft(this.lang()));
  protected readonly wordCount = computed(() => words(this.text()).length);
  protected readonly issues = signal<WritingIssue[] | null>(null);
  protected readonly stale = signal(false);
  protected readonly estimate = signal<LevelEstimate | null>(null);
  protected readonly ai = signal<AiFeedback | null>(null);
  protected readonly aiText = signal('');
  protected readonly busy = signal(false);
  protected readonly aiBusy = signal(false);
  protected readonly error = signal('');

  protected readonly history = computed(() =>
    [...(this.learning.data().writings ?? [])]
      .filter((w) => w.language === this.lang())
      .reverse()
      .slice(0, 8)
      .map((w) => ({ ...w, title: PRACTICE_PROMPTS.find((p) => p.id === w.promptId)?.title ?? 'Free writing' })),
  );

  protected setLevel(l: string) {
    this.level.set(l as CourseLevel);
  }

  protected onInput(value: string) {
    this.text.set(value);
    if (this.issues() !== null) this.stale.set(true);
    writeDraft(this.lang(), value);
    this.tracker.start(this.language());
  }

  protected insert(phrase: string) {
    const el = this.editor()?.nativeElement;
    const t = this.text();
    const at = el ? el.selectionStart : t.length;
    const before = t.slice(0, at);
    const sep = before && !/\s$/.test(before) ? ' ' : '';
    const next = `${before}${sep}${phrase} ${t.slice(at)}`;
    this.onInput(next);
    queueMicrotask(() => {
      if (!el) return;
      const pos = before.length + sep.length + phrase.length + 1;
      el.focus();
      el.setSelectionRange(pos, pos);
    });
  }

  /** Checks grammar (when allowed), estimates the level and saves the attempt. */
  protected async analyse(withChecker: boolean) {
    this.busy.set(true);
    this.error.set('');
    const text = this.text();
    try {
      const issues = withChecker ? await this.checker.check(this.language(), text) : null;
      this.issues.set(issues);
      this.stale.set(false);
      const errors = issues ? issues.filter(countsAsError).length : null;
      const est = estimateLevel(this.language(), text, errors);
      this.estimate.set(est);
      await this.learning.saveWriting({
        language: this.language(),
        targetLevel: this.level(),
        promptId: this.prompt()?.id ?? null,
        text,
        words: est.metrics.words,
        issues: errors ?? 0,
        indicativeLevel: est.level,
        aiLevel: null,
      });
    } catch (e) {
      this.error.set(e instanceof Error ? e.message : 'The check failed.');
    } finally {
      this.busy.set(false);
    }
  }

  protected async askAi() {
    this.aiBusy.set(true);
    this.error.set('');
    const text = this.text();
    try {
      const f = await this.checker.aiFeedback(this.language(), this.level(), text, this.prompt()?.task ?? null);
      this.aiText.set(text);
      this.ai.set(f);
      const est = estimateLevel(this.language(), text, f.issues.filter(countsAsError).length);
      await this.learning.saveWriting({
        language: this.language(),
        targetLevel: this.level(),
        promptId: this.prompt()?.id ?? null,
        text,
        words: est.metrics.words,
        issues: f.issues.filter(countsAsError).length,
        indicativeLevel: est.level,
        aiLevel: f.level,
      });
    } catch (e) {
      this.error.set(e instanceof Error ? e.message : 'AI feedback failed.');
    } finally {
      this.aiBusy.set(false);
    }
  }

  /** Applies a suggestion and shifts the remaining issues so their highlights stay in place. */
  protected applyFix({ issue, replacement }: { issue: WritingIssue; replacement: string }) {
    const t = this.text();
    const next = t.slice(0, issue.offset) + replacement + t.slice(issue.offset + issue.length);
    const delta = replacement.length - issue.length;
    this.issues.update((list) =>
      (list ?? [])
        .filter((i) => i !== issue)
        .map((i) => (i.offset > issue.offset ? { ...i, offset: i.offset + delta } : i)),
    );
    this.text.set(next);
    writeDraft(this.lang(), next);
  }

  protected applyAiFix({ issue, replacement }: { issue: WritingIssue; replacement: string }) {
    const original = this.aiText().slice(issue.offset, issue.offset + issue.length);
    const at = this.text().indexOf(original);
    if (at >= 0) this.applyFix({ issue: { ...issue, offset: at }, replacement });
    const t = this.aiText();
    this.aiText.set(t.slice(0, issue.offset) + replacement + t.slice(issue.offset + issue.length));
    const delta = replacement.length - issue.length;
    this.ai.update((f) =>
      f && {
        ...f,
        issues: f.issues
          .filter((i) => i !== issue)
          .map((i) => (i.offset > issue.offset ? { ...i, offset: i.offset + delta } : i)),
      },
    );
  }

  protected date(iso: string) {
    return new Date(iso).toLocaleDateString(undefined, { day: 'numeric', month: 'short' });
  }
}

function readDraft(lang: string): string {
  try {
    return localStorage.getItem(draftKey(lang)) ?? '';
  } catch {
    return '';
  }
}

function writeDraft(lang: string, text: string) {
  try {
    localStorage.setItem(draftKey(lang), text);
  } catch {
    // Not saved: the text stays in the page.
  }
}
