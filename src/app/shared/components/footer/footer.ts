import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Logo } from '../logo/logo';

interface FooterColumn {
  heading: string;
  links: { label: string; path: string; query?: Record<string, string> }[];
}

@Component({
  selector: 'app-footer',
  imports: [RouterLink, Logo],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <footer class="relative mt-24 border-t border-white/[0.06] bg-ink-950">
      <div class="container-page grid gap-12 py-16 lg:grid-cols-[1.4fr_2fr]">
        <div class="max-w-sm">
          <app-logo [height]="22" />
          <p class="mt-5 text-sm leading-relaxed text-mist-400">
            Scholarships, internships and global careers, plus the language skills to land them. All
            in one place.
          </p>
        </div>

        <div class="grid grid-cols-2 gap-8 sm:grid-cols-3">
          @for (column of columns; track column.heading) {
            <nav [attr.aria-label]="column.heading">
              <h2 class="font-sans text-xs font-semibold tracking-[0.18em] text-mist-500 uppercase">
                {{ column.heading }}
              </h2>
              <ul class="mt-4 space-y-3">
                @for (link of column.links; track link.label) {
                  <li>
                    <a
                      [routerLink]="link.path"
                      [queryParams]="link.query"
                      class="text-sm text-mist-300 transition hover:text-white"
                    >
                      {{ link.label }}
                    </a>
                  </li>
                }
              </ul>
            </nav>
          }
        </div>
      </div>

      <div class="border-t border-white/[0.06]">
        <div
          class="container-page flex flex-col gap-2 py-6 text-xs text-mist-500 sm:flex-row sm:items-center sm:justify-between"
        >
          <p>© {{ year }} WOLLYO. All rights reserved.</p>
          <p>Listings marked “sample” are demonstration content.</p>
        </div>
      </div>
    </footer>
  `,
})
export class Footer {
  protected readonly year = new Date().getFullYear();

  protected readonly columns: FooterColumn[] = [
    {
      heading: 'Discover',
      links: [
        { label: 'All opportunities', path: '/opportunities' },
        { label: 'Scholarships', path: '/opportunities', query: { type: 'scholarship' } },
        { label: 'Internships', path: '/opportunities', query: { type: 'internship' } },
        { label: 'Remote roles', path: '/opportunities', query: { mode: 'remote' } },
      ],
    },
    {
      heading: 'Learn',
      links: [
        { label: 'Language learning', path: '/languages' },
        { label: 'Career resources', path: '/career-resources' },
      ],
    },
    {
      heading: 'Account',
      links: [
        { label: 'Sign in', path: '/auth/sign-in' },
        { label: 'Create account', path: '/auth/sign-up' },
        { label: 'Dashboard', path: '/dashboard' },
      ],
    },
  ];
}
