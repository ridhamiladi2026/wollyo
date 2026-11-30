import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  input,
  OnInit,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../../core/auth/auth.service';
import { PlacementResultsService } from '../../../../core/services/placement-results.service';
import { SpeechService } from '../../../../core/services/speech.service';
import { TestHistoryService } from '../../../../core/services/test-history.service';
import { Flag } from '../../../../shared/components/flag/flag';
import { Icon } from '../../../../shared/components/icon/icon';
import { loadExamBank } from '../../../../shared/data/placement';
import { ExamItem, ExamResponse, ExamSkill, Language } from '../../../../shared/models';
import {
  buildExam,
  builtSentence,
  EXAM_MINUTES,
  EXAM_PARTS,
  ExamPaper,
  ExamResult,
  isAnswered,
  PaperItem,
  scoreExam,
} from '../../../../shared/utils/exam-engine';
import { CEFR_DESCRIPTORS } from '../../../../shared/utils/placement-engine';

type Step = 'intro' | 'loading' | 'exam' | 'review' | 'result' | 'error';

const MAX_PLAYS = 2;
const RTL = new Set(['ar']);
/** On-screen keys for characters that are hard to type on a Tunisian/French keyboard. */
const ACCENTS: Record<string, string[]> = {
  fr: ['é', 'è', 'ê', 'ë', 'à', 'â', 'ç', 'î', 'ï', 'ô', 'ù', 'û', 'œ'],
  de: ['ä', 'ö', 'ü', 'ß', 'Ä', 'Ö', 'Ü'],
  es: ['á', 'é', 'í', 'ó', 'ú', 'ñ', 'ü', '¿', '¡'],
  it: ['à', 'è', 'é', 'ì', 'ò', 'ù'],
};
const SKILL_LABELS: Record<ExamSkill, string> = {
  grammar: 'Grammar',
  vocabulary: 'Vocabulary',
  reading: 'Reading',
  listening: 'Listening',
  writing: 'Writing',
};

/** The 20-minute full CEFR exam for one language. */
@Component({
  selector: 'app-full-exam',
  imports: [ReactiveFormsModule, RouterLink, Icon, Flag],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '(window:beforeunload)': 'warnBeforeLeaving($event)' },
  templateUrl: './full-exam.html',
})
export class FullExam implements OnInit {
  private readonly speech = inject(SpeechService);
  private readonly results = inject(PlacementResultsService);
  private readonly history = inject(TestHistoryService);
  protected readonly auth = inject(AuthService);

  readonly language = input.required<Language>();
  /** Course level to start from: the estimate, capped at C1 (the highest course). */
  protected startLevel(level: string | null): string {
    return !level ? 'A1' : level === 'C2' ? 'C1' : level;
  }
  /** Back to the language picker. */
  readonly exit = output<void>();

  protected readonly minutes = EXAM_MINUTES;
  protected readonly parts = EXAM_PARTS;
  protected readonly descriptors = CEFR_DESCRIPTORS;
  protected readonly skillLabels = SKILL_LABELS;
  protected readonly skillOrder: ExamSkill[] = [
    'grammar',
    'vocabulary',
    'reading',
    'listening',
    'writing',
  ];
  protected readonly maxPlays = MAX_PLAYS;

  protected readonly step = signal<Step>('intro');
  protected readonly listening = signal<boolean | null>(null);
  protected readonly paper = signal<ExamPaper | null>(null);
  protected readonly responses = signal<Record<string, ExamResponse>>({});
  protected readonly flagged = signal<ReadonlySet<string>>(new Set());
  protected readonly index = signal(0);
  protected readonly plays = signal<Record<string, number>>({});
  protected readonly playing = signal<string | null>(null);
  protected readonly navigatorOpen = signal(false);
  protected readonly result = signal<ExamResult | null>(null);
  protected readonly timeUsedMs = signal(0);

  private deadline = 0;
  private startedAt = 0;
  private readonly now = signal(Date.now());
  private timer: ReturnType<typeof setInterval> | null = null;

