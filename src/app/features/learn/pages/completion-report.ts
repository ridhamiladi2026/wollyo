import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../core/auth/auth.service';
import { Icon } from '../../../shared/components/icon/icon';
import { EmptyState } from '../../../shared/components/states/states';
import type { CourseLevel } from '../../../shared/models';
import { EXAM_SECTION_LABELS, EXAM_SECTIONS } from '../../../shared/models';
import { printSheet } from '../../dashboard/tools/print';
import { LEVEL_INFO } from '../data';
import { formatDuration, totalSeconds } from '../engine/progress';
import { LearningService } from '../services/learning.service';
import { asLanguage, languageName } from './shared';

/**
 * Printable WOLLYO course-completion record for a passed level. It is deliberately NOT called
 * a CEFR certificate: WOLLYO is not an accredited certification body.
 */
@Component({
  selector: 'app-completion-report',
  imports: [RouterLink, Icon, EmptyState],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (!exam()) {
      <app-empty-state icon="award" heading="No completion record yet"
        message="A record is created when you pass this level’s final exam.">
        <a [routerLink]="['/dashboard/learn', lang(), 'exam', level()]" class="btn-primary">Exam details</a>
      </app-empty-state>
    } @else {
      @let e = exam()!;
      <div class="mb-4 flex flex-wrap gap-2">
        <a [routerLink]="['/dashboard/learn', lang()]" class="btn-ghost btn-sm"><app-icon name="arrow-left" [size]="14" /> Course</a>
        <button type="button" class="btn-primary btn-sm" (click)="print()"><app-icon name="file-text" [size]="14" /> Print or save as PDF</button>
      </div>
      <article class="print-root mx-auto max-w-[794px] rounded-xl bg-white p-10 text-[#1b1f27] shadow-card" aria-label="Course completion record">
        <p class="text-xs font-semibold uppercase tracking-[0.2em] text-[#0f8a6a]">WOLLYO · Course completion record</p>
        <h1 class="mt-4 font-display text-3xl font-semibold">{{ name() }} · Level {{ level() }} ({{ info().name }})</h1>
        <p class="mt-6 text-lg">This record confirms that <strong>{{ learner() }}</strong> passed the WOLLYO {{ name() }} {{ level() }} final examination.</p>
        <dl class="mt-8 grid grid-cols-2 gap-4 text-sm">
          <div><dt class="text-[#5b6475]">Date passed</dt><dd class="font-semibold">{{ date(e.submittedAt ?? e.startedAt) }}</dd></div>
          <div><dt class="text-[#5b6475]">Overall score</dt><dd class="font-semibold">{{ e.overall }}%</dd></div>
          @for (s of sections; track s) {
            <div><dt class="text-[#5b6475]">{{ labels[s] }}</dt><dd class="font-semibold">{{ e.sectionScores?.[s] }}%</dd></div>
          }
          <div><dt class="text-[#5b6475]">Writing evaluated by</dt><dd class="font-semibold">{{ e.evaluatedBy === 'ai' ? 'AI-assisted evaluator (published rubric)' : 'WOLLYO reviewer' }}</dd></div>
          <div><dt class="text-[#5b6475]">Assessment version</dt><dd class="font-semibold">{{ e.version }}</dd></div>
          <div><dt class="text-[#5b6475]">Recorded learning time ({{ name() }})</dt><dd class="font-semibold">{{ time() }}</dd></div>
          <div><dt class="text-[#5b6475]">Record ID</dt><dd class="font-mono text-xs">{{ e.id }}</dd></div>
        </dl>
        <p class="mt-8 text-sm">Level goal: {{ info().goal }}</p>
        <p class="mt-8 border-t border-[#dde1e8] pt-4 text-xs text-[#5b6475]">
          This is a WOLLYO course-completion record, not an official CEFR certificate. The examination covered
          reading, listening, grammar and vocabulary, and writing; speaking was not assessed. CEFR level names
          describe the course content and target level.
        </p>
      </article>
    }
  `,
})
export class CompletionReport {
  private readonly learning = inject(LearningService);
  private readonly auth = inject(AuthService);

  readonly lang = input.required<string>();
  readonly levelParam = input.required<string>({ alias: 'level' });
  protected readonly level = computed(() => this.levelParam() as CourseLevel);
  protected readonly name = computed(() => languageName(this.lang()));
  protected readonly info = computed(() => LEVEL_INFO[this.level()] ?? LEVEL_INFO.A1);
  protected readonly sections = EXAM_SECTIONS;
  protected readonly labels = EXAM_SECTION_LABELS;

  protected readonly exam = computed(
    () =>
      this.learning
        .data()
        .exams.find((e) => e.language === this.lang() && e.level === this.level() && e.status === 'passed') ?? null,
  );
  protected readonly learner = computed(() => {
    const meta = this.auth.user()?.user_metadata as { full_name?: string } | undefined;
    return meta?.full_name || this.auth.user()?.email || 'the learner';
  });
  protected readonly time = computed(() =>
    formatDuration(totalSeconds(this.learning.data(), asLanguage(this.lang()))),
  );

  protected date(iso: string) {
    return new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
  }

  protected print() {
    printSheet();
  }
}
