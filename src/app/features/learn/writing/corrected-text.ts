import { ChangeDetectionStrategy, Component, computed, input, linkedSignal, output } from '@angular/core';
import { Icon } from '../../../shared/components/icon/icon';
import type { WritingIssue } from './writing-checker';

const CATEGORY: Record<WritingIssue['category'], { label: string; cls: string }> = {
  grammar: { label: 'Grammar', cls: 'decoration-rose-400 bg-rose-400/10' },
  spelling: { label: 'Spelling', cls: 'decoration-ember-400 bg-ember-400/10' },
  punctuation: { label: 'Punctuation', cls: 'decoration-sky-400 bg-sky-400/10' },
  style: { label: 'Style', cls: 'decoration-iris-400 bg-iris-400/10' },
};

/**
 * The learner's text with each issue underlined. Selecting an issue shows the explanation and
 * suggestions; applying a suggestion emits the fix so the editor can update the text.
 */
@Component({
  selector: 'app-corrected-text',
  imports: [Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div [class]="compact() ? 'grid gap-3' : 'grid gap-4 lg:grid-cols-[minmax(0,1fr)_280px]'">
      <p class="whitespace-pre-wrap rounded-xl bg-white/[0.03] p-4 leading-8 text-mist-100" [attr.lang]="language()">
        @for (part of parts(); track $index) {
          @if (part.issue; as issue) {
            <button type="button"
              class="rounded px-0.5 underline decoration-2 underline-offset-4 transition"
              [class]="cls(issue) + (selected() === issue ? ' ring-2 ring-white/40' : '')"
              [attr.aria-label]="label(issue) + ': ' + part.text" (click)="selected.set(issue)">{{ part.text }}</button>
          } @else {
            <span>{{ part.text }}</span>
          }
        }
      </p>

      <aside class="space-y-3" aria-live="polite">
        @if (selected(); as s) {
          <div class="rounded-xl border border-white/10 p-4 text-sm">
            <p class="text-xs font-semibold uppercase tracking-wide text-mist-500">{{ label(s) }}</p>
            <p class="mt-1 font-medium text-white" [attr.lang]="language()">“{{ text().slice(s.offset, s.offset + s.length) }}”</p>
            <p class="mt-2 text-mist-300">{{ s.message }}</p>
            @if (s.replacements.length && !readonly()) {
              <div class="mt-3 flex flex-wrap gap-2">
                @for (r of s.replacements; track r) {
                  <button type="button" class="btn-primary btn-sm" [attr.lang]="language()" (click)="fix(s, r)">
                    <app-icon name="check" [size]="12" /> {{ r || '(remove)' }}
                  </button>
                }
              </div>
            }
            @if (s.replacements.length && readonly()) {
              <p class="mt-2 text-mist-200">Correct: <strong class="text-white" [attr.lang]="language()">{{ s.replacements[0] }}</strong></p>
            }
            <button type="button" class="btn-ghost btn-sm mt-2" (click)="readonly() ? selected.set(null) : ignore(s)">{{ readonly() ? 'Close' : 'Ignore' }}</button>
          </div>
        } @else if (visible().length) {
          <p class="text-sm text-mist-400">Click an underlined word to see the explanation{{ readonly() ? "" : " and fix it" }}.</p>
        } @else {
          <p class="flex items-center gap-2 text-sm text-aurora-300"><app-icon name="check" [size]="16" /> No more issues found.</p>
        }
        <ul class="space-y-1 text-xs">
          @for (c of counts(); track c.key) {
            <li class="flex items-center gap-2"><span class="size-2.5 rounded-full" [class]="dot(c.key)"></span>{{ c.label }}: {{ c.n }}</li>
          }
        </ul>
      </aside>
    </div>
  `,
})
export class CorrectedText {
  readonly text = input.required<string>();
  readonly issues = input.required<WritingIssue[]>();
  readonly language = input.required<string>();
  /** One column (for chat bubbles). */
  readonly compact = input(false);
  /** Hide the apply buttons (read-only review). */
  readonly readonly = input(false);
  readonly apply = output<{ issue: WritingIssue; replacement: string }>();

  /** Issues the learner chose to ignore in this view. */
  private readonly ignored = linkedSignal<WritingIssue[], Set<WritingIssue>>({
    source: this.issues,
    computation: () => new Set(),
  });
  protected readonly selected = linkedSignal<WritingIssue[], WritingIssue | null>({
    source: this.issues,
    computation: () => null,
  });
  protected readonly visible = computed(() =>
    this.issues()
      .filter((i) => !this.ignored().has(i))
      .sort((a, b) => a.offset - b.offset),
  );

  /** Text split into plain and flagged spans (overlapping issues are skipped). */
  protected readonly parts = computed(() => {
    const text = this.text();
    const out: { text: string; issue?: WritingIssue }[] = [];
    let pos = 0;
    for (const issue of this.visible()) {
      if (issue.offset < pos || issue.offset + issue.length > text.length) continue;
      if (issue.offset > pos) out.push({ text: text.slice(pos, issue.offset) });
      out.push({ text: text.slice(issue.offset, issue.offset + Math.max(1, issue.length)), issue });
      pos = issue.offset + Math.max(1, issue.length);
    }
    if (pos < text.length) out.push({ text: text.slice(pos) });
    return out;
  });

  protected readonly counts = computed(() =>
    (Object.keys(CATEGORY) as WritingIssue['category'][])
      .map((key) => ({ key, label: CATEGORY[key].label, n: this.visible().filter((i) => i.category === key).length }))
      .filter((c) => c.n > 0),
  );

  protected cls(i: WritingIssue) {
    return CATEGORY[i.category].cls;
  }
  protected dot(k: WritingIssue['category']) {
    return CATEGORY[k].cls.split(' ')[1].replace('/10', '');
  }
  protected label(i: WritingIssue) {
    return CATEGORY[i.category].label;
  }

  protected fix(issue: WritingIssue, replacement: string) {
    this.apply.emit({ issue, replacement });
  }

  protected ignore(issue: WritingIssue) {
    this.ignored.update((s) => new Set(s).add(issue));
    this.selected.set(null);
  }
}
