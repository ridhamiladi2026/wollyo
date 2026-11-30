import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormArray, FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatSnackBar } from '@angular/material/snack-bar';
import { debounceTime } from 'rxjs';
import { CvService, emptyCv } from '../../../../core/services/cv.service';
import { PlacementResultsService } from '../../../../core/services/placement-results.service';
import { Icon } from '../../../../shared/components/icon/icon';
import { SAMPLE_LANGUAGES } from '../../../../shared/data/sample-languages';
import {
  CEFR_LEVELS,
  CV_ACCENTS,
  CvDocument,
  CvLanguageLevel,
  CvTemplate,
} from '../../../../shared/models';
import { atsChecklist } from '../../../../shared/utils/career';
import { printSheet } from '../print';
import { CvPreview } from './cv-preview';

const text = (value = '') => new FormControl(value, { nonNullable: true });

function experienceGroup(e?: Partial<CvDocument['experience'][number]>) {
  return new FormGroup({
    role: text(e?.role),
    company: text(e?.company),
    location: text(e?.location),
    start: text(e?.start),
    end: text(e?.end),
    bullets: text(e?.bullets),
  });
}
function educationGroup(e?: Partial<CvDocument['education'][number]>) {
  return new FormGroup({
    degree: text(e?.degree),
    school: text(e?.school),
    location: text(e?.location),
    start: text(e?.start),
    end: text(e?.end),
    details: text(e?.details),
  });
}
function projectGroup(p?: Partial<CvDocument['projects'][number]>) {
  return new FormGroup({
    name: text(p?.name),
    link: text(p?.link),
    description: text(p?.description),
  });
}
function languageGroup(l?: Partial<CvDocument['languages'][number]>) {
  return new FormGroup({
    name: text(l?.name),
    level: new FormControl<CvLanguageLevel>(l?.level ?? 'B1', { nonNullable: true }),
  });
}
function certificationGroup(x?: Partial<CvDocument['certifications'][number]>) {
  return new FormGroup({ name: text(x?.name), issuer: text(x?.issuer), year: text(x?.year) });
}

type ListName = 'experience' | 'education' | 'projects' | 'languages' | 'certifications';
const FACTORIES = {
  experience: experienceGroup,
  education: educationGroup,
  projects: projectGroup,
  languages: languageGroup,
  certifications: certificationGroup,
} as const;

/** CV builder: reactive-form editor with a live A4 preview, autosave and PDF export. */
@Component({
  selector: 'app-cv-builder',
  imports: [ReactiveFormsModule, Icon, CvPreview],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './cv-builder.html',
})
export class CvBuilder {
  private readonly cvs = inject(CvService);
  private readonly placements = inject(PlacementResultsService);
  private readonly snackBar = inject(MatSnackBar);

  protected readonly accents = CV_ACCENTS;
  protected readonly levels: CvLanguageLevel[] = [...CEFR_LEVELS, 'Native'];
  protected readonly templates: { id: CvTemplate; label: string }[] = [
    { id: 'sidebar', label: 'Sidebar' },
    { id: 'classic', label: 'Classic' },
    { id: 'minimal', label: 'Minimal' },
  ];

  protected readonly form = this.buildForm(this.cvs.cv());
  /** What the preview shows (updates instantly; saving is debounced). */
  protected readonly draft = signal<CvDocument>(this.cvs.cv());
  protected readonly ats = computed(() => atsChecklist(this.draft()));
  protected readonly saved = signal(true);

  /** Level-test results that can be added to the CV's languages. */
  protected readonly testedLanguages = computed(() =>
    Object.entries(this.placements.results())
      .filter(([, r]) => r.level)
      .map(([code, r]) => ({
        name: SAMPLE_LANGUAGES.find((l) => l.code === code)?.name ?? code,
        level: r.level!,
      })),
  );

  private readonly previewBox = viewChild<ElementRef<HTMLElement>>('previewBox');
  protected readonly scale = signal(0.6);

