import { DOCUMENT, inject, Injectable, signal } from '@angular/core';

export type Theme = 'light' | 'dark';

/** localStorage key, also read by the inline boot script in index.html (prevents a flash). */
export const THEME_STORAGE_KEY = 'wollyo.theme';

const THEME_COLORS: Record<Theme, string> = { light: '#f7f8fa', dark: '#05060a' };

/**
 * Light is the default theme; members can switch to dark and the choice is remembered on
 * this device. The active theme is the `data-theme` attribute on <html>.
 */
@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly document = inject(DOCUMENT);
  private readonly _theme = signal<Theme>(
    this.document.documentElement.dataset['theme'] === 'dark' ? 'dark' : 'light',
  );

  readonly theme = this._theme.asReadonly();

  toggle(): void {
    this.set(this._theme() === 'dark' ? 'light' : 'dark');
  }

  set(theme: Theme): void {
    this._theme.set(theme);
    const root = this.document.documentElement;
    if (theme === 'dark') root.dataset['theme'] = 'dark';
    else delete root.dataset['theme'];
    this.document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute('content', THEME_COLORS[theme]);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Storage unavailable (e.g. private mode): the theme still applies for this visit.
    }
  }
}
