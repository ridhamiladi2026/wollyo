import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { RouterLink } from '@angular/router';
import { OpportunitiesService } from '../../../core/services/opportunities.service';
import { Icon } from '../../../shared/components/icon/icon';
import { OpportunityCard } from '../../../shared/components/opportunity-card/opportunity-card';
import { OPPORTUNITY_TYPE_META } from '../../../shared/components/opportunity-type/opportunity-type';
import { SaveButton } from '../../../shared/components/save-button/save-button';
import { EmptyState, SampleDataNotice } from '../../../shared/components/states/states';
import { SAMPLE_LANGUAGES } from '../../../shared/data/sample-languages';
import {
  FUNDING_LABELS,
  LEVEL_LABELS,
  OPPORTUNITY_TYPE_LABELS,
  WORK_MODE_LABELS,
} from '../../../shared/models';
import { DeadlinePipe, LongDatePipe } from '../../../shared/pipes/deadline.pipe';
import { OpportunityLookup } from '../opportunities.routes';
import { Flag } from '../../../shared/components/flag/flag';

@Component({
  selector: 'app-opportunity-detail',
  imports: [
    RouterLink,
    Icon,
    Flag,
    OpportunityCard,
    SaveButton,
    EmptyState,
    SampleDataNotice,
    DeadlinePipe,
    LongDatePipe,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './opportunity-detail.html',
})
export class OpportunityDetail {
  private readonly service = inject(OpportunitiesService);
  private readonly snackBar = inject(MatSnackBar);

  /** Bound from the route resolver via `withComponentInputBinding()`. */
  readonly lookup = input.required<OpportunityLookup>();

  protected readonly usingSampleData = this.service.usingSampleData;
  /** Career tools, opened with this opportunity preselected. */
  protected readonly tools = [
    { label: 'Check my CV match', icon: 'target' as const, path: '/dashboard/tools/job-match' },
    {
      label: 'Write my motivation letter',
      icon: 'sparkles' as const,
      path: '/dashboard/tools/motivation-letter',
    },
    {
      label: 'Prepare the interview',
      icon: 'mic' as const,
      path: '/dashboard/tools/interview-prep',
    },
  ];
  protected readonly opportunity = computed(() => {
    const lookup = this.lookup();
    return lookup.status === 'found' ? lookup.opportunity : null;
  });

  protected readonly typeMeta = computed(() => {
    const o = this.opportunity();
    return o ? { ...OPPORTUNITY_TYPE_META[o.type], label: OPPORTUNITY_TYPE_LABELS[o.type] } : null;
  });

  protected readonly facts = computed(() => {
    const o = this.opportunity();
    if (!o) return [];
    return [
      {
        icon: 'map-pin' as const,
        label: 'Location',
        value: [o.city, o.country].filter(Boolean).join(', '),
      },
      { icon: 'globe' as const, label: 'Work mode', value: WORK_MODE_LABELS[o.workMode] },
      { icon: 'coin' as const, label: 'Funding', value: FUNDING_LABELS[o.funding] },
      {
        icon: 'users' as const,
        label: 'Who can apply',
        value: o.levels.map((l) => LEVEL_LABELS[l]).join(', ') || 'Everyone',
      },
    ];
  });

  /** Required languages that WOLLYO teaches, for the "get ready" prompt. */
  protected readonly learnableLanguages = computed(() => {
    const required = this.opportunity()?.languages ?? [];
    return SAMPLE_LANGUAGES.filter((l) => required.includes(l.name));
  });

  protected readonly related = computed(() => {
    const o = this.opportunity();
    if (!o) return [];
    return this.service
      .all()
      .filter((x) => x.id !== o.id && (x.type === o.type || x.country === o.country))
      .slice(0, 3);
  });

  constructor() {
    void this.service.load();
  }

  protected async share() {
    const o = this.opportunity();
    if (!o) return;
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title: o.title, text: o.summary, url });
      } else {
        await navigator.clipboard.writeText(url);
        this.snackBar.open('Link copied to clipboard', undefined, { duration: 2500 });
      }
    } catch (err) {
      // The user closing the share sheet is not an error worth reporting.
      if (err instanceof DOMException && err.name === 'AbortError') return;
      this.snackBar.open('Couldn’t share this page', 'Dismiss', { duration: 4000 });
    }
  }
}
