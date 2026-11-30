import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  effect,
  inject,
  input,
  signal,
  untracked,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { SpeechService } from '../../../core/services/speech.service';
import { Icon } from '../../../shared/components/icon/icon';
import { EmptyState } from '../../../shared/components/states/states';
import type { Lesson, VocabItem } from '../../../shared/models';
import { AUTHORED_GLOSS, GLOSS_OPTIONS, glossFor } from '../data/glosses';
import { ActivityTracker } from '../services/activity-tracker';
import { LearningService } from '../services/learning.service';
import { AudioPlayer } from '../ui/audio-player';
import { Picture } from '../ui/media-view';
import { VideoEmbed } from '../ui/video-embed';
import { vocabImage } from '../data/vocab-images';
import { ExercisePlayer, type ExerciseOutcome } from '../ui/exercise-player';
import { asLanguage, courseFor, findLesson, isFutureLesson, languageName } from './shared';

interface Section {
  id: string;
  label: string;
}

@Component({
  selector: 'app-lesson-player',
  imports: [RouterLink, Icon, EmptyState, ExercisePlayer, AudioPlayer, Picture, VideoEmbed],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [ActivityTracker],
  template: `
    @if (missing() || (course() && !location())) {
      <app-empty-state icon="book" heading="Lesson not found" message="This lesson doesn’t exist or isn’t available yet.">
        <a [routerLink]="['/dashboard/learn', lang()]" class="btn-primary">Back to the course</a>
      </app-empty-state>
    } @else if (location(); as loc) {
      @let l = loc.lesson;
      @if (locked()) {
        <app-empty-state icon="lock" heading="This level is locked"
          [message]="'Pass the previous level exam to open ' + l.level + ' lessons.'">
          <a [routerLink]="['/dashboard/learn', lang()]" class="btn-primary">Course map</a>
        </app-empty-state>
      } @else {
        <a [routerLink]="['/dashboard/learn', lang()]" class="inline-flex items-center gap-1 text-sm text-mist-400 hover:text-white">
          <app-icon name="arrow-left" [size]="14" /> {{ name() }} · {{ loc.level }} · {{ loc.moduleTitle }}
        </a>
        <header class="mt-3">
          <h1 class="text-2xl font-semibold tracking-tight sm:text-3xl">{{ l.title }}</h1>
          <p class="mt-2 flex flex-wrap gap-2 text-xs text-mist-400">
            <span class="chip"><app-icon name="clock" [size]="12" /> {{ l.minutes }} min</span>
            <span class="chip">Difficulty {{ '●'.repeat(l.difficulty) }}{{ '○'.repeat(3 - l.difficulty) }}</span>
            <span class="chip">{{ l.level }}</span>
            @if (state()?.status === 'completed') {
              <span class="chip border-aurora-400/50 text-aurora-300"><app-icon name="check" [size]="12" /> Completed</span>
            }
          </p>
        </header>

        <div class="mt-6 grid gap-6 lg:grid-cols-[220px_1fr]">
          <!-- Section navigation -->
          <nav aria-label="Lesson sections" class="min-w-0 lg:sticky lg:top-20 lg:self-start">
            <ol class="flex gap-1 overflow-x-auto pb-2 lg:flex-col lg:overflow-visible">
              @for (s of sections(); track s.id; let i = $index) {
                <li class="shrink-0">
                  <button type="button" class="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm transition"
                    [class]="i === section() ? 'bg-white/[0.07] font-semibold text-white' : 'text-mist-400 hover:text-white'"
                    [attr.aria-current]="i === section() ? 'step' : null" (click)="go(i)">
                    <span class="grid size-5 place-items-center rounded-full border text-[10px]"
                      [class]="i < maxSeen() ? 'border-aurora-400/60 text-aurora-300' : 'border-white/20'">{{ i + 1 }}</span>
                    {{ s.label }}
                  </button>
                </li>
              }
            </ol>
            <!-- Mastery indicator -->
            <div class="surface mt-3 hidden p-4 lg:block">
              <p class="text-xs font-semibold uppercase tracking-wide text-mist-500">Objectives</p>
              <ul class="mt-2 space-y-2 text-xs">
                @for (o of l.objectives; track $index) {
                  <li class="flex gap-2" [class]="mastered().includes($index) ? 'text-aurora-300' : 'text-mist-400'">
                    <app-icon [name]="mastered().includes($index) ? 'check' : 'target'" [size]="14" class="mt-px shrink-0" />
                    {{ o }}
                  </li>
                }
              </ul>
              <p class="mt-3 text-[11px] text-mist-500">Objectives are mastered by answering the revision quiz correctly, not by opening the lesson.</p>
            </div>
          </nav>

          <article class="min-w-0">
            @switch (current().id) {
              @case ('overview') {
                <section class="surface p-6">
                  <h2 class="font-sans text-lg font-semibold">What you will learn</h2>
                  <ul class="mt-3 space-y-2">
                    @for (o of l.objectives; track o) {
                      <li class="flex gap-2 text-mist-200"><app-icon name="check" [size]="16" class="mt-1 text-aurora-300" /> {{ o }}</li>
                    }
                  </ul>
                  @if (prereqs().length) {
                    <p class="mt-4 text-sm text-mist-400">
                      Before this lesson:
                      @for (p of prereqs(); track p.id; let last = $last) {
                        <a class="text-aurora-300 hover:underline" [routerLink]="['/dashboard/learn', lang(), 'lesson', p.id]">{{ p.title }}</a>{{ last ? '' : ', ' }}
                      }
                    </p>
                  }
                  <div class="mt-5 space-y-3 leading-relaxed text-mist-200">
                    @for (p of l.intro; track $index) {
                      <p>{{ p }}</p>
                    }
                  </div>
                </section>
              }
              @case ('vocabulary') {
                <section class="surface p-6">
                  <div class="flex flex-wrap items-center justify-between gap-3">
                    <h2 class="font-sans text-lg font-semibold">Vocabulary</h2>
                    <button type="button" class="btn-secondary btn-sm" [disabled]="allSaved()" (click)="saveVocab(l)">
                      <app-icon name="bookmark" [size]="14" /> {{ allSaved() ? 'Saved to your trainer' : 'Save words to my trainer' }}
                    </button>
                  </div>
                  @if (glossNote(l); as note) {
                    <p class="mt-1 text-xs text-mist-500">{{ note }}</p>
                  }
                  <ul class="mt-4 divide-y divide-white/[0.06]">
                    @for (v of l.vocabulary; track v.term) {
                      <li class="grid gap-1 py-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] sm:gap-4">
                        <div class="flex gap-3">
                          @if (picture(v); as pv) {
                            <app-picture class="w-14 shrink-0" [image]="pv" size="sm" />
                          }
                          <div>
                          <p class="flex items-center gap-2 font-semibold text-white" [attr.lang]="lang()">
                            @if (v.gender) { <span class="text-xs font-normal text-mist-500">{{ v.gender }}</span> }
                            {{ v.term }}
                            <button type="button" class="text-mist-500 hover:text-aurora-300" [attr.aria-label]="'Listen: ' + v.term" (click)="say(v.term)">
                              <app-icon name="volume" [size]="14" />
                            </button>
                          </p>
                          <p class="text-sm text-mist-400" [attr.lang]="gloss()" [attr.dir]="gloss() === 'ar' ? 'rtl' : null">{{ tr(v) }}</p>
                          @if (v.pron) { <p class="text-xs text-mist-500">🔊 {{ v.pron }}</p> }
                          </div>
                        </div>
                        <div class="text-sm">
                          @if (v.definition) { <p class="text-mist-400">{{ v.definition }}</p> }
                          <p class="text-mist-100" [attr.lang]="lang()">{{ v.example }}</p>
                          <p class="text-xs text-mist-500">{{ v.exampleTranslation }}</p>
                        </div>
                      </li>
                    }
                  </ul>
                </section>
              }
              @case ('grammar') {
                @for (g of l.grammar; track g.title) {
                  <section class="surface mb-4 p-6">
                    <h2 class="font-sans text-lg font-semibold">{{ g.title }}</h2>
                    <ol class="mt-3 list-decimal space-y-2 pl-5 text-mist-200">
                      @for (s of g.steps; track $index) { <li>{{ s }}</li> }
                    </ol>
                    @if (g.table) {
                      <div class="mt-4 overflow-x-auto">
                        <table class="w-full min-w-[420px] text-left text-sm" [attr.lang]="lang()">
                          <thead><tr>@for (h of g.table.head; track $index) { <th class="border-b border-white/10 px-3 py-2 font-semibold text-mist-300">{{ h }}</th> }</tr></thead>
                          <tbody>
                            @for (row of g.table.rows; track $index) {
                              <tr class="border-b border-white/[0.05]">@for (cell of row; track $index) { <td class="px-3 py-2 text-mist-100" [class.font-semibold]="$first">{{ cell }}</td> }</tr>
                            }
                          </tbody>
                        </table>
                      </div>
                    }
                    <h3 class="mt-5 text-xs font-semibold uppercase tracking-wide text-mist-500">Examples</h3>
                    <ul class="mt-2 space-y-2">
                      @for (ex of g.examples; track ex.text) {
                        <li class="rounded-xl bg-white/[0.03] px-4 py-2.5">
                          <p class="flex items-center gap-2 text-white" [attr.lang]="lang()">
                            {{ ex.text }}
                            <button type="button" class="text-mist-500 hover:text-aurora-300" aria-label="Listen" (click)="say(ex.text)"><app-icon name="volume" [size]="14" /></button>
                          </p>
                          <p class="text-sm text-mist-400">{{ ex.translation }}</p>
                        </li>
                      }
                    </ul>
                  </section>
                }
              }
              @case ('mistakes') {
                <section class="surface p-6">
                  <h2 class="font-sans text-lg font-semibold">Common mistakes</h2>
                  <ul class="mt-4 space-y-3">
                    @for (m of l.mistakes; track m.wrong) {
                      <li class="rounded-xl border border-white/[0.07] p-4 text-sm">
                        <p class="text-rose-300" [attr.lang]="lang()"><app-icon name="x" [size]="14" /> {{ m.wrong }}</p>
                        <p class="mt-1 text-aurora-300" [attr.lang]="lang()"><app-icon name="check" [size]="14" /> {{ m.right }}</p>
                        <p class="mt-2 text-mist-400">{{ m.why }}</p>
                      </li>
                    }
                  </ul>
                  @if (l.compare?.length) {
                    <h2 class="mt-8 font-sans text-lg font-semibold">Easily confused</h2>
                    <ul class="mt-4 space-y-3">
                      @for (c of l.compare; track c.a) {
                        <li class="grid gap-2 rounded-xl border border-white/[0.07] p-4 text-sm sm:grid-cols-2">
                          <p class="font-medium text-white" [attr.lang]="lang()">{{ c.a }}</p>
                          <p class="font-medium text-white" [attr.lang]="lang()">{{ c.b }}</p>
                          <p class="text-mist-400 sm:col-span-2">{{ c.note }}</p>
                        </li>
                      }
                    </ul>
                  }
                </section>
              }
              @case ('reading') {
                @let r = l.reading!;
                <section class="surface p-6">
                  <div class="flex flex-wrap items-center justify-between gap-3">
                    <h2 class="font-sans text-lg font-semibold">{{ r.title }}</h2>
                    <button type="button" class="btn-ghost btn-sm" (click)="showTranslations.set(!showTranslations())">
                      {{ showTranslations() ? 'Hide' : 'Show' }} translations
                    </button>
                  </div>
                  @if (r.setting) { <p class="mt-1 text-sm text-mist-400">{{ r.setting }}</p> }
                  <app-audio-player class="mt-4 block" [lines]="r.lines" [language]="lang()" [languageName]="name()" [level]="l.level" />
                  <div class="mt-4 space-y-3" [attr.lang]="lang()">
                    @for (line of r.lines; track $index) {
                      <div [class.flex]="r.kind === 'dialogue'" class="gap-3">
                        @if (line.speaker) { <span class="min-w-28 shrink-0 font-semibold text-mist-300">{{ line.speaker }}</span> }
                        <div>
                          <p class="text-mist-100">{{ line.text }}</p>
                          @if (showTranslations() && line.translation) { <p class="text-sm text-mist-500" lang="">{{ line.translation }}</p> }
                        </div>
                      </div>
                    }
                  </div>
                </section>
              }
              @case ('video') {
                @let vd = l.video!;
                <section class="surface p-6">
                  <h2 class="font-sans text-lg font-semibold">{{ vd.title }}</h2>
                  <app-video-embed class="mt-4" [video]="vd.video" [language]="lang()" />
                  <div class="mt-5 space-y-6">
                    @for (q of vd.questions; track q.id) {
                      <app-exercise [exercise]="q" [language]="lang()" [level]="l.level" (graded)="onPractice($event)" />
                    }
                  </div>
                </section>
              }
              @case ('listening') {
                @let li = l.listening!;
                <section class="surface p-6">
                  <h2 class="font-sans text-lg font-semibold">{{ li.title }}</h2>
                  <p class="mt-1 text-sm text-mist-400">
                    {{ li.setting }} ·
                    <strong class="text-mist-200">{{ li.focus === 'gist' ? 'Listen for the main idea' : 'Listen for the details' }}</strong>
                  </p>
                  <app-audio-player class="mt-4 block" [lines]="li.script" [language]="lang()" [languageName]="name()" [level]="l.level" />
                  <div class="mt-5 space-y-6">
                    @for (q of li.questions; track q.id) {
                      <app-exercise [exercise]="q" [language]="lang()" (graded)="onListening($event)" />
                    }
                  </div>
                  @if (listeningTried()) {
                    <button type="button" class="btn-ghost btn-sm mt-5" (click)="showTranscript.set(!showTranscript())">
                      {{ showTranscript() ? 'Hide' : 'Show' }} the transcript
                    </button>
                    @if (showTranscript()) {
                      <div class="mt-3 space-y-1 rounded-xl bg-white/[0.03] p-4 text-sm" [attr.lang]="lang()">
                        @for (line of li.script; track $index) {
                          <p><span class="font-semibold text-mist-300">{{ line.speaker }}:</span> {{ line.text }}</p>
                        }
                      </div>
                    }
                  } @else {
                    <p class="mt-5 text-xs text-mist-500">The transcript becomes available after you answer a question.</p>
                  }
                </section>
              }
              @case ('pronunciation') {
                @let p = l.pronunciation!;
                <section class="surface p-6">
                  <h2 class="font-sans text-lg font-semibold">Pronunciation</h2>
                  <ul class="mt-3 list-disc space-y-1.5 pl-5 text-mist-200">
                    @for (t of p.tips; track t) { <li>{{ t }}</li> }
                  </ul>
                  <h3 class="mt-5 text-xs font-semibold uppercase tracking-wide text-mist-500">Say it aloud</h3>
                  <ul class="mt-2 space-y-2">
                    @for (d of p.drills; track d.text) {
                      <li class="flex flex-wrap items-center gap-3 rounded-xl bg-white/[0.03] px-4 py-3">
                        <button type="button" class="btn-secondary btn-sm" (click)="say(d.text)"><app-icon name="volume" [size]="14" /> Listen</button>
                        <span class="font-medium text-white" [attr.lang]="lang()">{{ d.text }}</span>
                        <span class="text-xs text-mist-500">{{ d.note }}</span>
                      </li>
                    }
                  </ul>
                  <p class="mt-3 text-xs text-mist-500">Audio uses your browser’s synthetic voice. WOLLYO does not score pronunciation.</p>
                </section>
              }
              @case ('guided') {
                <section class="surface p-6">
                  <h2 class="font-sans text-lg font-semibold">Worked examples</h2>
                  @for (gd of l.guided; track gd.task) {
                    <div class="mt-4 rounded-xl border border-white/[0.07] p-4">
                      <p class="font-medium text-white">{{ gd.task }}</p>
                      <ol class="mt-3 list-decimal space-y-1.5 pl-5 text-sm text-mist-300">
                        @for (s of gd.steps; track $index) { <li>{{ s }}</li> }
                      </ol>
                      <p class="mt-3 rounded-lg bg-aurora-400/[0.08] px-3 py-2 text-sm text-aurora-200" [attr.lang]="lang()">{{ gd.answer }}</p>
                    </div>
                  }
                </section>
              }
              @case ('practice') {
                <section class="surface p-6">
                  <h2 class="font-sans text-lg font-semibold">Practice</h2>
                  <p class="mt-1 text-sm text-mist-400">{{ practiceDone() }} of {{ gradedCount() }} checked. Retry anything you get wrong.</p>
                  <div class="mt-5 space-y-8">
                    @for (e of l.exercises; track e.id) {
                      <app-exercise [exercise]="e" [language]="lang()" (graded)="onPractice($event)" />
                    }
                  </div>
                </section>
              }
              @case ('summary') {
                <section class="surface p-6">
                  <h2 class="font-sans text-lg font-semibold">Summary</h2>
                  <ul class="mt-3 space-y-2">
                    @for (s of l.summary; track s) {
                      <li class="flex gap-2 text-mist-200"><app-icon name="check" [size]="16" class="mt-1 text-aurora-300" /> <span [attr.lang]="lang()">{{ s }}</span></li>
                    }
                  </ul>
                </section>
                <section class="surface mt-4 p-6">
                  <h2 class="font-sans text-lg font-semibold">Revision quiz</h2>
                  <p class="mt-1 text-sm text-mist-400">Your first answer to each question counts for the score and for the objectives.</p>
                  <div class="mt-5 space-y-8">
                    @for (q of l.quiz; track q.id) {
                      <app-exercise [exercise]="q" [language]="lang()" (graded)="onQuiz($event)" />
                    }
                  </div>
                  @if (quizScore() !== null) {
                    <div class="mt-6 rounded-xl border border-white/10 p-4" role="status">
                      <p class="font-semibold text-white">Quiz score: {{ quizScore() }}%</p>
                      <p class="mt-1 text-sm text-mist-400">
                        Lesson completed.
                        @if (quizScore()! < 80) { Revise the sections linked to your mistakes and retake the quiz later. }
                      </p>
                      @if (nextLesson(); as n) {
                        <a class="btn-primary btn-sm mt-3" [routerLink]="['/dashboard/learn', lang(), 'lesson', n.id]">Next lesson: {{ n.title }}</a>
                      } @else {
                        <a class="btn-primary btn-sm mt-3" [routerLink]="['/dashboard/learn', lang(), 'unit', loc.unit.id]">Take the unit assessment</a>
                      }
                    </div>
                  }
                </section>
              }
            }

            <div class="mt-6 flex justify-between gap-3">
              <button type="button" class="btn-secondary" [disabled]="section() === 0" (click)="go(section() - 1)">
                <app-icon name="arrow-left" [size]="16" /> Previous
              </button>
              @if (section() < sections().length - 1) {
                <button type="button" class="btn-primary" (click)="go(section() + 1)">
                  Next: {{ sections()[section() + 1].label }} <app-icon name="arrow-right" [size]="16" />
                </button>
              }
            </div>
          </article>
        </div>
      }
    } @else {
      <div class="skeleton h-60"></div>
    }
  `,
})
export class LessonPlayer {
  protected readonly learning = inject(LearningService);
  private readonly speech = inject(SpeechService);
  private readonly tracker = inject(ActivityTracker);