  /** Typed answers use a reactive control, synced with the current item. */
  protected readonly gapControl = new FormControl('', { nonNullable: true });
  private readonly gapInput = viewChild<ElementRef<HTMLInputElement>>('gapInput');
  private readonly heading = viewChild<ElementRef<HTMLElement>>('questionHeading');

  protected readonly rtl = computed(() => RTL.has(this.language().code));
  protected readonly accents = computed(() => ACCENTS[this.language().code] ?? []);
  protected readonly current = computed(() => this.paper()?.items[this.index()] ?? null);
  protected readonly currentPart = computed(() => {
    const c = this.current();
    return c ? (this.paper()?.parts.find((p) => p.part.id === c.part) ?? null) : null;
  });
  protected readonly total = computed(() => this.paper()?.items.length ?? 0);
  protected readonly answeredCount = computed(
    () => Object.values(this.responses()).filter((r) => isAnswered(r)).length,
  );
  protected readonly remainingMs = computed(() => Math.max(0, this.deadline - this.now()));
  protected readonly clock = computed(() => {
    const s = Math.ceil(this.remainingMs() / 1000);
    return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  });
  protected readonly lowTime = computed(() => this.remainingMs() <= 2 * 60 * 1000);

  constructor() {
    this.gapControl.valueChanges.pipe(takeUntilDestroyed()).subscribe((value) => {
      const c = this.current();
      if (c?.item.kind === 'gap') this.setResponse(c.item.id, value);
    });
    inject(DestroyRef).onDestroy(() => {
      this.stopTimer();
      this.speech.stop();
    });
  }

  async ngOnInit() {
    this.listening.set(await this.speech.hasVoice(this.language().code));
  }

  // ── Flow ──────────────────────────────────────────────────────────────

  protected async start() {
    this.step.set('loading');
    try {
      const code = this.language().code;
      const pool = await loadExamBank(code);
      // Draw a fresh paper, avoiding the questions from the previous attempt.
      const paper = buildExam(pool, {
        listening: this.listening() === true,
        avoid: this.history.lastSeen(code, 'full'),
      });
      this.history.remember(
        code,
        'full',
        paper.items.map((p) => p.item.id),
      );
      this.paper.set(paper);
      this.responses.set({});
      this.flagged.set(new Set());
      this.plays.set({});
      this.result.set(null);
      this.startedAt = Date.now();
      this.deadline = this.startedAt + EXAM_MINUTES * 60 * 1000;
      this.startTimer();
      this.step.set('exam');
      this.goTo(0);
    } catch (err) {
      console.error('[FullExam]', err);
      this.step.set('error');
    }
  }

  protected goTo(i: number) {
    const paper = this.paper();
    if (!paper) return;
    this.speech.stop();
    this.playing.set(null);
    this.index.set(Math.max(0, Math.min(i, paper.items.length - 1)));
    const c = this.current();
    this.gapControl.setValue(
      c?.item.kind === 'gap' ? ((this.responses()[c.item.id] as string) ?? '') : '',
      {
        emitEvent: false,
      },
    );
    this.navigatorOpen.set(false);
    this.step.set('exam');
    queueMicrotask(() => this.heading()?.nativeElement.focus());
  }

  protected next() {
    if (this.index() + 1 >= this.total()) this.openReview();
    else this.goTo(this.index() + 1);
  }

  protected previous() {
    this.goTo(this.index() - 1);
  }

  protected openReview() {
    this.speech.stop();
    this.playing.set(null);
    this.step.set('review');
  }

  protected submit() {
    const paper = this.paper();
    if (!paper || this.step() === 'result') return;
    this.stopTimer();
    this.speech.stop();
    this.timeUsedMs.set(Math.min(Date.now(), this.deadline) - this.startedAt);
    const result = scoreExam(paper, this.responses());
    this.result.set(result);
    this.step.set('result');
    void this.results.save(this.language().code, {
      mode: 'full',
      level: result.level,
      approaching: result.approaching,
      correct: result.correct,
      total: result.total,
      score: result.score,
    });
    queueMicrotask(() => document.getElementById('exam-result')?.focus());
  }

