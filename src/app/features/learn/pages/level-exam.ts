import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  input,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { Flag } from '../../../shared/components/flag/flag';
import { Icon } from '../../../shared/components/icon/icon';
import { EmptyState } from '../../../shared/components/states/states';
import type { CourseLevel, ExamSection, ExerciseResponse } from '../../../shared/models';
import { COURSE_LEVELS, EXAM_SECTION_LABELS, EXAM_SECTIONS, WRITING_RUBRIC } from '../../../shared/models';
import { courseLessons, LEVEL_INFO } from '../data';
import { EXAM_BLUEPRINTS, examOutcome } from '../engine/exam-paper';
import { wordCount } from '../engine/grading';
import { estimateLevel } from '../writing/writing-analysis';
import { LearningService, type ExamSession } from '../services/learning.service';
import { AudioPlayer } from '../ui/audio-player';
import { ExercisePlayer } from '../ui/exercise-player';
import { ModeNotice } from '../ui/mode-notice';
import { asLanguage, courseFor, languageName } from './shared';

type Step = 'loading' | 'intro' | 'exam' | 'results';

const SECTION_SKILL: Record<ExamSection, string[]> = {
  reading: ['reading'],
  listening: ['listening'],
  grammar: ['grammar', 'vocabulary'],
  writing: ['writing'],
};