  readonly lang = input.required<string>();
  readonly lessonId = input.required<string>();

  private readonly loaded = courseFor(this.lang);
  protected readonly course = this.loaded.course;
  protected readonly missing = this.loaded.missing;
  protected readonly name = computed(() => languageName(this.lang()));

  protected readonly location = computed(() => {
    const c = this.course();
    return c ? findLesson(c, this.lessonId()) : null;
  });
  protected readonly state = computed(() => this.learning.data().lessons[this.lessonId()] ?? null);
  protected readonly locked = computed(() => {
    const loc = this.location();
    if (!loc || isFutureLesson(loc.lesson)) return false;
    this.learning.data();
    return !this.learning.hasAccess(asLanguage(this.lang()), loc.level);
  });

  protected readonly sections = computed<Section[]>(() => {
    const l = this.location()?.lesson;
    if (!l) return [];
    const s: Section[] = [{ id: 'overview', label: 'Overview' }];
    if (l.vocabulary?.length) s.push({ id: 'vocabulary', label: 'Vocabulary' });
    if (l.grammar?.length) s.push({ id: 'grammar', label: 'Grammar' });
    if (l.mistakes?.length || l.compare?.length) s.push({ id: 'mistakes', label: 'Mistakes & contrasts' });
    if (l.reading) s.push({ id: 'reading', label: l.reading.kind === 'dialogue' ? 'Dialogue' : 'Reading' });
    if (l.video) s.push({ id: 'video', label: 'Video' });
    if (l.listening) s.push({ id: 'listening', label: 'Listening' });
    if (l.pronunciation) s.push({ id: 'pronunciation', label: 'Pronunciation' });
    if (l.guided?.length) s.push({ id: 'guided', label: 'Worked examples' });
    s.push({ id: 'practice', label: 'Practice' });
    s.push({ id: 'summary', label: 'Summary & quiz' });
    return s;
  });