  /** Leave a running test (answers are discarded). */
  protected quit() {
    if (window.confirm('Quit the test? Your answers will not be saved.')) this.backToLanguages();
  }

  protected backToLanguages() {
    this.stopTimer();
    this.speech.stop();
    this.exit.emit();
  }

  // ── Answers ───────────────────────────────────────────────────────────

  protected setResponse(id: string, response: ExamResponse) {
    this.responses.update((all) => ({ ...all, [id]: response }));
  }

  protected response(id: string): ExamResponse {
    return this.responses()[id] ?? null;
  }

  protected toggleFlag(id: string) {
    this.flagged.update((set) => {
      const next = new Set(set);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  /** Word tiles already placed (as token indexes). */
  protected placed(id: string): number[] {
    const r = this.responses()[id];
    return Array.isArray(r) ? r : [];
  }

  protected placeTile(id: string, token: number) {
    this.setResponse(id, [...this.placed(id), token]);
  }

  protected removeTile(id: string, position: number) {
    const tiles = this.placed(id).filter((_, i) => i !== position);
    this.setResponse(id, tiles.length ? tiles : null);
  }

  protected clearTiles(id: string) {
    this.setResponse(id, null);
  }

  protected insertAccent(char: string) {
    const el = this.gapInput()?.nativeElement;
    const value = this.gapControl.value;
    const start = el?.selectionStart ?? value.length;
    const end = el?.selectionEnd ?? value.length;
    this.gapControl.setValue(value.slice(0, start) + char + value.slice(end));
    queueMicrotask(() => {
      el?.focus();
      el?.setSelectionRange(start + char.length, start + char.length);
    });
  }

  protected async play(item: ExamItem) {
    if (item.kind !== 'choice' || !item.audio || this.playing()) return;
    const used = this.plays()[item.id] ?? 0;
    if (used >= MAX_PLAYS) return;
    this.plays.update((p) => ({ ...p, [item.id]: used + 1 }));
    this.playing.set(item.id);
    try {
      await this.speech.speak(item.audio, this.language().code, item.level);
    } finally {
      this.playing.set(null);
    }
  }

  // ── Display helpers ───────────────────────────────────────────────────

  protected gapParts(sentence: string): [string, string] {
    const [before, ...rest] = sentence.split('___');
    return [before, rest.join('___')];
  }

  protected statusOf(p: PaperItem): 'answered' | 'flagged' | 'empty' {
    if (this.flagged().has(p.item.id)) return 'flagged';
    return isAnswered(this.responses()[p.item.id]) ? 'answered' : 'empty';
  }

  protected answerText(p: PaperItem, response: ExamResponse): string {
    if (!isAnswered(response)) return 'No answer';
    const item = p.item;
    if (item.kind === 'choice') return item.options[response as number];
    if (item.kind === 'order') return builtSentence(item.words, response as number[]);
    return response as string;
  }

  protected correctText(item: ExamItem): string {
    if (item.kind === 'choice') return item.options[item.answerIndex];
    if (item.kind === 'order') return item.words.join(' ');
    return item.answers.join(' / ');
  }

  protected percent(correct: number, total: number): number {
    return total ? Math.round((correct / total) * 100) : 0;
  }

  protected formatDuration(ms: number): string {
    const s = Math.round(ms / 1000);
    return `${Math.floor(s / 60)} min ${String(s % 60).padStart(2, '0')} s`;
  }

  protected warnBeforeLeaving(event: BeforeUnloadEvent) {
    if (this.step() === 'exam' || this.step() === 'review') event.preventDefault();
  }

  // ── Timer ─────────────────────────────────────────────────────────────

  private startTimer() {
    this.stopTimer();
    this.now.set(Date.now());
    this.timer = setInterval(() => {
      this.now.set(Date.now());
      if (this.remainingMs() <= 0) this.submit();
    }, 1000);
  }

  private stopTimer() {
    if (this.timer) clearInterval(this.timer);
    this.timer = null;
  }
}
