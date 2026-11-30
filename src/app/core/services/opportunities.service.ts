import { computed, inject, Injectable, signal } from '@angular/core';
import { Opportunity } from '../../shared/models';
import { SAMPLE_OPPORTUNITIES } from '../../shared/data/sample-opportunities';
import { OpportunityRow } from '../supabase/db-rows';
import { SupabaseService, USE_SAMPLE_DATA } from '../supabase/supabase.client';

type LoadState = 'idle' | 'loading' | 'loaded' | 'error';

const COLUMNS =
  'id, slug, title, organization, type, country, city, work_mode, funding, deadline, languages, levels, tags, summary, description, benefits, eligibility, how_to_apply, application_url, featured, published_at';

export function mapOpportunityRow(row: OpportunityRow): Opportunity {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    organization: row.organization,
    type: row.type,
    country: row.country,
    city: row.city,
    workMode: row.work_mode,
    funding: row.funding,
    deadline: row.deadline,
    languages: row.languages ?? [],
    levels: row.levels ?? [],
    tags: row.tags ?? [],
    summary: row.summary,
    description: row.description.split(/\n{2,}/).filter(Boolean),
    benefits: row.benefits ?? [],
    eligibility: row.eligibility ?? [],
    howToApply: row.how_to_apply ?? [],
    applicationUrl: row.application_url,
    featured: row.featured,
    publishedAt: (row.published_at ?? '').slice(0, 10),
  };
}

/**
 * Catalogue of published opportunities. Reads from Supabase (RLS only exposes published rows)
 * or from the bundled sample data. The catalogue is cached in a signal and filtered
 * client-side; move filtering into the query once the catalogue grows.
 */
@Injectable({ providedIn: 'root' })
export class OpportunitiesService {
  private readonly supabase = inject(SupabaseService);
  readonly usingSampleData = inject(USE_SAMPLE_DATA);

  private readonly _all = signal<Opportunity[]>([]);
  private readonly _state = signal<LoadState>('idle');
  private readonly _error = signal<string | null>(null);
  private inflight: Promise<void> | null = null;
  /** De-duplicates detail lookups (e.g. the page resolver and title resolver). */
  private readonly bySlug = new Map<string, Promise<Opportunity | null>>();

  readonly all = this._all.asReadonly();
  readonly state = this._state.asReadonly();
  readonly error = this._error.asReadonly();
  readonly loading = computed(() => this._state() === 'loading' || this._state() === 'idle');
  readonly featured = computed(() => this._all().filter((o) => o.featured));

  /** Loads the catalogue once; pass `force` to refetch (e.g. from a retry button). */
  load(force = false): Promise<void> {
    if (this.inflight && !force) return this.inflight;
    this._state.set('loading');
    this._error.set(null);
    this.inflight = this.fetchAll()
      .then((items) => {
        this._all.set(items);
        this._state.set('loaded');
      })
      .catch((err: unknown) => {
        console.error('[OpportunitiesService] load failed', err);
        this._error.set('We couldn’t load opportunities. Check your connection and try again.');
        this._state.set('error');
        this.inflight = null;
      });
    return this.inflight;
  }

  getBySlug(slug: string): Promise<Opportunity | null> {
    const cached = this._all().find((o) => o.slug === slug);
    if (cached) return Promise.resolve(cached);
    let request = this.bySlug.get(slug);
    if (!request) {
      request = this.fetchBySlug(slug);
      this.bySlug.set(slug, request);
      // Don't cache failures, so a retry hits the network again.
      request.catch(() => this.bySlug.delete(slug));
    }
    return request;
  }

  /** The Supabase client, or null when catalogue data should come from the sample files. */
  private async catalogueClient() {
    return this.usingSampleData ? null : this.supabase.client();
  }

  private async fetchBySlug(slug: string): Promise<Opportunity | null> {
    const client = await this.catalogueClient();
    if (!client) {
      return structuredClone(SAMPLE_OPPORTUNITIES.find((o) => o.slug === slug) ?? null);
    }
    const { data, error } = await client
      .from('opportunities')
      .select(COLUMNS)
      .eq('slug', slug)
      .maybeSingle<OpportunityRow>();
    if (error) throw error;
    return data ? mapOpportunityRow(data) : null;
  }

  private async fetchAll(): Promise<Opportunity[]> {
    const client = await this.catalogueClient();
    if (!client) return structuredClone(SAMPLE_OPPORTUNITIES);
    const { data, error } = await client
      .from('opportunities')
      .select(COLUMNS)
      .order('deadline', { ascending: true, nullsFirst: false })
      .returns<OpportunityRow[]>();
    if (error) throw error;
    return (data ?? []).map(mapOpportunityRow);
  }
}