  protected readonly section = signal(0);
  protected readonly maxSeen = signal(0);
  protected readonly current = computed(() => this.sections()[this.section()] ?? { id: 'overview', label: '' });

  protected readonly showTranslations = signal(false);
  protected readonly showTranscript = signal(false);
  protected readonly listeningTried = signal(false);
  private readonly practiceIds = signal(new Set<string>());
  protected readonly practiceDone = computed(() => this.practiceIds().size);
  protected readonly gradedCount = computed(
    () => this.location()?.lesson.exercises.filter((e) => e.kind !== 'writing' && e.kind !== 'speaking').length ?? 0,
  );
  /** First answer per quiz question. */
  private readonly quizFirst = signal(new Map<string, boolean>());
  protected readonly quizScore = signal<number | null>(null);

  protected readonly mastered = computed(() => {
    const saved = this.state()?.mastered ?? [];
    return [...new Set([...saved, ...this.sessionMastered()])];
  });
  private readonly sessionMastered = signal<number[]>([]);

  protected readonly prereqs = computed(() => {
    const c = this.course();
    const l = this.location()?.lesson;
    if (!c || !l) return [];
    return l.prerequisites
      .map((id) => findLesson(c, id)?.lesson)
      .filter((x): x is Lesson => !!x && this.learning.data().lessons[x.id]?.status !== 'completed');
  });

