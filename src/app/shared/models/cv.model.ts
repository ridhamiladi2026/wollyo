import type { CefrLevel } from './language.model';

export type CvTemplate = 'sidebar' | 'classic' | 'minimal';
export type CvLanguageLevel = CefrLevel | 'Native';

export interface CvExperience {
  role: string;
  company: string;
  location: string;
  start: string;
  end: string;
  /** One achievement per line. */
  bullets: string;
}

export interface CvEducation {
  degree: string;
  school: string;
  location: string;
  start: string;
  end: string;
  details: string;
}

export interface CvProject {
  name: string;
  link: string;
  description: string;
}

export interface CvLanguage {
  name: string;
  level: CvLanguageLevel;
}

export interface CvCertification {
  name: string;
  issuer: string;
  year: string;
}

/** A member's CV, edited in the CV builder and reused by the other career tools. */
export interface CvDocument {
  template: CvTemplate;
  accent: string;
  /** Small data-URL photo (optional; many international employers prefer none). */
  photo: string;
  basics: {
    fullName: string;
    title: string;
    email: string;
    phone: string;
    location: string;
    website: string;
  };
  summary: string;
  experience: CvExperience[];
  education: CvEducation[];
  projects: CvProject[];
  /** Comma-separated in the editor, stored as a list. */
  skills: string[];
  languages: CvLanguage[];
  certifications: CvCertification[];
  updatedAt: string;
}

export const CV_ACCENTS = ['#0f766e', '#1d4ed8', '#7c3aed', '#be123c', '#c2410c', '#111827'];
