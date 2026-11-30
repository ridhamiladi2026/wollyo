/**
 * Row shapes returned by Supabase (snake_case), mirroring supabase/migrations.
 * Replace with generated types (`npx supabase gen types typescript --local`) once the schema settles.
 */
import type {
  AppRole,
  ApplicationStatus,
  CandidateLevel,
  CefrLevel,
  FundingType,
  OpportunityType,
  WorkMode,
} from '../../shared/models';

export interface OpportunityRow {
  id: string;
  slug: string;
  title: string;
  organization: string;
  type: OpportunityType;
  country: string;
  city: string | null;
  work_mode: WorkMode;
  funding: FundingType;
  deadline: string | null;
  languages: string[];
  levels: CandidateLevel[];
  tags: string[];
  summary: string;
  description: string;
  benefits: string[];
  eligibility: string[];
  how_to_apply: string[];
  application_url: string | null;
  featured: boolean;
  published_at: string | null;
}

export interface ProfileRow {
  id: string;
  full_name: string | null;
  headline: string | null;
  country: string | null;
  bio: string | null;
  avatar_url: string | null;
  role: AppRole;
}

export interface ApplicationRow {
  id: string;
  opportunity_id: string;
  status: ApplicationStatus;
  notes: string | null;
  cv_path: string | null;
  submitted_at: string | null;
  updated_at: string;
}

export interface LanguageRow {
  code: string;
  name: string;
  native_name: string;
  pitch: string;
  levels_available: CefrLevel[];
}

export interface LanguageProgressRow {
  language_code: string;
  current_level: CefrLevel;
  xp: number;
  streak_days: number;
  lessons_completed: number;
  last_activity_at: string | null;
}