  protected readonly nextLesson = computed(() => {
    const c = this.course();
    const loc = this.location();
    if (!c || !loc) return null;
    const idx = loc.unit.lessons.findIndex((x) => x.id === loc.lesson.id);
    if (idx >= 0 && idx < loc.unit.lessons.length - 1) return loc.unit.lessons[idx + 1];
    return null;
  });

  protected readonly allSaved = computed(() => {
    const l = this.location()?.lesson;
    this.learning.data();
    return !!l?.vocabulary?.every((v) => this.learning.hasCard(l.language, v.term));
  });

  constructor() {
    // Resume where the learner stopped, once per lesson.
    effect(() => {
      const loc = this.location();
      if (!loc || this.locked()) return;
      untracked(() => {
        const saved = this.learning.data().lessons[loc.lesson.id];
        const start = Math.min(saved?.section ?? 0, this.sections().length - 1);
        this.section.set(start);
        this.maxSeen.set(start);
        this.quizFirst.set(new Map());
        this.quizScore.set(null);
        this.sessionMastered.set([]);
        this.practiceIds.set(new Set());
        this.listeningTried.set(false);
        this.showTranscript.set(false);
        this.tracker.start(asLanguage(this.lang()));
        void this.learning.saveLesson(loc.lesson, { section: start }).catch((e) => console.warn(e));
      });
    });
    inject(DestroyRef).onDestroy(() => this.speech.stop());
  }

