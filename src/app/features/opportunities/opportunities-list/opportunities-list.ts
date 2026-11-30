import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { debounceTime } from 'rxjs';
import { OpportunitiesService } from '../../../core/services/opportunities.service';
import { Icon } from '../../../shared/components/icon/icon';
import { OpportunityCard } from '../../../shared/components/opportunity-card/opportunity-card';
import { OPPORTUNITY_TYPE_META } from '../../../shared/components/opportunity-type/opportunity-type';
import {
  CardSkeleton,
  EmptyState,
  ErrorState,
  SampleDataNotice,
} from '../../../shared/components/states/states';
import {
  DEFAULT_OPPORTUNITY_FILTERS,
  FUNDING_LABELS,
  FundingType,
  OPPORTUNITY_TYPE_LABELS,
  OpportunityFilters,
  OpportunitySort,
  OpportunityType,
  WORK_MODE_LABELS,
  WorkMode,
} from '../../../shared/models';
import { facetValues, filterOpportunities } from '../../../shared/utils/opportunity-filters';
import { activeFilterCount, filtersFromParams, filtersToParams } from './filter-query-params';

const TYPES = Object.keys(OPPORTUNITY_TYPE_LABELS) as OpportunityType[];

const typeFlags = (selected: readonly OpportunityType[]) =>
  Object.fromEntries(TYPES.map((t) => [t, selected.includes(t)])) as Record<
    OpportunityType,
    boolean
  >;

const sameFilters = (a: OpportunityFilters, b: OpportunityFilters) =>
  JSON.stringify(filtersToParams(a)) === JSON.stringify(filtersToParams(b));

@Component({
  selector: 'app-opportunities-list',
  imports: [
    ReactiveFormsModule,
    RouterLink,
    Icon,
    OpportunityCard,
    CardSkeleton,
    EmptyState,
    ErrorState,
    SampleDataNotice,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './opportunities-list.html',
})
export class OpportunitiesList {
  protected readonly service = inject(OpportunitiesService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly fb = inject(NonNullableFormBuilder);

  protected readonly typeOptions = TYPES.map((value) => ({
    value,
    label: OPPORTUNITY_TYPE_LABELS[value],
    icon: OPPORTUNITY_TYPE_META[value].icon,
  }));
  protected readonly fundingOptions = Object.entries(FUNDING_LABELS) as [FundingType, string][];
  protected readonly workModeOptions = Object.entries(WORK_MODE_LABELS) as [WorkMode, string][];
  protected readonly closingOptions = [
    { value: 0, label: 'Any time' },
    { value: 7, label: 'Next 7 days' },
    { value: 30, label: 'Next 30 days' },
    { value: 90, label: 'Next 3 months' },
  ];
  protected readonly sortOptions: { value: OpportunitySort; label: string }[] = [
    { value: 'deadline', label: 'Deadline (soonest)' },
    { value: 'newest', label: 'Recently added' },
    { value: 'title', label: 'Title (A–Z)' },
  ];

  protected readonly form = this.fb.group({
    query: ['', Validators.maxLength(100)],
    types: this.fb.group(typeFlags([])),
    country: [''],
    funding: ['' as FundingType | ''],
    workMode: ['' as WorkMode | ''],
    language: [''],
    closingWithinDays: [0],
    sort: ['deadline' as OpportunitySort],
  });

  /** The filters currently applied to the list (kept in sync with the URL). */
  protected readonly filters = signal<OpportunityFilters>(DEFAULT_OPPORTUNITY_FILTERS);
  protected readonly filtersOpen = signal(false);

  protected readonly facets = computed(() => facetValues(this.service.all()));
  protected readonly results = computed(() =>
    filterOpportunities(this.service.all(), this.filters()),
  );
  protected readonly activeCount = computed(() => activeFilterCount(this.filters()));
  protected readonly hasAnyFilter = computed(
    () => this.activeCount() > 0 || this.filters().query.trim().length > 0,
  );

  constructor() {
    void this.service.load();

    // URL → form (initial load, back/forward, footer links while on this page).
    this.route.queryParams.pipe(takeUntilDestroyed()).subscribe((params) => {
      const next = filtersFromParams(params);
      if (sameFilters(next, this.filters())) return;
      this.form.setValue({ ...next, types: typeFlags(next.types) }, { emitEvent: false });
      this.filters.set(next);
    });

    // Form → list + URL.
    this.form.valueChanges.pipe(debounceTime(200), takeUntilDestroyed()).subscribe(() => {
      if (this.form.invalid) return;
      const next = this.readForm();
      if (sameFilters(next, this.filters())) return;
      this.filters.set(next);
      void this.router.navigate([], {
        relativeTo: this.route,
        queryParams: filtersToParams(next),
        replaceUrl: true,
      });
    });
  }

  protected clearFilters() {
    this.form.reset();
  }

  protected toggleFilters() {
    this.filtersOpen.update((open) => !open);
  }

  private readForm(): OpportunityFilters {
    const v = this.form.getRawValue();
    return {
      ...v,
      closingWithinDays: Number(v.closingWithinDays),
      types: TYPES.filter((t) => v.types[t]),
    };
  }
}
