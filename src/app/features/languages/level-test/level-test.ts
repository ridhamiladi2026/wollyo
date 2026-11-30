import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  ElementRef,
  inject,
  Injector,
  input,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../core/auth/auth.service';
import { PlacementResultsService } from '../../../core/services/placement-results.service';
import { Flag } from '../../../shared/components/flag/flag';
import { Icon } from '../../../shared/components/icon/icon';
import { FullExam } from './full-exam/full-exam';
import { hasPlacementTest, loadExamBank } from '../../../shared/data/placement';
import { drawItems, QUICK_BLUEPRINT } from '../../../shared/utils/exam-engine';
import { TestHistoryService } from '../../../core/services/test-history.service';
import {
  CEFR_LEVELS,
  CefrLevel,
  Language,
  PlacementQuestion,
  PlacementSkill,
} from '../../../shared/models';
import {
  answerCurrent,
  askedIds,
  CEFR_DESCRIPTORS,
  createPlacement,
  currentItem,
  PlacementAnswer,
  PlacementState,
  placementResult,
  progress,
} from '../../../shared/utils/placement-engine';

type Step = 'choose' | 'full' | 'loading' | 'test' | 'result' | 'error';

const RTL_LANGUAGES = new Set(['ar']);
const SKILL_LABELS: Record<PlacementSkill, string> = {
  grammar: 'Grammar',
  vocabulary: 'Vocabulary',
  reading: 'Reading',
};

/** Language placement test: pick a language, take an adaptive CEFR test, review the result. */
@Component({
  selector: 'app-level-test',
  imports: [ReactiveFormsModule, RouterLink, Icon, Flag, FullExam],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './level-test.html',
})
export class LevelTest {
  private readonly results = inject(PlacementResultsService);
  private readonly history = inject(TestHistoryService);
  protected readonly auth = inject(AuthService);
  private readonly injector = inject(Injector);

  /** Languages offered on the page; only those with a question bank are testable. */
  readonly languages = input.required<Language[]>();
  /** Course level to start from: the estimate, capped at C1 (the highest course). */
  protected startLevel(level: string | null): string {
    return !level ? 'A1' : level === 'C2' ? 'C1' : level;
  }
  /** Pre-selects a language (e.g. from `/languages?test=fr`). */
  readonly initialLanguage = input<string | undefined>(undefined);

  protected readonly step = signal<Step>('choose');
  protected readonly selected = signal<Language | null>(null);
  /** Full 20-minute exam (default) or the quick adaptive check. */
  protected readonly mode = signal<'full' | 'quick'>('full');
  private readonly state = signal<PlacementState | null>(null);

  protected readonly answer = new FormControl<number | null>(null);
  protected readonly chosen = toSignal(this.answer.valueChanges, { initialValue: null });

  protected readonly testable = computed(() =>
    this.languages().filter((l) => hasPlacementTest(l.code)),
  );
  protected readonly item = computed(() => {
    const s = this.state();
    return s ? currentItem(s) : null;
  });
  protected readonly position = computed(() => {
    const s = this.state();
    if (!s) return null;
    return {
      section: s.sectionIndex + 1,
      sections: s.sections.length,
      question: s.itemIndex + 1,
      questions: s.sections[s.sectionIndex]?.asked ?? 0,
      ...progress(s),
    };
  });
  protected readonly result = computed(() => {
    const s = this.state();
    return s?.finished ? placementResult(s) : null;
  });
  protected readonly rtl = computed(() => RTL_LANGUAGES.has(this.selected()?.code ?? ''));

  protected readonly levels = CEFR_LEVELS;
  protected readonly descriptors = CEFR_DESCRIPTORS;
  protected readonly skillLabels = SKILL_LABELS;
  protected readonly skills: PlacementSkill[] = ['grammar', 'vocabulary', 'reading'];

  private readonly questionHeading = viewChild<ElementRef<HTMLElement>>('questionHeading');
  private readonly resultHeading = viewChild<ElementRef<HTMLElement>>('resultHeading');

  constructor() {
    // Honour a pre-selected language once the list is available.
    effect(() => {
      const code = this.initialLanguage();
      const match = this.testable().find((l) => l.code === code);
      if (match && untracked(this.step) === 'choose') this.selected.set(match);
    });
  }

  protected choose(language: Language) {
    this.selected.set(language);
  }

  protected start() {
    if (!this.selected()) return;
    if (this.mode() === 'full') this.step.set('full');
    else void this.startQuick();
  }

  private async startQuick() {
    const language = this.selected();
    if (!language) return;
    this.step.set('loading');
    try {
      // Draw up to 8 questions per level, preferring ones not asked in the previous attempt.
      const pool = await loadExamBank(language.code);
      const drawn = drawItems(pool, QUICK_BLUEPRINT, {
        avoid: this.history.lastSeen(language.code, 'quick'),
      });
      const questions = drawn.flatMap((i): PlacementQuestion[] =>
        i.kind === 'choice' && !i.audio && i.skill !== 'listening' && i.skill !== 'writing'
          ? [
              {
                id: i.id,
                level: i.level,
                skill: i.skill,
                passage: i.passage,
                prompt: i.prompt,
                options: i.options,
                answerIndex: i.answerIndex,
                explanation: i.explanation,
              },
            ]
          : [],
      );
      this.state.set(createPlacement(questions));
      this.answer.reset(null);
      this.step.set('test');
      this.focus(this.questionHeading);
    } catch (err) {
      console.error('[LevelTest]', err);
      this.step.set('error');
    }
  }

  protected next() {
    if (this.chosen() === null) return;
    this.advance(this.chosen());
  }

  protected dontKnow() {
    this.advance(null);
  }

  protected restart() {
    void this.startQuick();
  }

  protected changeLanguage() {
    this.state.set(null);
    this.step.set('choose');
  }

  /** Text of an answer in the review ("I don't know" for skipped). */
  protected optionText(options: string[], answer: PlacementAnswer): string {
    return answer === null ? 'I don’t know' : options[answer];
  }

  protected sectionFor(level: CefrLevel) {
    return this.result()?.sections.find((s) => s.level === level) ?? null;
  }

  protected readonly confidenceText = {
    high: 'High confidence: the levels around your result were clear-cut.',
    medium: 'Medium confidence: take the full 20-minute test for a more precise result.',
    low: 'Low confidence: your answers were borderline across levels. The full 20-minute test will place you more precisely.',
  };

  protected percent(correct: number, total: number): number {
    return total ? Math.round((correct / total) * 100) : 0;
  }

  private advance(answer: PlacementAnswer) {
    const current = this.state();
    if (!current) return;
    const nextState = answerCurrent(current, answer);
    this.state.set(nextState);
    this.answer.reset(null);

    if (nextState.finished) {
      this.step.set('result');
      const r = placementResult(nextState);
      // Only the questions actually asked are rotated out of the next attempt.
      this.history.remember(this.selected()!.code, 'quick', askedIds(nextState));
      void this.results.save(this.selected()!.code, {
        mode: 'quick',
        level: r.level,
        approaching: r.approaching,
        correct: r.correct,
        total: r.total,
      });
      this.focus(this.resultHeading);
    } else {
      this.focus(this.questionHeading);
    }
  }

  /** Moves focus to the new content so keyboard and screen-reader users follow along. */
  private focus(target: () => ElementRef<HTMLElement> | undefined) {
    afterNextRender(() => target()?.nativeElement.focus(), { injector: this.injector });
  }
}