  protected go(i: number) {
    const loc = this.location();
    if (!loc || i < 0 || i >= this.sections().length) return;
    this.speech.stop();
    this.section.set(i);
    this.maxSeen.update((m) => Math.max(m, i));
    window.scrollTo({ top: 0, behavior: 'smooth' });
    void this.learning.saveLesson(loc.lesson, { section: i }).catch((e) => console.warn(e));
  }

  protected say(text: string) {
    void this.speech.speakLine(text, this.lang(), 0.85).catch(() => undefined);
  }

  /** Translation language chosen by the learner for this course (the authored one by default). */
  protected readonly gloss = computed(() => {
    const lang = asLanguage(this.lang());
    return this.learning.gloss(lang) ?? AUTHORED_GLOSS[lang] ?? 'en';
  });

  private authoredGloss(l: Lesson): string {
    return l.glossLanguage === 'French' ? 'fr' : 'en';
  }

  protected tr(v: VocabItem): string {
    const l = this.location()?.lesson;
    if (!l || this.gloss() === this.authoredGloss(l)) return v.translation;
    return glossFor(l.language, this.gloss(), v.term) ?? v.translation;
  }

  protected glossNote(l: Lesson): string {
    const name = (c: string) => GLOSS_OPTIONS.find((o) => o.code === c)?.name ?? c;
    const authored = this.authoredGloss(l);
    if (this.gloss() === authored) return `Translations in ${name(authored)}.`;
    const missing = (l.vocabulary ?? []).some((v) => !glossFor(l.language, this.gloss(), v.term));
    return `Words translated into ${name(this.gloss())}${missing ? ' where available' : ''}. Example sentences are translated into ${name(authored)}.`;
  }

