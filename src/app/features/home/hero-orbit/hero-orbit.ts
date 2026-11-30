import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { Icon } from '../../../shared/components/icon/icon';

/** Design frame of the reference artwork. Everything below is laid out in these units. */
const W = 1024;
const H = 875;
const CX = 495;
const CY = 440;
const R_INNER = 182;
const R_MID = 290;
const R_OUTER = 380;

type Tone = 'cyan' | 'magenta';

interface Point {
  x: number;
  y: number;
}

const point = (r: number, deg: number): Point => {
  const rad = (deg * Math.PI) / 180;
  return { x: +(CX + r * Math.cos(rad)).toFixed(1), y: +(CY + r * Math.sin(rad)).toFixed(1) };
};

/** One glowing arc. `fade` is the stop opacity at the end of the arc. */
interface Arc {
  id: string;
  tone: Tone;
  d: string;
  from: Point;
  to: Point;
  fade: number;
}

const arc = (id: string, tone: Tone, r: number, fromDeg: number, toDeg: number, fade = 0): Arc => {
  const from = point(r, fromDeg);
  const to = point(r, toDeg);
  const sweep = toDeg > fromDeg ? 1 : 0;
  const large = Math.abs(toDeg - fromDeg) > 180 ? 1 : 0;
  return {
    id,
    tone,
    from,
    to,
    fade,
    d: `M${from.x} ${from.y} A${r} ${r} 0 ${large} ${sweep} ${to.x} ${to.y}`,
  };
};

/** px in the design frame → container-query width units. */
const cq = (px: number) => `${((px / W) * 100).toFixed(3)}cqw`;

/**
 * Hero illustration: concentric orbits with glowing arcs, greetings in six languages and two
 * glass cards. Purely decorative (aria-hidden); the live number comes from the catalogue.
 */
