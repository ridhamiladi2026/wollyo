import { AppEnvironment } from './environment.model';

// Local development configuration. For a local Supabase stack (`npx supabase start`)
// use http://127.0.0.1:54321 and the publishable/anon key printed by the CLI.
export const environment: AppEnvironment = {
  production: false,
  siteUrl: 'http://localhost:4200',
  supabase: {
    // Project "ixrrxdzwbyppvpvgrwop". Public anon key: safe in the browser (RLS protects data).
    url: 'https://ixrrxdzwbyppvpvgrwop.supabase.co',
    publishableKey:
      'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Iml4cnJ4ZHp3YnlwcHZwdmdyd29wIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTI0OTg1MDksImV4cCI6MjEwODA3NDUwOX0.LonbsLcFrFq1pl6oXsUXtQ09vPlY4LmtgTpi5bx5epM',
  },
  // Set to false after applying supabase/migrations and seed.sql to the project.
  useSampleData: true,
  assistant: {
    // Set to true after `npx supabase functions deploy chat` and setting ANTHROPIC_API_KEY.
    useClaude: false,
  },
  learning: {
    // Set to true after applying supabase/migrations/20261021090000_learning_platform.sql and
    // supabase/seed-exams.sql. Until then progress is kept on this device and exams can't pass.
    useSupabase: false,
    // Set to true after `npx supabase functions deploy grade-writing` (uses ANTHROPIC_API_KEY).
    aiWritingEvaluation: false,
  },
};