  protected picture(v: VocabItem) {
    return v.image ?? vocabImage(asLanguage(this.lang()), v.term);
  }

  protected async saveVocab(l: Lesson) {
    await this.learning.addCards(
      l.language,
      (l.vocabulary ?? []).map((v) => ({ ...v, translation: this.tr(v) })),
      l.id,
    );
  }

  private record(o: ExerciseOutcome) {
    const l = this.location()!.lesson;
    void this.learning.recordExercise(l.language, l.level, l.id, o.exercise, o.result);
  }

  protected onListening(o: ExerciseOutcome) {
    this.listeningTried.set(true);
    this.record(o);
  }

  protected onPractice(o: ExerciseOutcome) {
    this.practiceIds.update((s) => new Set(s).add(o.exercise.id));
    this.record(o);
  }

  protected onQuiz(o: ExerciseOutcome) {
    this.record(o);
    const l = this.location()!.lesson;
    if (this.quizFirst().has(o.exercise.id)) return;
    const first = new Map(this.quizFirst()).set(o.exercise.id, o.result.correct);
    this.quizFirst.set(first);
    if (first.size < l.quiz.length) return;

    const pct = Math.round(([...first.values()].filter(Boolean).length / l.quiz.length) * 100);
    // An objective is mastered when every quiz question on it was answered right first time.
    const objectives = [...new Set(l.quiz.map((q) => q.objective).filter((x): x is number => x !== undefined))];
    const mastered = objectives.filter((obj) =>
      l.quiz.filter((q) => q.objective === obj).every((q) => first.get(q.id)),
    );
    this.quizScore.set(pct);
    this.sessionMastered.set(mastered);
    void this.learning
      .saveLesson(l, { section: this.section(), completed: true, quizPct: pct, mastered })
      .catch((e) => console.warn(e));
  }
}