@Component({
  selector: 'app-hero-orbit',
  imports: [Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { 'aria-hidden': 'true', class: 'block' },
  styleUrl: './hero-orbit.css',
  template: `
    <div class="orbit" [style.aspect-ratio]="W + ' / ' + H">
      <!-- Everything on the orbits turns slowly around the centre -->
      <div class="spin">
        <!-- Rings and arcs -->
        <svg class="layer" [attr.viewBox]="'0 0 ' + W + ' ' + H" fill="none">
          <defs>
            <filter id="orbit-glow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="7" />
            </filter>
            @for (a of arcs; track a.id) {
              <linearGradient
                [attr.id]="a.id"
                gradientUnits="userSpaceOnUse"
                [attr.x1]="a.from.x"
                [attr.y1]="a.from.y"
                [attr.x2]="a.to.x"
                [attr.y2]="a.to.y"
              >
                <stop offset="0" [attr.stop-color]="color[a.tone]" />
                <stop offset="0.55" [attr.stop-color]="color[a.tone]" />
                <stop offset="1" [attr.stop-color]="color[a.tone]" [attr.stop-opacity]="a.fade" />
              </linearGradient>
            }
          </defs>

          <circle [attr.cx]="CX" [attr.cy]="CY" [attr.r]="R_OUTER" class="ring" />
          <circle [attr.cx]="CX" [attr.cy]="CY" [attr.r]="R_MID" class="ring" />
          <circle [attr.cx]="CX" [attr.cy]="CY" [attr.r]="R_INNER" class="ring ring-inner" />

          @for (a of arcs; track a.id) {
            <g class="arc">
              <path
                [attr.d]="a.d"
                [attr.stroke]="'url(#' + a.id + ')'"
                stroke-width="9"
                stroke-linecap="round"
                filter="url(#orbit-glow)"
                opacity="0.75"
              />
              <path
                [attr.d]="a.d"
                [attr.stroke]="'url(#' + a.id + ')'"
                stroke-width="3"
                stroke-linecap="round"
              />
            </g>
          }
        </svg>

        <!-- Greetings -->
        @for (p of pills; track p.text) {
          <span class="pill-anchor" [style.left]="cq(p.x)" [style.top]="cq(p.y)">
            <span class="pill" [attr.lang]="p.lang" [attr.dir]="p.lang === 'ar' ? 'rtl' : null">{{
              p.text
            }}</span>
          </span>
        }

        <!-- Glowing nodes sit above the pills -->
        <svg class="layer nodes" [attr.viewBox]="'0 0 ' + W + ' ' + H" fill="none">
          @for (n of nodes; track $index) {
            <g class="node" [style.animation-delay]="$index * -0.7 + 's'">
              <circle
                [attr.cx]="n.p.x"
                [attr.cy]="n.p.y"
                r="11"
                [attr.fill]="color[n.tone]"
                filter="url(#orbit-glow)"
                opacity="0.9"
              />
              <circle [attr.cx]="n.p.x" [attr.cy]="n.p.y" r="5.5" [attr.fill]="color[n.tone]" />
              <circle [attr.cx]="n.p.x" [attr.cy]="n.p.y" r="2.2" fill="#fff" opacity="0.85" />
            </g>
          }
        </svg>
      </div>

      <!-- Center count -->
      <div class="center" [style.left]="cq(CX)" [style.top]="cq(CY + 12)">
        <p class="count">{{ count() || '—' }}</p>
        <p class="caption">Open now</p>
      </div>

      <!-- Scholarship card -->
      <div
        class="glass card-scholarship"
        [style.left]="cq(68)"
        [style.top]="cq(125)"
        [style.width]="cq(352)"
      >
        <div class="row">
          <p class="eyebrow-text">{{ cardEyebrow() }}</p>
          <app-icon name="x" class="close" [strokeWidth]="2" />
        </div>
        <p class="card-title">{{ cardTitle() }}</p>
        <div class="bar"><span [style.width.%]="match()"></span></div>
        <p class="muted">Profile match {{ match() }}%</p>
      </div>

      <!-- Language streak card -->
      <div
        class="glass card-streak"
        [style.left]="cq(580)"
        [style.top]="cq(625)"
        [style.width]="cq(326)"
      >
        <span class="badge"><app-icon name="droplet" [strokeWidth]="1.75" /></span>
        <div class="grow">
          <p class="streak-title">German · A2</p>
          <p class="muted">12-day streak</p>
        </div>
        <div class="actions">
          <span class="dots">···</span>
          <app-icon name="x" class="close" [strokeWidth]="2" />
        </div>
      </div>
    </div>
  `,
})
export class HeroOrbit {
  readonly count = input<number>(0);
  readonly cardEyebrow = input('Scholarship · Germany');
  readonly cardTitle = input('Global Masters Scholarship 2027');
  readonly match = input(68);

  protected readonly W = W;
  protected readonly H = H;
  protected readonly CX = CX;
  protected readonly CY = CY;
  protected readonly R_INNER = R_INNER;
  protected readonly R_MID = R_MID;
  protected readonly R_OUTER = R_OUTER;
  protected readonly cq = cq;

  protected readonly color: Record<Tone, string> = { cyan: '#3ee6dc', magenta: '#d24cf6' };

  protected readonly arcs: Arc[] = [
    arc('arc-mid-cyan', 'cyan', R_MID, -58, -215, 0),
    arc('arc-mid-magenta', 'magenta', R_MID, 18, 96, 0.05),
    arc('arc-out-ciao', 'cyan', R_OUTER, -113, -125, 0),
    arc('arc-out-marhaba', 'cyan', R_OUTER, 189, 179, 0),
    arc('arc-out-hola', 'cyan', R_OUTER, 135, 147, 0),
    arc('arc-out-hello', 'magenta', R_OUTER, -45, -35, 0),
    arc('arc-out-bonjour', 'magenta', R_OUTER, 20, 78, 0.7),
  ];

  protected readonly nodes: { p: Point; tone: Tone }[] = [
    { p: point(R_OUTER, -113), tone: 'cyan' },
    { p: point(R_OUTER, 189), tone: 'cyan' },
    { p: point(R_OUTER, 135), tone: 'cyan' },
    { p: point(R_OUTER, -45), tone: 'magenta' },
    { p: point(R_OUTER, 20), tone: 'magenta' },
    { p: point(R_OUTER, 78), tone: 'magenta' },
  ];

  /** Pill centres in the design frame. */
  protected readonly pills = [
    { text: 'Ciao', lang: 'it', x: 413, y: 96 },
    { text: 'Hello', lang: 'en', x: 758, y: 199 },
    { text: 'مرحبا', lang: 'ar', x: 152, y: 344 },
    { text: 'Bonjour', lang: 'fr', x: 840, y: 550 },
    { text: 'Hola', lang: 'es', x: 235, y: 693 },
    { text: 'Hallo', lang: 'de', x: 580, y: 796 },
  ];
}
