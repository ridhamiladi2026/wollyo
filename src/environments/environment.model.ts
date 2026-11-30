export interface AppEnvironment {
  production: boolean;
  /** Public site URL, used for auth redirects. */
  siteUrl: string;
  supabase: {
    /** Project URL, e.g. https://xyzcompany.supabase.co */
    url: string;
    /**
     * Publishable (anon) key ONLY. It is safe in the browser because every table is
     * protected by Row Level Security. Never put the service-role key in frontend code.
     */
    publishableKey: string;
  };
  /**
   * When true, opportunity and language data come from the bundled, clearly labelled
   * sample data instead of Supabase. Automatically forced on when Supabase is not configured.
   */
  useSampleData: boolean;
  assistant: {
    /**
     * Use Claude through the `chat` Supabase Edge Function. Ignored (demo mode) when Supabase is
     * not configured. The Anthropic API key is a Supabase secret and never reaches the browser.
     */
    useClaude: boolean;
  };
  learning: {
    /**
     * Store learning progress and run level exams in Supabase (server-side scoring and level
     * unlocks). When false, progress is kept on the device and exams are practice only.
     */
    useSupabase: boolean;
    /** Offer AI-assisted writing evaluation through the `grade-writing` Edge Function. */
    aiWritingEvaluation: boolean;
  };
}
