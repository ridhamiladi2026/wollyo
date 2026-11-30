import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { CvDocument } from '../../../../shared/models';

/**
 * Renders a CV as an A4 sheet (794 × 1123 CSS px). Colours are fixed (white paper) so it looks
 * the same in light and dark mode, and when printed to PDF.
 */
@Component({
  selector: 'app-cv-preview',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './cv-preview.css',
  template: `
    @let c = cv();
    <article
      class="cv-sheet"
      [class]="'cv-sheet tpl-' + c.template"
      [style.--accent]="c.accent"
      aria-label="CV preview"
    >
      @if (c.template === 'sidebar') {
        <aside class="side">
          @if (c.photo) {
            <img class="photo" [src]="c.photo" alt="" />
          }
          <h1 class="name">{{ c.basics.fullName || 'Your name' }}</h1>
          <p class="title">{{ c.basics.title || 'Target job title' }}</p>
          <ul class="contact">
            @for (line of contact(); track line) {
              <li>{{ line }}</li>
            }
          </ul>
          @if (c.skills.length) {
            <h2>Skills</h2>
            <ul class="chips">
              @for (s of c.skills; track s) {
                <li>{{ s }}</li>
              }
            </ul>
          }
          @if (c.languages.length) {
            <h2>Languages</h2>
            <ul class="langs">
              @for (l of c.languages; track $index) {
                <li>
                  <span>{{ l.name }}</span
                  ><span>{{ l.level }}</span>
                </li>
              }
            </ul>
          }
          @if (c.certifications.length) {
            <h2>Certifications</h2>
            <ul class="certs">
              @for (x of c.certifications; track $index) {
                <li>
                  {{ x.name }}<small>{{ join(x.issuer, x.year) }}</small>
                </li>
              }
            </ul>
          }
        </aside>
        <div class="main">
          <ng-container *ngTemplateOutlet="body" />
        </div>
      } @else {
        <header class="head">
          @if (c.photo && c.template === 'classic') {
            <img class="photo" [src]="c.photo" alt="" />
          }
          <div>
            <h1 class="name">{{ c.basics.fullName || 'Your name' }}</h1>
            <p class="title">{{ c.basics.title || 'Target job title' }}</p>
            <p class="contact-line">{{ contact().join('  ·  ') }}</p>
          </div>
        </header>
        <div class="main">
          <ng-container *ngTemplateOutlet="body" />
          @if (c.skills.length) {
            <section>
              <h2>Skills</h2>
              <p class="inline-list">{{ c.skills.join('  ·  ') }}</p>
            </section>
          }
          @if (c.languages.length) {
            <section>
              <h2>Languages</h2>
              <p class="inline-list">{{ languagesLine() }}</p>
            </section>
          }
          @if (c.certifications.length) {
            <section>
              <h2>Certifications</h2>
              @for (x of c.certifications; track $index) {
                <p class="row">
                  <strong>{{ x.name }}</strong
                  ><span>{{ join(x.issuer, x.year) }}</span>
                </p>
              }
            </section>
          }
        </div>
      }

      <ng-template #body>
        @if (c.summary) {
          <section>
            <h2>Profile</h2>
            <p class="summary">{{ c.summary }}</p>
          </section>
        }
        @if (c.experience.length) {
          <section>
            <h2>Experience</h2>
            @for (e of c.experience; track $index) {
              <div class="entry">
                <p class="row">
                  <strong>{{ e.role }}</strong>
                  <span>{{ dates(e.start, e.end) }}</span>
                </p>
                <p class="sub">{{ join(e.company, e.location) }}</p>
                <ul class="bullets">
                  @for (b of lines(e.bullets); track $index) {
                    <li>{{ b }}</li>
                  }
                </ul>
              </div>
            }
          </section>
        }
        @if (c.education.length) {
          <section>
            <h2>Education</h2>
            @for (e of c.education; track $index) {
              <div class="entry">
                <p class="row">
                  <strong>{{ e.degree }}</strong>
                  <span>{{ dates(e.start, e.end) }}</span>
                </p>
                <p class="sub">{{ join(e.school, e.location) }}</p>
                @if (e.details) {
                  <p class="text">{{ e.details }}</p>
                }
              </div>
            }
          </section>
        }
        @if (c.projects.length) {
          <section>
            <h2>Projects</h2>
            @for (p of c.projects; track $index) {
              <div class="entry">
                <p class="row">
                  <strong>{{ p.name }}</strong
                  ><span>{{ p.link }}</span>
                </p>
                <p class="text">{{ p.description }}</p>
              </div>
            }
          </section>
        }
      </ng-template>
    </article>
  `,
  imports: [NgTemplateOutlet],
})
export class CvPreview {
  readonly cv = input.required<CvDocument>();

  protected readonly contact = computed(() => {
    const b = this.cv().basics;
    return [b.email, b.phone, b.location, b.website].filter((x) => x.trim());
  });

  protected readonly languagesLine = computed(() =>
    this.cv()
      .languages.map((l) => `${l.name} (${l.level})`)
      .join('  ·  '),
  );

  /** Joins the non-empty parts with a middle dot. */
  protected join(...parts: string[]): string {
    return parts.filter((p) => p.trim()).join(' · ');
  }

  protected lines(text: string): string[] {
    return text
      .split('\n')
      .map((l) => l.replace(/^[-•*]\s*/, '').trim())
      .filter(Boolean);
  }

  protected dates(start: string, end: string): string {
    return [start, end].filter((x) => x.trim()).join(' – ');
  }
}
