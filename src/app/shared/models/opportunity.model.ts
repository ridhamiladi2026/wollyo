export type OpportunityType =
  'scholarship' | 'internship' | 'job' | 'fellowship' | 'exchange' | 'volunteering' | 'training';

export type WorkMode = 'onsite' | 'remote' | 'hybrid';

export type FundingType = 'fully_funded' | 'partially_funded' | 'paid' | 'unpaid';

export type CandidateLevel = 'high_school' | 'undergraduate' | 'graduate' | 'professional';

export interface Opportunity {
  id: string;
  slug: string;
  title: string;
  organization: string;
  type: OpportunityType;
  country: string;
  city: string | null;
  workMode: WorkMode;
  funding: FundingType;
  /** ISO date (YYYY-MM-DD). `null` means rolling admissions. */
  deadline: string | null;
  /** Languages required to apply, e.g. ['English', 'German']. */
  languages: string[];
  levels: CandidateLevel[];
  tags: string[];
  summary: string;
  /** Long description, one entry per paragraph. */
  description: string[];
  benefits: string[];
  eligibility: string[];
  howToApply: string[];
  applicationUrl: string | null;
  featured: boolean;
  publishedAt: string;
}

export interface OpportunityFilters {
  query: string;
  types: OpportunityType[];
  country: string;
  funding: FundingType | '';
  workMode: WorkMode | '';
  language: string;
  /** Only show opportunities closing within N days (0 = any). */
  closingWithinDays: number;
  sort: OpportunitySort;
}

export type OpportunitySort = 'deadline' | 'newest' | 'title';

export const DEFAULT_OPPORTUNITY_FILTERS: OpportunityFilters = {
  query: '',
  types: [],
  country: '',
  funding: '',
  workMode: '',
  language: '',
  closingWithinDays: 0,
  sort: 'deadline',
};

export const OPPORTUNITY_TYPE_LABELS: Record<OpportunityType, string> = {
  scholarship: 'Scholarship',
  internship: 'Internship',
  job: 'Job',
  fellowship: 'Fellowship',
  exchange: 'Exchange',
  volunteering: 'Volunteering',
  training: 'Training',
};

export const FUNDING_LABELS: Record<FundingType, string> = {
  fully_funded: 'Fully funded',
  partially_funded: 'Partially funded',
  paid: 'Paid',
  unpaid: 'Unpaid',
};

export const WORK_MODE_LABELS: Record<WorkMode, string> = {
  onsite: 'On-site',
  remote: 'Remote',
  hybrid: 'Hybrid',
};

export const LEVEL_LABELS: Record<CandidateLevel, string> = {
  high_school: 'High school',
  undergraduate: 'Undergraduate',
  graduate: 'Graduate',
  professional: 'Professional',
};
