import { DEFAULT_OPPORTUNITY_FILTERS, OpportunityFilters } from '../../../shared/models';
import { activeFilterCount, filtersFromParams, filtersToParams } from './filter-query-params';

describe('filter query params', () => {
  it('round-trips filters through the URL', () => {
    const filters: OpportunityFilters = {
      query: 'design',
      types: ['internship', 'job'],
      country: 'France',
      funding: 'paid',
      workMode: 'hybrid',
      language: 'French',
      closingWithinDays: 30,
      sort: 'newest',
    };
    expect(filtersFromParams(filtersToParams(filters))).toEqual(filters);
  });

  it('omits defaults so URLs stay short', () => {
    expect(filtersToParams(DEFAULT_OPPORTUNITY_FILTERS)).toEqual({});
  });

  it('ignores unknown or malicious values', () => {
    const f = filtersFromParams({
      type: 'scholarship,hacker,constructor',
      funding: 'toString',
      mode: '__proto__',
      closing: '12345',
      sort: 'drop table',
    });
    expect(f.types).toEqual(['scholarship']);
    expect(f.funding).toBe('');
    expect(f.workMode).toBe('');
    expect(f.closingWithinDays).toBe(0);
    expect(f.sort).toBe('deadline');
  });

  it('counts active narrowing filters (search excluded)', () => {
    expect(
      activeFilterCount({
        ...DEFAULT_OPPORTUNITY_FILTERS,
        types: ['job'],
        country: 'Spain',
        query: 'x',
      }),
    ).toBe(2);
  });
});
