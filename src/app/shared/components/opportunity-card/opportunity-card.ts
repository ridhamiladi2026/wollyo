import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  FUNDING_LABELS,
  Opportunity,
  OPPORTUNITY_TYPE_LABELS,
  WORK_MODE_LABELS,
} from '../../models';
import { DeadlinePipe } from '../../pipes/deadline.pipe';
import { Icon } from '../icon/icon';
import { OPPORTUNITY_TYPE_META } from '../opportunity-type/opportunity-type';
import { SaveButton } from '../save-button/save-button';

@Component({
  selector: 'app-opportunity-card',
  imports: [RouterLink, Icon, SaveButton, DeadlinePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block h-full' },
  template: `
    @let o = opportunity();
    @let deadline = o.deadline | deadline;
    <article
      class="surface-interactive group relative flex h-full flex-col p-5 has-[a:focus-visible]:ring-2 has-[a:focus-visible]:ring-aurora-400 sm:p-6"
    >
      <div class="flex items-start justify-between gap-3">
        <span
          class="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset {{
            meta().accent
          }}"
        >
          <app-icon [name]="meta().icon" [size]="14" />
          {{ typeLabel() }}
        </span>
        <app-save-button class="relative z-10" [opportunityId]="o.id" [title]="o.title" />
      </div>

      <h3 class="mt-4 text-lg leading-snug font-semibold">
        <!-- The stretched link makes the whole card clickable while keeping one link per card. -->
        <a
          [routerLink]="['/opportunities', o.slug]"
          class="after:absolute after:inset-0 after:rounded-2xl focus-visible:outline-none"
        >
          {{ o.title }}
        </a>
      </h3>
      <p class="mt-1 text-sm text-mist-400">{{ o.organization }}</p>
      <p class="mt-3 line-clamp-2 text-sm leading-relaxed text-mist-300">{{ o.summary }}</p>

      <ul
        class="mt-4 mb-5 flex flex-wrap gap-x-4 gap-y-2 text-xs text-mist-300"
        aria-label="Key details"
      >
        <li class="inline-flex items-center gap-1.5">
          <app-icon name="map-pin" [size]="14" class="text-mist-500" />
          {{ o.city ? o.city + ', ' : '' }}{{ o.country }}
        </li>
        <li class="inline-flex items-center gap-1.5">
          <app-icon name="globe" [size]="14" class="text-mist-500" />
          {{ workModeLabel() }}
        </li>
        <li class="inline-flex items-center gap-1.5">
          <app-icon name="coin" [size]="14" class="text-mist-500" />
          {{ fundingLabel() }}
        </li>
      </ul>

      <div
        class="mt-auto flex items-center justify-between gap-3 border-t border-white/[0.06] pt-4"
      >
        <span
          class="inline-flex items-center gap-1.5 text-xs font-medium"
          [class.text-ember-400]="deadline.tone === 'soon'"
          [class.text-mist-300]="deadline.tone !== 'soon'"
        >
          <app-icon name="clock" [size]="14" />
          {{ deadline.label }}
        </span>
        <span
          class="inline-flex items-center gap-1 text-xs font-semibold text-aurora-300 transition group-hover:gap-2"
          aria-hidden="true"
        >
          View <app-icon name="arrow-right" [size]="14" />
        </span>
      </div>
    </article>
  `,
})
export class OpportunityCard {
  readonly opportunity = input.required<Opportunity>();

  protected readonly meta = computed(() => OPPORTUNITY_TYPE_META[this.opportunity().type]);
  protected readonly typeLabel = computed(() => OPPORTUNITY_TYPE_LABELS[this.opportunity().type]);
  protected readonly fundingLabel = computed(() => FUNDING_LABELS[this.opportunity().funding]);
  protected readonly workModeLabel = computed(() => WORK_MODE_LABELS[this.opportunity().workMode]);
}