@Component({
  selector: 'app-level-exam',
  imports: [RouterLink, Icon, Flag, EmptyState, ExercisePlayer, AudioPlayer, ModeNotice],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (missing() || !validLevel()) {
      <app-empty-state icon="award" heading="Exam not found" message="Level exams exist for A1, A2, B1, B2 and C1.">
        <a routerLink="/dashboard/learn" class="btn-primary">All courses</a>
      </app-empty-state>
    } @else {
      <a [routerLink]="['/dashboard/learn', lang()]" class="inline-flex items-center gap-1 text-sm text-mist-400 hover:text-white">
        <app-icon name="arrow-left" [size]="14" /> {{ name() }} course
      </a>
      @switch (step()) {
        @case ('loading') {
          <div class="skeleton mt-4 h-60"></div>
        }

        <!-- ─────────────── Before starting ─────────────── -->
        @case ('intro') {
          <div class="surface mt-4 p-6 sm:p-8">
            <div class="flex items-center gap-3">
              <app-flag [language]="lang()" [width]="36" />
              <div>
                <p class="eyebrow">Final level examination</p>
                <h1 class="font-display text-2xl font-semibold">{{ name() }} {{ level() }} · {{ info().name }}</h1>
              </div>
            </div>
            <p class="mt-3 text-mist-300">{{ info().goal }}</p>

            <dl class="mt-6 grid grid-cols-2 gap-3 text-center sm:grid-cols-4">
              <div class="rounded-2xl border border-white/[0.07] p-3"><dt class="text-xs text-mist-500">Time</dt><dd class="font-display text-lg font-semibold text-white">{{ blueprint().minutes }} min</dd></div>
              <div class="rounded-2xl border border-white/[0.07] p-3"><dt class="text-xs text-mist-500">Sections</dt><dd class="font-display text-lg font-semibold text-white">4</dd></div>
              <div class="rounded-2xl border border-white/[0.07] p-3"><dt class="text-xs text-mist-500">To pass</dt><dd class="font-display text-lg font-semibold text-white">{{ learning.rules().examPassPct }}%</dd></div>
              <div class="rounded-2xl border border-white/[0.07] p-3"><dt class="text-xs text-mist-500">Each section</dt><dd class="font-display text-lg font-semibold text-white">≥ {{ learning.rules().sectionMinPct }}%</dd></div>
            </dl>

            <ol class="mt-6 space-y-3 text-sm">
              <li><strong class="text-white">1. Reading</strong> <span class="text-mist-400">· about {{ blueprint().readingQuestions }} questions on short texts: main idea, details, vocabulary in context.</span></li>
              <li><strong class="text-white">2. Listening</strong> <span class="text-mist-400">· about {{ blueprint().listeningQuestions }} questions on recordings (browser voice; you can replay).</span></li>
              <li><strong class="text-white">3. Grammar &amp; vocabulary</strong> <span class="text-mist-400">· up to {{ blueprint().grammarItems }} items: completion, sentence building, word choice.</span></li>
              <li><strong class="text-white">4. Writing</strong> <span class="text-mist-400">· one task, evaluated with a published rubric (task, organisation, range, accuracy; 0–5 each).</span></li>
            </ol>

            <div class="mt-6 rounded-2xl border border-white/[0.07] bg-white/[0.02] p-4 text-sm">
              <p class="font-semibold text-white">Rules</p>
              <ul class="mt-2 list-disc space-y-1 pl-5 text-mist-400">
                <li>The timer runs for {{ blueprint().minutes }} minutes. The exam is submitted automatically when it ends.</li>
                <li>Answers are saved as you go. If you refresh or lose the connection, come back to this page to continue.</li>
                <li>You can move between questions and sections. Correct answers are never shown during the exam.</li>
                <li>Every section must be completed. An empty writing task scores 0.</li>
                <li>You pass with {{ learning.rules().examPassPct }}% overall and at least {{ learning.rules().sectionMinPct }}% in each section. No pass is granted while writing waits for evaluation.</li>
                <li>If you don’t pass, you can retake the exam after {{ learning.rules().retakeHours }} hours with different questions.</li>
                <li><strong class="text-mist-200">Speaking is not assessed in this exam.</strong> The result covers reading, listening, grammar &amp; vocabulary and writing only.</li>
              </ul>
            </div>

            <app-mode-notice class="mt-4" />

            @if (blocker(); as b) {
              <p class="mt-6 flex items-center gap-2 text-sm text-ember-400"><app-icon name="lock" [size]="16" /> {{ b }}</p>
            } @else {
              <label class="mt-6 flex items-start gap-3 text-sm text-mist-300">
                <input type="checkbox" class="mt-0.5 accent-aurora-400" [checked]="agreed()" (change)="agreed.set(!agreed())" />
                I’ve read the rules and I’m ready to work alone, without a dictionary or translator.
              </label>
              <button type="button" class="btn-primary btn-lg mt-4" [disabled]="!agreed() || busy()" (click)="start()">
                {{ busy() ? 'Preparing your paper…' : 'Start the exam' }}
              </button>
            }
            @if (lastFinished()) {
              <button type="button" class="btn-ghost btn-sm mt-4 ml-2" (click)="step.set('results')">See my last result</button>
            }
            @if (error()) { <p class="field-error mt-3">{{ error() }}</p> }
          </div>
        }

        <!-- ─────────────── During the exam ─────────────── -->
        @case ('exam') {
          @let s = session()!;
          <div class="sticky top-16 z-10 mt-4 flex flex-wrap items-center gap-3 rounded-2xl border border-white/10 bg-ink-900/95 px-4 py-3 backdrop-blur">
            <span class="font-semibold text-white">{{ name() }} {{ level() }}</span>
            <span class="font-mono text-lg" [class]="remaining() < 300_000 ? 'text-rose-300' : 'text-white'" role="timer" aria-live="off">
              {{ clock() }}
            </span>
            <span class="text-xs text-mist-400">{{ unanswered() }} unanswered</span>
            <span class="text-xs" [class]="saveState() === 'offline' ? 'text-rose-300' : 'text-mist-500'" aria-live="polite">
              {{ saveState() === 'saving' ? 'Saving…' : saveState() === 'offline' ? 'Connection problem: answers kept on this device, retrying…' : 'All answers saved' }}
            </span>
            <button type="button" class="btn-primary btn-sm ml-auto" (click)="openConfirm()">Submit exam</button>
          </div>

          <div class="mt-4 flex flex-wrap gap-2" role="tablist" aria-label="Exam sections">
            @for (sec of sections; track sec) {
              <button type="button" role="tab" class="chip px-4 py-2" [attr.aria-selected]="tab() === sec"
                [class.border-aurora-400]="tab() === sec" [class.text-white]="tab() === sec" (click)="tab.set(sec)">
                {{ labels[sec] }}
                <span class="text-mist-500">{{ answeredIn(sec) }}/{{ countIn(sec) }}</span>
              </button>
            }
          </div>

          <div class="mt-4 space-y-4">
            @if (tab() === 'writing') {
              <section class="surface p-6">
                <p class="font-semibold text-white">{{ s.writing.prompt }}</p>
                <ul class="mt-2 list-disc pl-5 text-sm text-mist-300">
                  @for (p of s.writing.points; track p) { <li>{{ p }}</li> }
                </ul>
                <p class="mt-2 text-xs text-mist-500">{{ s.writing.minWords }}–{{ s.writing.maxWords }} words. Suggested time: {{ writingMinutes() }} minutes.</p>
                <textarea class="field-input mt-4 min-h-64" [attr.lang]="lang()" aria-label="Your text" spellcheck="false"
                  [value]="writingText()" (input)="setWriting($any($event.target).value)"></textarea>
                <p class="field-hint">{{ words() }} words</p>
                <details class="mt-4 text-sm text-mist-400">
                  <summary class="cursor-pointer text-mist-200">How writing is evaluated</summary>
                  <ul class="mt-2 space-y-1">
                    @for (c of rubric; track c.key) { <li><strong class="text-mist-200">{{ c.label }} (0–5):</strong> {{ c.text }}</li> }
                  </ul>
                </details>
              </section>
            } @else {
              @for (p of passagesIn(tab()); track p.id) {
                <section class="surface p-6">
                  <p class="text-xs font-semibold uppercase tracking-wide text-mist-500">{{ p.title }}</p>
                  @if (p.section === 'reading') {
                    <div class="mt-3 space-y-2 rounded-xl bg-white/[0.03] p-4 leading-relaxed text-mist-100" [attr.lang]="lang()">
                      @for (line of p.lines; track $index) {
                        <p>@if (line.speaker) { <strong class="text-mist-300">{{ line.speaker }}: </strong> }{{ line.text }}</p>
                      }
                    </div>
                  } @else {
                    <app-audio-player class="mt-3 block" [lines]="p.lines" [language]="lang()" [languageName]="name()" [level]="level()" />
                  }
                  <div class="mt-5 space-y-6">
                    @for (q of questionsOf(p.id); track q.id) {
                      <app-exercise [exercise]="q.exercise" [language]="lang()" mode="exam"
                        [response]="answers()[q.id] ?? null" (responseChange)="setAnswer(q.id, $event)" />
                    }
                  </div>
                </section>
              }
              @if (tab() === 'grammar') {
                @for (q of standalone(); track q.id; let i = $index) {
                  <section class="surface p-5">
                    <p class="mb-2 text-xs text-mist-500">Item {{ i + 1 }} of {{ standalone().length }}</p>
                    <app-exercise [exercise]="q.exercise" [language]="lang()" mode="exam"
                      [response]="answers()[q.id] ?? null" (responseChange)="setAnswer(q.id, $event)" />
                  </section>
                }
              }
            }
          </div>

          <div class="mt-6 flex justify-between">
            <button type="button" class="btn-secondary" [disabled]="tab() === sections[0]" (click)="moveTab(-1)">
              <app-icon name="arrow-left" [size]="16" /> Previous section
            </button>
            @if (tab() !== 'writing') {
              <button type="button" class="btn-primary" (click)="moveTab(1)">Next section <app-icon name="arrow-right" [size]="16" /></button>
            } @else {
              <button type="button" class="btn-primary" (click)="openConfirm()">Submit exam</button>
            }
          </div>

          <dialog #confirm class="m-auto w-[min(92vw,440px)] rounded-2xl border border-white/10 bg-ink-850 p-6 text-mist-100 backdrop:bg-black/60"
            aria-labelledby="confirm-h">
            <h2 id="confirm-h" class="font-sans text-lg font-semibold text-white">Submit your exam?</h2>
            <p class="mt-2 text-sm text-mist-300">You can’t change your answers afterwards.</p>
            <ul class="mt-3 space-y-1 text-sm">
              @for (sec of sections; track sec) {
                <li class="flex justify-between"><span>{{ labels[sec] }}</span>
                  <span [class]="answeredIn(sec) < countIn(sec) ? 'text-ember-400' : 'text-aurora-300'">{{ answeredIn(sec) }}/{{ countIn(sec) }} answered</span>
                </li>
              }
            </ul>
            <div class="mt-5 flex justify-end gap-2">
              <button type="button" class="btn-secondary" (click)="closeConfirm()">Keep working</button>
              <button type="button" class="btn-primary" [disabled]="busy()" (click)="submit()">Submit</button>
            </div>
          </dialog>
        }

        <!-- ─────────────── Results ─────────────── -->
        @case ('results') {
          @let s = session()!;
          <div class="surface mt-4 p-6 sm:p-8" role="status">
            <p class="eyebrow">{{ name() }} {{ level() }} examination · {{ s.version }}</p>
            @switch (s.status) {
              @case ('passed') {
                <h1 class="mt-2 font-display text-3xl font-semibold text-aurora-300">Passed · {{ s.overall }}%</h1>
                <p class="mt-2 text-mist-300">Level {{ level() }} is complete{{ nextLevel() ? ' and ' + nextLevel() + ' is now unlocked' : '' }}.</p>
              }
              @case ('failed') {
                <h1 class="mt-2 font-display text-3xl font-semibold text-rose-300">Not passed{{ s.overall !== null ? ' · ' + s.overall + '%' : '' }}</h1>
                <p class="mt-2 text-mist-300">{{ nextLevel() ? nextLevel() + ' stays locked. ' : '' }}Your attempt is saved; you can retake the exam after {{ learning.rules().retakeHours }} hours.</p>
              }
              @case ('awaiting_review') {
                <h1 class="mt-2 font-display text-3xl font-semibold text-ember-400">Waiting for the writing evaluation</h1>
                <p class="mt-2 text-mist-300">
                  Your other sections meet the minimum. The final result needs a score for writing, so no pass is
                  granted yet.
                </p>
              }
            }

            <ul class="mt-6 grid gap-3 sm:grid-cols-4">
              @for (sec of sections; track sec) {
                @let v = s.sectionScores?.[sec];
                <li class="rounded-2xl border p-4" [class]="v === null || v === undefined ? 'border-ember-400/40' : v >= learning.rules().sectionMinPct ? 'border-aurora-400/40' : 'border-rose-400/40'">
                  <p class="text-xs text-mist-500">{{ labels[sec] }}</p>
                  <p class="font-display text-2xl font-semibold text-white">{{ v === null || v === undefined ? '—' : v + '%' }}</p>
                  <p class="text-xs" [class]="v === null || v === undefined ? 'text-ember-400' : v >= learning.rules().sectionMinPct ? 'text-aurora-300' : 'text-rose-300'">
                    {{ v === null || v === undefined ? 'Awaiting evaluation' : v >= learning.rules().sectionMinPct ? 'Section passed' : 'Below ' + learning.rules().sectionMinPct + '%' }}
                  </p>
                </li>
              }
            </ul>
            <p class="mt-3 text-xs text-mist-500">Speaking was not assessed. Scores are saved permanently with this attempt.</p>
            @if (writingEstimate(); as we) {
              <div class="mt-4 flex flex-wrap items-center gap-3 rounded-2xl border border-white/10 p-4 text-sm">
                <span class="grid size-12 place-items-center rounded-full border-[3px] border-double border-aurora-400/60 font-display font-semibold text-white">{{ we.level }}</span>
                <p class="min-w-0 flex-1 text-mist-300">
                  <strong class="text-white">Indicative writing level</strong> from sentence complexity, vocabulary variety and linking
                  words. It is not used for your score.
                  <a class="font-semibold text-aurora-300 hover:underline" [routerLink]="['/dashboard/learn', lang(), 'writing']">Practise with the writing coach</a>
                </p>
              </div>
            }

            @if (s.status === 'awaiting_review') {
              <div class="mt-6 rounded-2xl border border-white/10 p-4 text-sm">
                @if (learning.mode() === 'device') {
                  <p class="text-mist-300">
                    On this device the writing section can’t be evaluated, so this attempt stays a practice result. Once
                    WOLLYO’s learning server is enabled, exams are scored there and writing is evaluated by a reviewer
                    or an AI-assisted evaluator using the published rubric.
                  </p>
                } @else if (learning.aiWritingEvaluation) {
                  <p class="text-mist-300">You can ask for an AI-assisted evaluation with the published rubric now, or wait for a human reviewer.</p>
                  <button type="button" class="btn-primary btn-sm mt-3" [disabled]="busy()" (click)="requestAi()">
                    {{ busy() ? 'Evaluating…' : 'Evaluate my writing now' }}
                  </button>
                } @else {
                  <p class="text-mist-300">A WOLLYO reviewer will score your text with the published rubric. Come back to this page to see the result.</p>
                }
              </div>
            }
            @if (s.writingRubric) {
              <div class="mt-6 rounded-2xl border border-white/10 p-4 text-sm">
                <p class="font-semibold text-white">Writing evaluation ({{ s.evaluatedBy === 'ai' ? 'AI-assisted' : 'reviewer' }})</p>
                <ul class="mt-2 grid gap-1 sm:grid-cols-2">
                  @for (c of rubric; track c.key) { <li class="text-mist-300">{{ c.label }}: <strong class="text-white">{{ s.writingRubric[c.key] }}/5</strong></li> }
                </ul>
                @if (s.writingFeedback) { <p class="mt-2 text-mist-400">{{ s.writingFeedback }}</p> }
              </div>
            }

            @if (weakLessons().length) {
              <h2 class="mt-8 font-sans text-base font-semibold">Recommended revision</h2>
              <ul class="mt-3 space-y-2">
                @for (w of weakLessons(); track w.id) {
                  <li><a class="flex items-center gap-2 rounded-xl border border-white/[0.07] px-4 py-3 text-sm hover:border-white/20" [routerLink]="['/dashboard/learn', lang(), 'lesson', w.id]">
                    <span class="flex-1 text-mist-100">{{ w.title }}</span><span class="text-xs text-mist-500">{{ w.reason }}</span>
                  </a></li>
                }
              </ul>
            }

            <div class="mt-8 flex flex-wrap gap-2">
              @if (s.status === 'passed') {
                <a class="btn-primary" [routerLink]="['/dashboard/learn', lang(), 'report', level()]"><app-icon name="award" [size]="16" /> Course completion record</a>
                @if (nextLevel()) { <a class="btn-secondary" [routerLink]="['/dashboard/learn', lang()]">Start {{ nextLevel() }}</a> }
              } @else {
                <a class="btn-secondary" [routerLink]="['/dashboard/learn', lang()]">Back to the course</a>
                <button type="button" class="btn-ghost" (click)="step.set('intro')">Exam details &amp; retake</button>
              }
            </div>
            @if (error()) { <p class="field-error mt-3">{{ error() }}</p> }
          </div>
        }
      }
    }
  `,
})
export class LevelExam {
  protected readonly learning = inject(LearningService);

  readonly lang = input.required<string>();
  readonly levelParam = input.required<string>({ alias: 'level' });

  private readonly loaded = courseFor(this.lang);
  protected readonly course = this.loaded.course;
  protected readonly missing = this.loaded.missing;
  protected readonly name = computed(() => languageName(this.lang()));
  protected readonly language = computed(() => asLanguage(this.lang()));
  protected readonly validLevel = computed(() => (COURSE_LEVELS as readonly string[]).includes(this.levelParam()));
  protected readonly level = computed(() => this.levelParam() as CourseLevel);
  protected readonly info = computed(() => LEVEL_INFO[this.level()] ?? LEVEL_INFO.A1);
  protected readonly blueprint = computed(() => EXAM_BLUEPRINTS[this.level()] ?? EXAM_BLUEPRINTS.A1);
  protected readonly writingMinutes = computed(() => Math.round(this.blueprint().minutes * 0.3));
  protected readonly nextLevel = computed(() => COURSE_LEVELS[COURSE_LEVELS.indexOf(this.level()) + 1] ?? null);

  protected readonly sections = EXAM_SECTIONS;
  protected readonly labels = EXAM_SECTION_LABELS;
  protected readonly rubric = WRITING_RUBRIC;

  protected readonly step = signal<Step>('loading');
  protected readonly session = signal<ExamSession | null>(null);
  protected readonly lastFinished = signal(false);
  protected readonly answers = signal<Record<string, ExerciseResponse>>({});
  protected readonly writingText = signal('');
  protected readonly tab = signal<ExamSection>('reading');
  protected readonly agreed = signal(false);
  protected readonly busy = signal(false);
  protected readonly error = signal('');
  protected readonly saveState = signal<'saved' | 'saving' | 'offline'>('saved');
  private readonly now = signal(Date.now());
  private readonly confirmDialog = viewChild<ElementRef<HTMLDialogElement>>('confirm');

  private readonly pending = new Map<string, ExerciseResponse>();
  private pendingWriting: string | null = null;
  private writingTimer: ReturnType<typeof setTimeout> | null = null;
  private ticker: ReturnType<typeof setInterval> | null = null;
  private retryTimer: ReturnType<typeof setTimeout> | null = null;

  protected readonly blocker = computed(() => {
    this.learning.data();
    const lang = this.language();
    if (!this.learning.hasAccess(lang, this.level())) {
      return `This exam unlocks when you pass ${COURSE_LEVELS[COURSE_LEVELS.indexOf(this.level()) - 1]}.`;
    }
    if (this.learning.levelRecord(lang, this.level())?.status === 'passed') return 'You have already passed this level.';
    const wait = this.learning.retakeAvailableAt(lang, this.level());
    if (wait) return `You can retake this exam from ${wait.toLocaleString()}.`;
    return null;
  });

  protected readonly remaining = computed(() =>
    Math.max(0, Date.parse(this.session()?.deadline ?? '') - this.now()),
  );
  protected readonly clock = computed(() => {
    const s = Math.floor(this.remaining() / 1000);
    return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
  });
  protected readonly words = computed(() => wordCount(this.writingText()));

  protected passagesIn(section: ExamSection) {
    return this.session()?.passages.filter((p) => p.section === section) ?? [];
  }
  protected questionsOf(passageId: string) {
    return this.session()?.questions.filter((q) => q.passageId === passageId) ?? [];
  }
  protected readonly standalone = computed(
    () => this.session()?.questions.filter((q) => q.section === 'grammar') ?? [],
  );
  protected countIn(section: ExamSection): number {
    if (section === 'writing') return 1;
    return this.session()?.questions.filter((q) => q.section === section).length ?? 0;
  }
  protected answeredIn(section: ExamSection): number {
    if (section === 'writing') return this.writingText().trim() ? 1 : 0;
    const a = this.answers();
    return (this.session()?.questions ?? []).filter((q) => q.section === section && isAnswered(a[q.id])).length;
  }
  protected readonly unanswered = computed(() => {
    this.answers();
    this.writingText();
    return EXAM_SECTIONS.reduce((n, s) => n + this.countIn(s) - this.answeredIn(s), 0);
  });

  /** Lessons of this level that practise the sections that need work. */
  protected readonly weakLessons = computed(() => {
    const s = this.session();
    const c = this.course();
    if (!s?.sectionScores || !c || s.status === 'passed') return [];
    const weak = examOutcome(s.sectionScores, this.learning.rules()).weak;
    const lessons = courseLessons(c).filter((l) => l.level === this.level());
    const out = new Map<string, { id: string; title: string; reasons: string[] }>();
    for (const sec of weak) {
      for (const l of lessons) {
        const practises =
          sec === 'reading' ? !!l.lesson.reading : sec === 'listening' ? !!l.lesson.listening :
          l.lesson.exercises.some((e) => SECTION_SKILL[sec].includes(e.skill));
        if (!practises) continue;
        const row = out.get(l.lesson.id) ?? { id: l.lesson.id, title: l.lesson.title, reasons: [] };
        row.reasons.push(EXAM_SECTION_LABELS[sec]);
        out.set(l.lesson.id, row);
      }
    }
    return [...out.values()].map((r) => ({ ...r, reason: r.reasons.join(' · ') })).slice(0, 6);
  });

  /** Measurable-feature estimate of the submitted text (never part of the score). */
  protected readonly writingEstimate = computed(() => {
    const s = this.session();
    if (!s || s.status === 'in_progress' || !s.writingText.trim()) return null;
    const e = estimateLevel(this.language(), s.writingText, null);
    return e.level ? e : null;
  });

  constructor() {
    effect(() => {
      if (!this.validLevel() || this.missing()) return;
      this.lang();
      this.level();
      untracked(() => void this.init());
    });
    inject(DestroyRef).onDestroy(() => this.cleanup());
  }

  private async init() {
    this.step.set('loading');
    this.error.set('');
    await this.learning.load().catch(() => undefined);
    try {
      const s = await this.learning.resumeExam(this.language(), this.level());
      if (s?.status === 'in_progress') {
        this.enter(s);
        return;
      }
      if (s) this.session.set(s);
      this.lastFinished.set(!!s);
      this.step.set(s && (s.status === 'passed' || s.status === 'awaiting_review') ? 'results' : 'intro');
    } catch (e) {
      this.error.set(message(e));
      this.step.set('intro');
    }
  }

  protected async start() {
    this.busy.set(true);
    this.error.set('');
    try {
      this.enter(await this.learning.startExam(this.language(), this.level()));
    } catch (e) {
      this.error.set(message(e));
    } finally {
      this.busy.set(false);
    }
  }

  private enter(s: ExamSession) {
    // Restore answers kept on this device during a connection problem.
    const backup = readBackup(s.attemptId);
    this.session.set(s);
    this.answers.set({ ...s.answers, ...backup.answers });
    this.writingText.set(backup.writing ?? s.writingText);
    for (const [k, v] of Object.entries(backup.answers)) this.pending.set(k, v);
    if (backup.writing !== undefined) this.pendingWriting = backup.writing;
    this.tab.set('reading');
    this.step.set('exam');
    this.ticker = setInterval(() => {
      this.now.set(Date.now());
      if (this.remaining() <= 0) void this.submit(true);
    }, 1000);
    void this.flush();
  }

  protected setAnswer(id: string, response: ExerciseResponse | null) {
    if (response === null) return;
    this.answers.update((a) => ({ ...a, [id]: response }));
    this.pending.set(id, response);
    writeBackup(this.session()!.attemptId, this.answers(), this.writingText());
    void this.flush();
  }

  protected setWriting(text: string) {
    this.writingText.set(text);
    this.pendingWriting = text;
    writeBackup(this.session()!.attemptId, this.answers(), text);
    if (this.writingTimer) clearTimeout(this.writingTimer);
    this.writingTimer = setTimeout(() => void this.flush(), 1500);
  }

  /** Sends unsaved answers; on failure keeps them and retries in 5 s. */
  private async flush(): Promise<boolean> {
    const s = this.session();
    if (!s || (!this.pending.size && this.pendingWriting === null)) {
      this.saveState.set('saved');
      return true;
    }
    this.saveState.set('saving');
    try {
      for (const [id, r] of [...this.pending]) {
        await this.learning.saveExamAnswer({ ...s, answers: this.answers() }, id, r);
        if (this.pending.get(id) === r) this.pending.delete(id);
      }
      if (this.pendingWriting !== null) {
        const text = this.pendingWriting;
        await this.learning.saveExamWriting({ ...s, answers: this.answers() }, text);
        if (this.pendingWriting === text) this.pendingWriting = null;
      }
      this.saveState.set('saved');
      if (!this.pending.size && this.pendingWriting === null) clearBackup(s.attemptId);
      return true;
    } catch {
      this.saveState.set('offline');
      if (this.retryTimer) clearTimeout(this.retryTimer);
      this.retryTimer = setTimeout(() => void this.flush(), 5000);
      return false;
    }
  }

  protected moveTab(delta: number) {
    const i = EXAM_SECTIONS.indexOf(this.tab()) + delta;
    if (i >= 0 && i < EXAM_SECTIONS.length) {
      this.tab.set(EXAM_SECTIONS[i]);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  protected openConfirm() {
    this.confirmDialog()?.nativeElement.showModal();
  }
  protected closeConfirm() {
    this.confirmDialog()?.nativeElement.close();
  }

  protected async submit(auto = false) {
    const s = this.session();
    if (!s || this.busy() || this.step() !== 'exam') return;
    this.busy.set(true);
    this.error.set('');
    try {
      await this.flush();
      const done = await this.learning.submitExam({ ...s, answers: this.answers(), writingText: this.writingText() });
      this.closeConfirm();
      this.cleanup();
      this.session.set(done);
      this.lastFinished.set(true);
      this.step.set('results');
      window.scrollTo({ top: 0 });
    } catch (e) {
      this.error.set(message(e));
      if (auto) setTimeout(() => void this.submit(true), 5000);
    } finally {
      this.busy.set(false);
    }
  }

  protected async requestAi() {
    const s = this.session();
    if (!s) return;
    this.busy.set(true);
    this.error.set('');
    try {
      this.session.set(await this.learning.requestAiEvaluation(s));
    } catch (e) {
      this.error.set(message(e));
    } finally {
      this.busy.set(false);
    }
  }

  private cleanup() {
    if (this.ticker) clearInterval(this.ticker);
    if (this.writingTimer) clearTimeout(this.writingTimer);
    if (this.retryTimer) clearTimeout(this.retryTimer);
    this.ticker = this.writingTimer = this.retryTimer = null;
  }
}

const isAnswered = (r: ExerciseResponse | undefined) =>
  r !== undefined && r !== null && (Array.isArray(r) ? r.some((x) => x !== null && x !== undefined && x !== '') : r !== '');

const message = (e: unknown) =>
  e instanceof Error ? e.message : typeof e === 'object' && e && 'message' in e ? String((e as { message: unknown }).message) : 'Something went wrong.';

const backupKey = (id: string) => `wollyo.learn.exam.backup.${id}`;
function readBackup(id: string): { answers: Record<string, ExerciseResponse>; writing?: string } {
  try {
    return JSON.parse(localStorage.getItem(backupKey(id)) ?? '{"answers":{}}');
  } catch {
    return { answers: {} };
  }
}
function writeBackup(id: string, answers: Record<string, ExerciseResponse>, writing: string) {
  try {
    localStorage.setItem(backupKey(id), JSON.stringify({ answers, writing }));
  } catch {
    // Not kept: answers are still being sent.
  }
}
function clearBackup(id: string) {
  try {
    localStorage.removeItem(backupKey(id));
  } catch {
    // ignore
  }
}
