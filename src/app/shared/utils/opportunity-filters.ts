import {
  Opportunity,
  OpportunityFilters,
  OpportunitySort,
  OpportunityType,
} from '../models/opportunity.model';

const DAY_MS = 24 * 60 * 60 * 1000;

/** Whole days from `today` until `deadline` (negative when closed). `null` for rolling deadlines. */
export function daysUntil(deadline: string | null, today: Date = new Date()): number | null {
  if (!deadline) return null;
  const end = Date.parse(`${deadline}T23:59:59`);
  const start = new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime();
  return Math.floor((end - start) / DAY_MS);
}

export function isClosed(opportunity: Opportunity, today: Date = new Date()): boolean {
  const days = daysUntil(opportunity.deadline, today);
  return days !== null && days < 0;
}

function matchesQuery(o: Opportunity, query: string): boolean {
  const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (!terms.length) return true;
  const haystack = [o.title, o.organization, o.country, o.city ?? '', o.summary, ...o.tags]
    .join(' ')
    .toLowerCase();
  return terms.every((term) => haystack.includes(term));
}

function compare(sort: OpportunitySort): (a: Opportunity, b: Opportunity) => number {
  switch (sort) {
    case 'newest':
      return (a, b) => b.publishedAt.localeCompare(a.publishedAt);
    case 'title':
      return (a, b) => a.title.localeCompare(b.title);
    case 'deadline':
    default:
      // Soonest deadline first; rolling deadlines go last.
      return (a, b) => (a.deadline ?? '9999').localeCompare(b.deadline ?? '9999');
  }
}

/**
 * Applies the discovery filters. Pure and synchronous so it can run on sample data today and
 * be mirrored by a Supabase query later.
 */
export function filterOpportunities(
  opportunities: readonly Opportunity[],
  filters: OpportunityFilters,
  today: Date = new Date(),
): Opportunity[] {
  return opportunities
    .filter((o) => !isClosed(o, today))
    .filter((o) => matchesQuery(o, filters.query))
    .filter((o) => !filters.types.length || filters.types.includes(o.type))
    .filter((o) => !filters.country || o.country === filters.country)
    .filter((o) => !filters.funding || o.funding === filters.funding)
    .filter((o) => !filters.workMode || o.workMode === filters.workMode)
    .filter((o) => !filters.language || o.languages.includes(filters.language))
    .filter((o) => {
      if (!filters.closingWithinDays) return true;
      const days = daysUntil(o.deadline, today);
      return days !== null && days <= filters.closingWithinDays;
    })
    .sort(compare(filters.sort));
}

/** Distinct, sorted values for building filter dropdowns. */
export function facetValues(opportunities: readonly Opportunity[]) {
  const countries = new Set<string>();
  const languages = new Set<string>();
  const typeCounts = new Map<OpportunityType, number>();
  for (const o of opportunities) {
    countries.add(o.country);
    o.languages.forEach((l) => languages.add(l));
    typeCounts.set(o.type, (typeCounts.get(o.type) ?? 0) + 1);
  }
  return {
    countries: [...countries].sort(),
    languages: [...languages].sort(),
    typeCounts,
  };
}
