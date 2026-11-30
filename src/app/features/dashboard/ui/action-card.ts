import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Icon, IconName } from '../../../shared/components/icon/icon';

export type ActionBadge = 'Free' | 'New' | 'Soon';

/**
 * Dashboard tile: logo-style icon, title, badge and a one-line description.
 * Renders as a router link when `link` is set, otherwise as a button emitting `pressed`.
 */
@Component({
  selector: 'app-action-card',
  imports: [NgTemplateOutlet, RouterLink, Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
  template: `
    <ng-template #body>
      <span
        class="grid size-11 shrink-0 place-items-center rounded-xl bg-white/[0.04] text-white ring-1 ring-white/15 ring-inset"
        aria-hidden="true"
      >
        <app-icon [name]="icon()" [size]="20" />
      </span>
      <span class="min-w-0 flex-1">
        <span class="flex flex-wrap items-center gap-2">
          <span class="font-display text-base font-semibold text-white">{{ title() }}</span>
          @if (badge(); as b) {
            <span
              class="rounded-full px-2 py-0.5 text-[11px] font-semibold"
              [class]="
                b === 'New'
                  ? 'bg-aurora-400/15 text-aurora-300'
                  : b === 'Soon'
                    ? 'bg-white/[0.06] text-mist-400'
                    : 'text-mist-500'
              "
              >{{ b }}</span
            >
          }
        </span>
        <span class="mt-1 block truncate text-sm text-mist-400">{{ description() }}</span>
        @if (cta()) {
          <span class="mt-4 flex items-center justify-end gap-1 text-sm font-semibold text-white">
            {{ cta() }} <app-icon name="chevron-right" [size]="16" />
          </span>
        }
      </span>
      @if (!cta()) {
        <app-icon
          name="chevron-right"
          [size]="18"
          class="shrink-0 self-center text-mist-500 transition group-hover:translate-x-0.5 group-hover:text-white"
        />
      }
    </ng-template>

    @if (link(); as path) {
      <a
        [routerLink]="path"
        [fragment]="fragment()"
        class="surface-interactive group flex h-full items-start gap-4 p-5"
      >
        <ng-container *ngTemplateOutlet="body" />
      </a>
    } @else {
      <button
        type="button"
        class="surface-interactive group flex h-full w-full items-start gap-4 p-5 text-left"
        (click)="pressed.emit()"
      >
        <ng-container *ngTemplateOutlet="body" />
      </button>
    }
  `,
})
export class ActionCard {
  readonly icon = input.required<IconName>();
  readonly title = input.required<string>();
  readonly description = input('');
  readonly badge = input<ActionBadge | null>(null);
  readonly link = input<string | null>(null);
  readonly fragment = input<string | undefined>(undefined);
  /** Optional call to action shown bottom-right (e.g. "Explore offers"). */
  readonly cta = input<string | null>(null);
  readonly pressed = output<void>();
}
