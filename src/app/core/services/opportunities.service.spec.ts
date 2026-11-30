import { TestBed } from '@angular/core/testing';
import { SAMPLE_OPPORTUNITIES } from '../../shared/data/sample-opportunities';
import { OpportunitiesService } from './opportunities.service';

describe('OpportunitiesService (sample data mode)', () => {
  let service: OpportunitiesService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(OpportunitiesService);
  });

  it('uses sample data when Supabase is not configured', () => {
    expect(service.usingSampleData).toBe(true);
  });

  it('loads the catalogue and exposes featured items', async () => {
    expect(service.loading()).toBe(true);
    await service.load();
    expect(service.state()).toBe('loaded');
    expect(service.all().length).toBe(SAMPLE_OPPORTUNITIES.length);
    expect(service.featured().length).toBeGreaterThan(0);
    expect(service.featured().every((o) => o.featured)).toBe(true);
  });

  it('returns copies so callers cannot mutate the sample source', async () => {
    await service.load();
    service.all()[0].title = 'changed';
    expect(SAMPLE_OPPORTUNITIES[0].title).not.toBe('changed');
  });

  it('finds an opportunity by slug and returns null for unknown slugs', async () => {
    const found = await service.getBySlug('atlas-product-design-internship');
    expect(found?.organization).toContain('Atlas');
    expect(await service.getBySlug('does-not-exist')).toBeNull();
  });
});
