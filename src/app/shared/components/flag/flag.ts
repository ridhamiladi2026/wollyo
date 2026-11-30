import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

/**
 * Flag shown for each language. Arabic isn't tied to one country; it uses the flag of
 * Saudi Arabia, the usual convention in language pickers. Change it here if needed.
 * The SVGs come from the `flag-icons` package (MIT) and are served from /flags (see angular.json).
 */
export const LANGUAGE_FLAGS: Record<string, string> = {
  en: 'gb',
  fr: 'fr',
  de: 'de',
  es: 'es',
  it: 'it',
  ar: 'sa',
};

/** Language names (as used in opportunity data) → language codes. */
const NAME_TO_CODE: Record<string, string> = {
  english: 'en',
  french: 'fr',
  german: 'de',
  spanish: 'es',
  italian: 'it',
  arabic: 'ar',
};

/** Accurate national flag (4:3) next to a language. Decorative: the name is always shown too. */
@Component({
  selector: 'app-flag',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'inline-flex shrink-0' },
  template: `
    @if (flag(); as f) {
      <img
        [src]="'flags/' + f + '.svg'"
        alt=""
        aria-hidden="true"
        [width]="width()"
        [height]="height()"
        loading="lazy"
        decoding="async"
        class="block rounded-[3px] object-cover shadow-[0_0_0_1px_rgb(0_0_0/0.1)]"
      />
    }
  `,
})
export class Flag {
  /** Language code (en, fr…) or language name (English, French…). */
  readonly language = input.required<string>();
  /** Width in px; height keeps the 4:3 ratio. */
  readonly width = input(24);

  protected readonly height = computed(() => Math.round(this.width() * 0.75));
  protected readonly flag = computed<string | null>(() => {
    const value = this.language().trim().toLowerCase();
    const code = NAME_TO_CODE[value] ?? value;
    return Object.hasOwn(LANGUAGE_FLAGS, code) ? LANGUAGE_FLAGS[code] : null;
  });
}