  constructor() {
    this.form.valueChanges.pipe(takeUntilDestroyed()).subscribe(() => {
      this.draft.set(this.toDocument());
      this.saved.set(false);
    });
    this.form.valueChanges.pipe(debounceTime(600), takeUntilDestroyed()).subscribe(() => {
      this.cvs.save(this.toDocument());
      this.saved.set(true);
    });

    // Fit the 794px sheet into the preview column.
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const box = this.previewBox()?.nativeElement;
      if (!box) return;
      const observer = new ResizeObserver(([entry]) =>
        this.scale.set(Math.min(1, entry.contentRect.width / 794)),
      );
      observer.observe(box);
      destroyRef.onDestroy(() => observer.disconnect());
    });
  }

  protected list(name: ListName): FormArray<FormGroup> {
    return this.form.controls[name] as unknown as FormArray<FormGroup>;
  }

  protected add(name: ListName) {
    this.list(name).push(FACTORIES[name]() as FormGroup);
  }

  protected remove(name: ListName, index: number) {
    this.list(name).removeAt(index);
  }

  protected move(name: ListName, index: number, delta: -1 | 1) {
    const arr = this.list(name);
    const target = index + delta;
    if (target < 0 || target >= arr.length) return;
    const control = arr.at(index);
    arr.removeAt(index, { emitEvent: false });
    arr.insert(target, control);
  }

  protected setTemplate(id: CvTemplate) {
    this.form.controls.template.setValue(id);
  }

  protected setAccent(color: string) {
    this.form.controls.accent.setValue(color);
  }

  protected importTestedLanguages() {
    const arr = this.list('languages');
    let added = 0;
    for (const t of this.testedLanguages()) {
      const existing = arr.controls.find(
        (g) => (g.value['name'] as string)?.trim().toLowerCase() === t.name.toLowerCase(),
      );
      if (existing) existing.patchValue({ level: t.level });
      else {
        arr.push(languageGroup({ name: t.name, level: t.level }) as FormGroup);
        added++;
      }
    }
    this.snackBar.open(
      added
        ? `Added ${added} language${added > 1 ? 's' : ''} from your level tests`
        : 'Levels updated from your level tests',
      undefined,
      { duration: 2500 },
    );
  }

  protected async onPhoto(event: Event) {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    input.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      this.snackBar.open('Please choose an image file.', 'Dismiss', { duration: 4000 });
      return;
    }
    this.form.controls.photo.setValue(await resizeImage(file, 320));
  }

  protected removePhoto() {
    this.form.controls.photo.setValue('');
  }

  /** Prints only the CV sheet; choose “Save as PDF” in the print dialog. */
  protected downloadPdf() {
    this.cvs.save(this.toDocument());
    printSheet();
  }

  protected resetCv() {
    if (!window.confirm('Clear your CV? This cannot be undone.')) return;
    const empty = emptyCv();
    for (const name of Object.keys(FACTORIES) as ListName[])
      this.list(name).clear({ emitEvent: false });
    this.form.reset({
      template: empty.template,
      accent: empty.accent,
      photo: '',
      basics: empty.basics,
      summary: '',
      skills: '',
    });
  }

  private buildForm(cv: CvDocument) {
    return new FormGroup({
      template: new FormControl<CvTemplate>(cv.template, { nonNullable: true }),
      accent: text(cv.accent),
      photo: text(cv.photo),
      basics: new FormGroup({
        fullName: new FormControl(cv.basics.fullName, {
          nonNullable: true,
          validators: Validators.maxLength(80),
        }),
        title: text(cv.basics.title),
        email: new FormControl(cv.basics.email, {
          nonNullable: true,
          validators: Validators.email,
        }),
        phone: text(cv.basics.phone),
        location: text(cv.basics.location),
        website: text(cv.basics.website),
      }),
      summary: new FormControl(cv.summary, {
        nonNullable: true,
        validators: Validators.maxLength(900),
      }),
      skills: text(cv.skills.join(', ')),
      experience: new FormArray(cv.experience.map(experienceGroup)),
      education: new FormArray(cv.education.map(educationGroup)),
      projects: new FormArray(cv.projects.map(projectGroup)),
      languages: new FormArray(cv.languages.map(languageGroup)),
      certifications: new FormArray(cv.certifications.map(certificationGroup)),
    });
  }

  private toDocument(): CvDocument {
    const v = this.form.getRawValue();
    return {
      ...v,
      skills: v.skills
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      updatedAt: this.cvs.cv().updatedAt,
    };
  }
}

/** Downscales a photo to keep the saved CV small. */
function resizeImage(file: File, max: number): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const ratio = Math.min(1, max / Math.max(img.width, img.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(img.width * ratio);
      canvas.height = Math.round(img.height * ratio);
      canvas.getContext('2d')!.drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(img.src);
      resolve(canvas.toDataURL('image/jpeg', 0.85));
    };
    img.onerror = reject;
    img.src = URL.createObjectURL(file);
  });
}
