import { Provider } from '@angular/core';
import { SupabaseService } from '../core/supabase/supabase.client';

/** Offline stand-in for SupabaseService so unit tests never reach a real project. */
export function provideSupabaseStub(configured = false): Provider {
  return {
    provide: SupabaseService,
    useValue: { isConfigured: configured, client: () => Promise.resolve(null) },
  };
}
