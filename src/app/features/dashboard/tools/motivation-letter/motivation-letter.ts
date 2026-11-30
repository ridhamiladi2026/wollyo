import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  input,
  linkedSignal,
  untracked,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatSnackBar } from '@angular/material/snack-bar';
import { CvService } from '../../../../core/services/cv.service';
import { OpportunitiesService } from '../../../../core/services/opportunities.service';
import { Icon } from '../../../../shared/components/icon/icon';
import { draftLetter, LetterLanguage, LetterTone } from '../../../../shared/utils/career';
import { CvNudge } from '../cv-nudge';
import { OpportunityPicker } from '../opportunity-picker';
import { printSheet } from '../print';

/** Drafts a motivation letter from the CV and an opportunity; the member edits the result. */
@Component({
  selector: 'app-motivation-letter',
  imports: [ReactiveFormsModule, Icon, OpportunityPicker, CvNudge],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <header>
      <h1 class="text-2xl font-semibold tracking-tight sm:text-3xl">Motivation letter</h1>
      <p class="mt-1 text-mist-400">
        Start from a strong draft built from your CV and the opportunity, then make it yours.
      </p>
    </header>

    <div class="mt-6 space-y-4">
      <app-cv-nudge />
      <div class="surface p-5"><app-opportunity-picker [(slug)]="slug" id="letter-picker" /></div>
    </div>

    @if (opportunity(); as o) {
      <div class="mt-6 grid gap-6 lg:grid-cols-[320px_1fr]" [formGroup]="form">
        <aside class="surface space-y-5 p-5" aria-label="Letter options">
          <fieldset>
            <legend class="field-label">Language</legend>
            <div class="grid grid-cols-2 gap-2">
              @for (l of languages; track l.id) {
                <label
                  class="cursor-pointer rounded-xl border border-white/10 px-3 py-2 text-center text-sm text-mist-300 has-checked:border-aurora-400/70 has-checked:bg-aurora-400/10 has-checked:text-white has-focus-visible:outline-2 has-focus-visible:outline-aurora-400"
                >
                  <input type="radio" class="sr-only" formControlName="language" [value]="l.id" />
                  {{ l.label }}
                </label>
              }
            </div>
          </fieldset>
          <fieldset>
            <legend class="field-label">Tone</legend>
            <div class="grid grid-cols-2 gap-2">
              @for (t of tones; track t.id) {
                <label
                  class="cursor-pointer rounded-xl border border-white/10 px-3 py-2 text-center text-sm text-mist-300 has-checked:border-aurora-400/70 has-checked:bg-aurora-400/10 has-checked:text-white has-focus-visible:outline-2 has-focus-visible:outline-aurora-400"
                >
                  <input type="radio" class="sr-only" formControlName="tone" [value]="t.id" />
                  {{ t.label }}
                </label>
              }
            </div>
          </fieldset>
          <div>
            <label class="field-label" for="why"
              >Why this opportunity? <span class="text-mist-500">(optional)</span></label
            >
            <textarea
              id="why"
              class="field-input"
              rows="4"
              formControlName="motivation"
              placeholder="In your own words: what attracts you and what you will bring."
            ></textarea>
            <p class="field-hint">
              Your words replace the generic paragraph. This is what makes a letter stand out.
            </p>
          </div>
          <button type="button" class="btn-primary w-full" (click)="generate()">
            <app-icon name="sparkles" [size]="16" />
            {{ form.controls.letter.value ? 'Regenerate draft' : 'Generate draft' }}
          </button>
        </aside>

        <section class="min-w-0" aria-labelledby="letter-h">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <h2 id="letter-h" class="font-sans text-base font-semibold">Your letter</h2>
            <p class="text-xs text-mist-500">{{ words() }} words · aim for 250–400</p>
          </div>
          <textarea
            class="field-input mt-3 min-h-[28rem] font-[Georgia,serif] text-[15px] leading-relaxed"
            formControlName="letter"
            aria-labelledby="letter-h"
            placeholder="Choose your options and generate a draft, or start writing here."
          ></textarea>
          <div class="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              class="btn-secondary btn-sm"
              [disabled]="!form.controls.letter.value"
              (click)="copy()"
            >
              Copy
            </button>
            <button
              type="button"
              class="btn-secondary btn-sm"
              [disabled]="!form.controls.letter.value"
              (click)="print()"
            >
              Print / save as PDF
            </button>
          </div>
          <p class="mt-3 text-xs text-mist-500">
            Review every sentence: keep only what is true, and replace the parts in [brackets] with
            your own details.
          </p>

          <!-- Printable version -->
          <div class="print-root hidden print:block">
            <div
              class="mx-auto max-w-[170mm] px-[20mm] py-[22mm] font-[Georgia,serif] text-[12pt] leading-relaxed whitespace-pre-line text-black"
            >
              {{ form.controls.letter.value }}
            </div>
          </div>
        </section>
      </div>
    }
  `,
})
export class MotivationLetter {
  private readonly cvs = inject(CvService);
  private readonly opportunities = inject(OpportunitiesService);
  private readonly snackBar = inject(MatSnackBar);

  readonly o = input<string | undefined>(undefined);
  protected readonly slug = linkedSignal<string | null>(() => this.o() ?? null);

  protected readonly languages: { id: LetterLanguage; label: string }[] = [
    { id: 'en', label: 'English' },
    { id: 'fr', label: 'Français' },
  ];
  protected readonly tones: { id: LetterTone; label: string }[] = [
    { id: 'formal', label: 'Formal' },
    { id: 'warm', label: 'Warm' },
  ];

  protected readonly form = new FormGroup({
    language: new FormControl<LetterLanguage>('en', { nonNullable: true }),
    tone: new FormControl<LetterTone>('formal', { nonNullable: true }),
    motivation: new FormControl('', { nonNullable: true, validators: Validators.maxLength(1200) }),
    letter: new FormControl('', { nonNullable: true }),
  });

  protected readonly opportunity = computed(
    () => this.opportunities.all().find((x) => x.slug === this.slug()) ?? null,
  );
  private readonly letterText = toSignal(this.form.controls.letter.valueChanges, {
    initialValue: '',
  });
  protected readonly words = computed(() => this.letterText().split(/\s+/).filter(Boolean).length);

  constructor() {
    // Restore the saved draft for the chosen opportunity.
    effect(() => {
      const o = this.opportunity();
      untracked(() => {
        const saved = o ? readDraft(o.slug) : null;
        this.form.patchValue(saved ?? { letter: '', motivation: '' });
      });
    });
    this.form.valueChanges.subscribe(() => {
      const o = this.opportunity();
      if (o) writeDraft(o.slug, this.form.getRawValue());
    });
  }

  protected generate() {
    const o = this.opportunity();
    if (!o) return;
    const { language, tone, motivation } = this.form.getRawValue();
    this.form.controls.letter.setValue(
      draftLetter(this.cvs.cv(), o, { language, tone, motivation }),
    );
  }

  protected async copy() {
    try {
      await navigator.clipboard.writeText(this.form.controls.letter.value);
      this.snackBar.open('Letter copied', undefined, { duration: 2000 });
    } catch {
      this.snackBar.open('Couldn’t copy: select the text and copy it manually.', 'Dismiss', {
        duration: 4000,
      });
    }
  }

  protected print() {
    printSheet();
  }
}

type Draft = { language: LetterLanguage; tone: LetterTone; motivation: string; letter: string };

function readDraft(slug: string): Draft | null {
  try {
    return JSON.parse(localStorage.getItem(`wollyo.letter.${slug}`) ?? 'null') as Draft | null;
  } catch {
    return null;
  }
}

function writeDraft(slug: string, draft: Draft) {
  try {
    localStorage.setItem(`wollyo.letter.${slug}`, JSON.stringify(draft));
  } catch {
    // Not persisted.
  }
}
