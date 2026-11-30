import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/** Section title block used across marketing pages. */
@Component({
  selector: 'app-section-heading',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
  template: `
    <div [class]="align() === 'center' ? 'mx-auto max-w-2xl text-center' : 'max-w-2xl'">
      @if (eyebrow()) {
        <p class="eyebrow">{{ eyebrow() }}</p>
      }
      <h2 class="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">{{ heading() }}</h2>
      @if (description()) {
        <p class="mt-4 text-base leading-relaxed text-mist-400 sm:text-lg">{{ description() }}</p>
      }
    </div>
  `,
})
export class SectionHeading {
  readonly eyebrow = input('');
  readonly heading = input.required<string>();
  readonly description = input('');
  readonly align = input<'left' | 'center'>('left');
}
