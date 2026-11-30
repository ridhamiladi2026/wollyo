import { computed, Injectable, signal } from '@angular/core';
import { CV_ACCENTS, CvDocument } from '../../shared/models';

const STORAGE_KEY = 'wollyo.cv.v1';

export function emptyCv(): CvDocument {
  return {
    template: 'sidebar',
    accent: CV_ACCENTS[0],
    photo: '',
    basics: { fullName: '', title: '', email: '', phone: '', location: '', website: '' },
    summary: '',
    experience: [],
    education: [],
    projects: [],
    skills: [],
    languages: [],
    certifications: [],
    updatedAt: '',
  };
}

/**
 * The member's CV. Saved on this device and shared by the CV builder, job match, interview prep
 * and motivation letter tools. (A `resumes` table can sync it to the account later.)
 */
@Injectable({ providedIn: 'root' })
export class CvService {
  private readonly _cv = signal<CvDocument>(read());
  readonly cv = this._cv.asReadonly();

  /** True once the member has entered something meaningful. */
  readonly hasContent = computed(() => {
    const c = this._cv();
    return !!(c.basics.fullName || c.summary || c.experience.length || c.skills.length);
  });

  /** All CV text in one string, for keyword matching. */
  readonly plainText = computed(() => cvToText(this._cv()));

  save(cv: CvDocument): void {
    const next = { ...cv, updatedAt: new Date().toISOString() };
    this._cv.set(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Storage full or unavailable (e.g. a very large photo): the CV still works for this visit.
    }
  }

  reset(): void {
    this.save(emptyCv());
  }
}

export function cvToText(c: CvDocument): string {
  return [
    c.basics.title,
    c.summary,
    ...c.experience.flatMap((e) => [e.role, e.company, e.bullets]),
    ...c.education.flatMap((e) => [e.degree, e.school, e.details]),
    ...c.projects.flatMap((p) => [p.name, p.description]),
    ...c.skills,
    ...c.languages.map((l) => l.name),
    ...c.certifications.map((x) => x.name),
  ]
    .filter(Boolean)
    .join('\n');
}

function read(): CvDocument {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? { ...emptyCv(), ...(JSON.parse(raw) as Partial<CvDocument>) } : emptyCv();
  } catch {
    return emptyCv();
  }
}
