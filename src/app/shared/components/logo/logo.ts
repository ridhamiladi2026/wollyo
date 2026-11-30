import { ChangeDetectionStrategy, Component, input } from '@angular/core';

let nextId = 0;

/**
 * The WOLLYO wordmark: outlined ring, hollow lettering and the squared "2" glyph.
 * Built in SVG (with masks for the double-line effect) so it stays sharp and works on any
 * background. The original artwork is kept in public/brand for reference.
 */
@Component({
  selector: 'app-logo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'inline-flex' },
  template: `
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 312 40"
      [attr.height]="height()"
      role="img"
      aria-label="WOLLYO"
      class="block w-auto text-white"
    >
      <defs>
        <mask [attr.id]="ringMask" maskUnits="userSpaceOnUse" x="0" y="0" width="40" height="40">
          <circle cx="20" cy="20" r="15.5" fill="none" stroke="#fff" stroke-width="6" />
          <circle cx="20" cy="20" r="15.5" fill="none" stroke="#000" stroke-width="3" />
        </mask>
        <mask [attr.id]="glyphMask" maskUnits="userSpaceOnUse" x="270" y="0" width="42" height="40">
          <path
            d="M273 6.5 H305 V20 H281 V33.5 H309"
            fill="none"
            stroke="#fff"
            stroke-width="6"
            stroke-linejoin="miter"
          />
          <path
            d="M274.5 6.5 H305 V20 H281 V33.5 H307.5"
            fill="none"
            stroke="#000"
            stroke-width="3"
            stroke-linejoin="miter"
          />
        </mask>
        <!-- Outline of the union of the letter shapes: a thick stroke minus the filled glyphs,
             so overlapping strokes inside letters (e.g. the W) never show. -->
        <mask [attr.id]="textMask" maskUnits="userSpaceOnUse" x="40" y="0" width="230" height="40">
          <text
            x="54"
            y="34.5"
            textLength="206"
            lengthAdjust="spacing"
            font-family="Sora, Inter, sans-serif"
            font-size="39"
            font-weight="500"
            fill="#fff"
            stroke="#fff"
            stroke-width="2.6"
            stroke-linejoin="round"
          >
            WOLLYO
          </text>
          <text
            x="54"
            y="34.5"
            textLength="206"
            lengthAdjust="spacing"
            font-family="Sora, Inter, sans-serif"
            font-size="39"
            font-weight="500"
            fill="#000"
          >
            WOLLYO
          </text>
        </mask>
      </defs>
      <rect
        x="0"
        y="0"
        width="40"
        height="40"
        fill="currentColor"
        [attr.mask]="'url(#' + ringMask + ')'"
      />
      <rect
        x="40"
        y="0"
        width="230"
        height="40"
        fill="currentColor"
        [attr.mask]="'url(#' + textMask + ')'"
      />
      <rect
        x="270"
        y="0"
        width="42"
        height="40"
        fill="currentColor"
        [attr.mask]="'url(#' + glyphMask + ')'"
      />
    </svg>
  `,
})
export class Logo {
  /** Rendered height in pixels; width scales automatically. */
  readonly height = input(26);

  // Unique ids so several logos on one page don't share masks.
  private readonly uid = nextId++;
  protected readonly ringMask = `wollyo-ring-${this.uid}`;
  protected readonly glyphMask = `wollyo-glyph-${this.uid}`;
  protected readonly textMask = `wollyo-text-${this.uid}`;
}
