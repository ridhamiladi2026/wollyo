import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { Icon, IconName } from '../icon/icon';

/** Friendly placeholder for lists with no results. Project actions via content. */
@Component({
  selector: 'app-empty-state',
  imports: [Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="surface flex flex-col items-center px-6 py-14 text-center" role="status">
      <span
        class="grid size-14 place-items-center rounded-2xl border border-white/10 bg-white/[0.03] text-aurora-300"
      >
        <app-icon [name]="icon()" [size]="26" />
      </span>
      <h3 class="mt-5 text-lg font-semibold">{{ heading() }}</h3>
      @if (message()) {
        <p class="mt-2 max-w-md text-sm text-mist-400">{{ message() }}</p>
      }
      <div class="mt-6 flex flex-wrap justify-center gap-3"><ng-content /></div>
    </div>
  `,
})
export class EmptyState {
  readonly icon = input<IconName>('compass');
  readonly heading = input.required<string>();
  readonly message = input('');
}

/** Error panel with an optional retry action. */
@Component({
  selector: 'app-error-state',
  imports: [Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      class="surface flex flex-col items-center border-rose-400/20 px-6 py-12 text-center"
      role="alert"
    >
      <span class="grid size-12 place-items-center rounded-2xl bg-rose-400/10 text-rose-400">
        <app-icon name="alert" [size]="22" />
      </span>
      <h3 class="mt-4 text-base font-semibold">{{ heading() }}</h3>
      <p class="mt-2 max-w-md text-sm text-mist-400">{{ message() }}</p>
      <button type="button" class="btn-secondary btn-sm mt-5" (click)="retry.emit()">
        <app-icon name="refresh" [size]="14" /> Try again
      </button>
    </div>
  `,
})
export class ErrorState {
  readonly heading = input('Something went wrong');
  readonly message = input('Please try again in a moment.');
  readonly retry = output<void>();
}

/** Skeleton placeholder matching the opportunity card layout. */
@Component({
  selector: 'app-card-skeleton',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { 'aria-hidden': 'true', class: 'block' },
  template: `
    <div class="surface p-6">
      <div class="flex justify-between">
        <div class="skeleton h-6 w-28 rounded-full"></div>
        <div class="skeleton size-10 rounded-full"></div>
      </div>
      <div class="skeleton mt-5 h-5 w-4/5"></div>
      <div class="skeleton mt-2 h-4 w-2/5"></div>
      <div class="skeleton mt-4 h-4 w-full"></div>
      <div class="skeleton mt-2 h-4 w-3/4"></div>
      <div class="skeleton mt-6 h-4 w-1/2"></div>
    </div>
  `,
})
export class CardSkeleton {}

/** Clearly marks content that comes from bundled sample data rather than a live database. */
@Component({
  selector: 'app-sample-data-notice',
  imports: [Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <p
      class="inline-flex items-center gap-2 rounded-full border border-ember-400/30 bg-ember-400/10 px-3 py-1 text-xs font-medium text-ember-400"
    >
      <app-icon name="sparkles" [size]="14" />
      {{ text() }}
    </p>
  `,
})
export class SampleDataNotice {
  readonly text = input('Sample data — organisations and programmes shown are fictional');
}
