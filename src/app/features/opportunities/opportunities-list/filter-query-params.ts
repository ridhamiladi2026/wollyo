import { Params } from '@angular/router';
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

const SORTS: OpportunitySort[] = ['deadline', 'newest', 'title'];
const CLOSING_WINDOWS = [0, 7, 30, 90];

/** Reads filters from the URL, ignoring unknown or malformed values. */
export function filtersFromParams(params: Params): OpportunityFilters {
  const str = (key: string) => (typeof params[key] === 'string' ? (params[key] as string) : '');
  const types = str('type')
    .split(',')
    .filter((t): t is OpportunityType => Object.hasOwn(OPPORTUNITY_TYPE_LABELS, t));
  const funding = str('funding');
  const mode = str('mode');
  const sort = str('sort') as OpportunitySort;
  const closing = Number(str('closing'));

  return {
    query: str('q').slice(0, 100),
    types,
    country: str('country'),
    funding: Object.hasOwn(FUNDING_LABELS, funding) ? (funding as FundingType) : '',
    workMode: Object.hasOwn(WORK_MODE_LABELS, mode) ? (mode as WorkMode) : '',
    language: str('lang'),
    closingWithinDays: CLOSING_WINDOWS.includes(closing) ? closing : 0,
    sort: SORTS.includes(sort) ? sort : DEFAULT_OPPORTUNITY_FILTERS.sort,
  };
}

/** Writes only non-default filters so shared URLs stay short. */
export function filtersToParams(f: OpportunityFilters): Params {
  const params: Params = {};
  if (f.query.trim()) params['q'] = f.query.trim();
  if (f.types.length) params['type'] = f.types.join(',');
  if (f.country) params['country'] = f.country;
  if (f.funding) params['funding'] = f.funding;
  if (f.workMode) params['mode'] = f.workMode;
  if (f.language) params['lang'] = f.language;
  if (f.closingWithinDays) params['closing'] = String(f.closingWithinDays);
  if (f.sort !== DEFAULT_OPPORTUNITY_FILTERS.sort) params['sort'] = f.sort;
  return params;
}

/** Number of active narrowing filters (search and sort excluded). */
export function activeFilterCount(f: OpportunityFilters): number {
  return (
    f.types.length +
    [f.country, f.funding, f.workMode, f.language].filter(Boolean).length +
    (f.closingWithinDays ? 1 : 0)
  );
}
