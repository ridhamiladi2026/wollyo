import { SAMPLE_OPPORTUNITIES } from '../data/sample-opportunities';
import { DEFAULT_OPPORTUNITY_FILTERS } from '../models/opportunity.model';
import { daysUntil, facetValues, filterOpportunities } from './opportunity-filters';

const today = new Date(2026, 9, 20); // 20 Oct 2026

describe('opportunity filters', () => {
  it('returns every open opportunity with default filters, soonest deadline first', () => {
    const result = filterOpportunities(SAMPLE_OPPORTUNITIES, DEFAULT_OPPORTUNITY_FILTERS, today);
    expect(result.length).toBe(SAMPLE_OPPORTUNITIES.length);
    expect(result[0].deadline).toBe('2026-11-08');
    expect(result.at(-1)?.deadline).toBeNull();
  });

  it('hides opportunities whose deadline has passed', () => {
    const later = new Date(2026, 10, 10); // 10 Nov 2026
    const result = filterOpportunities(SAMPLE_OPPORTUNITIES, DEFAULT_OPPORTUNITY_FILTERS, later);
    expect(result.some((o) => o.slug === 'atlas-product-design-internship')).toBe(false);
  });

  it('matches every search term across title, organisation and tags', () => {
    const result = filterOpportunities(
      SAMPLE_OPPORTUNITIES,
      { ...DEFAULT_OPPORTUNITY_FILTERS, query: 'remote angular' },
      today,
    );
    expect(result.map((o) => o.slug)).toEqual(['meridian-remote-junior-developer']);
  });

  it('combines type, funding and language filters', () => {
    const result = filterOpportunities(
      SAMPLE_OPPORTUNITIES,
      {
        ...DEFAULT_OPPORTUNITY_FILTERS,
        types: ['scholarship'],
        funding: 'fully_funded',
        language: 'German',
      },
      today,
    );
    expect(result.map((o) => o.slug)).toEqual(['northlight-global-masters-scholarship']);
  });

  it('limits to deadlines within the chosen window and excludes rolling deadlines', () => {
    const result = filterOpportunities(
      SAMPLE_OPPORTUNITIES,
      { ...DEFAULT_OPPORTUNITY_FILTERS, closingWithinDays: 30 },
      today,
    );
    expect(result.length).toBeGreaterThan(0);
    result.forEach((o) => expect(daysUntil(o.deadline, today)!).toBeLessThanOrEqual(30));
  });

  it('computes facet values', () => {
    const facets = facetValues(SAMPLE_OPPORTUNITIES);
    expect(facets.countries).toContain('Germany');
    expect(facets.languages).toContain('French');
    expect(facets.typeCounts.get('scholarship')).toBe(2);
  });
});
