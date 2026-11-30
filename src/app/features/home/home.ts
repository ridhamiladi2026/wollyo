import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { OpportunitiesService } from '../../core/services/opportunities.service';
import { SAMPLE_LANGUAGES } from '../../shared/data/sample-languages';
import { Icon, IconName } from '../../shared/components/icon/icon';
import { OpportunityCard } from '../../shared/components/opportunity-card/opportunity-card';
import { OPPORTUNITY_TYPE_META } from '../../shared/components/opportunity-type/opportunity-type';
import { SectionHeading } from '../../shared/components/section-heading/section-heading';
import { CardSkeleton, SampleDataNotice } from '../../shared/components/states/states';
import { CEFR_LEVELS, OPPORTUNITY_TYPE_LABELS, OpportunityType } from '../../shared/models';
import { facetValues } from '../../shared/utils/opportunity-filters';
import { HeroOrbit } from './hero-orbit/hero-orbit';
import { Flag } from '../../shared/components/flag/flag';

interface Step {
  icon: IconName;
  title: string;
  text: string;
}

@Component({
  selector: 'app-home',
  imports: [
    ReactiveFormsModule,
    RouterLink,
    Icon,
    Flag,
    OpportunityCard,
    SectionHeading,
    CardSkeleton,
    SampleDataNotice,
    HeroOrbit,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './home.html',
})
export class Home {
  private readonly router = inject(Router);
  protected readonly opportunities = inject(OpportunitiesService);

  protected readonly searchForm = new FormGroup({
    query: new FormControl('', { nonNullable: true }),
  });
  protected readonly languages = SAMPLE_LANGUAGES;

  protected readonly featured = computed(() => this.opportunities.featured().slice(0, 3));

  protected readonly heroCardEyebrow = computed(() => {
    const first = this.featured()[0];
    return first
      ? `${OPPORTUNITY_TYPE_LABELS[first.type]} · ${first.country}`
      : 'Scholarship · Germany';
  });

  protected readonly facets = computed(() => facetValues(this.opportunities.all()));

  protected readonly stats = computed(() => {
    const all = this.opportunities.all();
    const facets = this.facets();
    return [
      { value: all.length, label: 'open opportunities' },
      { value: facets.countries.length, label: 'countries' },
      { value: facets.typeCounts.size, label: 'opportunity types' },
      { value: this.languages.length, label: 'languages to learn' },
    ];
  });

  protected readonly categories = computed(() =>
    (Object.keys(OPPORTUNITY_TYPE_LABELS) as OpportunityType[]).map((type) => ({
      type,
      label: OPPORTUNITY_TYPE_LABELS[type],
      count: this.facets().typeCounts.get(type) ?? 0,
      ...OPPORTUNITY_TYPE_META[type],
    })),
  );

  protected readonly steps: Step[] = [
    {
      icon: 'compass',
      title: 'Discover',
      text: 'Search scholarships, internships, jobs and exchanges, filtered by country, funding and language.',
    },
    {
      icon: 'languages',
      title: 'Prepare',
      text: 'Level up the language each opportunity asks for, and polish your CV and motivation letter.',
    },
    {
      icon: 'target',
      title: 'Apply & track',
      text: 'Save what matters, follow every deadline and keep all your applications in one dashboard.',
    },
  ];

  protected readonly cefrLevels = CEFR_LEVELS;

  protected readonly careerItems: Step[] = [
    { icon: 'file-text', title: 'CV builder', text: 'Europass-friendly layouts and examples.' },
    { icon: 'award', title: 'Motivation letters', text: 'Structures that selection panels love.' },
    { icon: 'mic', title: 'Interview prep', text: 'Practise common questions, in any language.' },
  ];

  constructor() {
    void this.opportunities.load();
  }

  protected submitSearch() {
    const q = this.searchForm.controls.query.value.trim();
    void this.router.navigate(['/opportunities'], { queryParams: q ? { q } : {} });
  }
}
