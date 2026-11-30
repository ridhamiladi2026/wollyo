import { inject } from '@angular/core';
import { ResolveFn, Routes } from '@angular/router';
import { OpportunitiesService } from '../../core/services/opportunities.service';
import { Opportunity } from '../../shared/models';

export type OpportunityLookup =
  { status: 'found'; opportunity: Opportunity } | { status: 'not-found' } | { status: 'error' };

/** Never rejects, so the page can render a proper "not found" or "error" state. */
export const opportunityResolver: ResolveFn<OpportunityLookup> = async (route) => {
  try {
    const opportunity = await inject(OpportunitiesService).getBySlug(route.paramMap.get('slug')!);
    return opportunity ? { status: 'found', opportunity } : { status: 'not-found' };
  } catch (err) {
    console.error('[opportunityResolver]', err);
    return { status: 'error' };
  }
};

export const opportunityTitleResolver: ResolveFn<string> = async (route) => {
  try {
    const opportunity = await inject(OpportunitiesService).getBySlug(route.paramMap.get('slug')!);
    return opportunity?.title ?? 'Opportunity not found';
  } catch {
    return 'Opportunity';
  }
};

export const OPPORTUNITIES_ROUTES: Routes = [
  {
    path: '',
    title: 'Discover opportunities',
    loadComponent: () =>
      import('./opportunities-list/opportunities-list').then((m) => m.OpportunitiesList),
  },
  {
    path: ':slug',
    title: opportunityTitleResolver,
    resolve: { lookup: opportunityResolver },
    loadComponent: () =>
      import('./opportunity-detail/opportunity-detail').then((m) => m.OpportunityDetail),
  },
];
