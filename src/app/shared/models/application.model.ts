export type ApplicationStatus =
  'saved' | 'in_progress' | 'submitted' | 'interview' | 'accepted' | 'rejected' | 'withdrawn';

export interface Application {
  id: string;
  opportunityId: string;
  status: ApplicationStatus;
  notes: string | null;
  cvPath: string | null;
  submittedAt: string | null;
  updatedAt: string;
}
