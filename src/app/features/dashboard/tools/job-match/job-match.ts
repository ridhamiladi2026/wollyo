import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  linkedSignal,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { CvService } from '../../../../core/services/cv.service';
import { OpportunitiesService } from '../../../../core/services/opportunities.service';
import { Flag } from '../../../../shared/components/flag/flag';
import { Icon } from '../../../../shared/components/icon/icon';
import { matchCv } from '../../../../shared/utils/career';
import { CvNudge } from '../cv-nudge';
import { OpportunityPicker } from '../opportunity-picker';

/** Compares the member's CV with an opportunity: keywords, language levels and next steps. */
@Component({
  selector: 'app-job-match',
  imports: [RouterLink, Icon, Flag, OpportunityPicker, CvNudge],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <header>
      <h1 class="text-2xl font-semibold tracking-tight sm:text-3xl">Job match</h1>
      <p class="mt-1 text-mist-400">
        See how well your CV fits an opportunity, and what to improve before applying.
      </p>
    </header>

    <div class="mt-6 space-y-4">
      <app-cv-nudge />
      <div class="surface p-5"><app-opportunity-picker [(slug)]="slug" id="match-picker" /></div>
    </div>

    @if (opportunity(); as o) {
      @if (result(); as r) {
        <div class="mt-6 grid gap-6 lg:grid-cols-[280px_1fr]">
          <!-- Score -->
          <section
            class="surface flex flex-col items-center p-6 text-center"
            aria-labelledby="score-h"
          >
            <h2 id="score-h" class="sr-only">Match score</h2>
            <div
              class="grid size-36 place-items-center rounded-full"
              [style.background]="
                'conic-gradient(var(--color-aurora-400) ' +
                r.score * 3.6 +
                'deg, color-mix(in oklab, var(--color-white) 10%, transparent) 0)'
              "
              role="img"
              [attr.aria-label]="'Match score ' + r.score + ' percent'"
            >
              <span
                class="grid size-28 place-items-center rounded-full bg-ink-850 font-display text-4xl font-semibold text-white"
                >{{ r.score }}%</span
              >
            </div>
            <p class="mt-4 font-semibold text-white">{{ verdict() }}</p>
            <p class="mt-1 text-xs text-mist-500">{{ o.title }} · {{ o.organization }}</p>
            <div class="mt-5 flex w-full flex-col gap-2">
              <a
                [routerLink]="['/dashboard/tools/motivation-letter']"
                [queryParams]="{ o: o.slug }"
                class="btn-primary btn-sm"
                >Write my letter</a
              >
              <a
                [routerLink]="['/dashboard/tools/interview-prep']"
                [queryParams]="{ o: o.slug }"
                class="btn-secondary btn-sm"
                >Prepare the interview</a
              >
              <a routerLink="/dashboard/tools/cv-builder" class="btn-ghost btn-sm">Edit my CV</a>
            </div>
          </section>

          <div class="space-y-6">
            <!-- Keywords -->
            <section class="surface p-6" aria-labelledby="kw-h">
              <h2 id="kw-h" class="font-sans text-base font-semibold">
                Keywords recruiters will look for
              </h2>
              <p class="mt-1 text-xs text-mist-500">
                Tags weigh double. Only add what is true for you.
              </p>
              <ul class="mt-4 flex flex-wrap gap-2">
                @for (k of r.keywords; track k.keyword) {
                  <li
                    class="inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium"
                    [class]="
                      k.matched
                        ? 'border-aurora-400/40 bg-aurora-400/10 text-aurora-300'
                        : 'border-white/10 text-mist-400'
                    "
                  >
                    <app-icon [name]="k.matched ? 'check' : 'x'" [size]="12" [strokeWidth]="2.5" />
                    {{ k.keyword }}
                    <span class="sr-only">{{ k.matched ? '(in your CV)' : '(missing)' }}</span>
                  </li>
                }
              </ul>
            </section>

            <!-- Languages -->
            @if (r.languages.length) {
              <section class="surface p-6" aria-labelledby="lang-h">
                <h2 id="lang-h" class="font-sans text-base font-semibold">Language requirements</h2>
                <ul class="mt-4 space-y-2">
                  @for (l of r.languages; track l.language) {
                    <li class="flex flex-wrap items-center gap-3 text-sm">
                      <app-flag [language]="l.language" [width]="22" />
                      <span class="w-20 font-medium text-white">{{ l.language }}</span>
                      <span class="text-mist-400"
                        >Required: {{ l.required ?? 'not specified' }} · Yours:
                        {{ l.yours ?? 'not on your CV' }}</span
                      >
                      <span
                        class="ml-auto rounded-full px-2 py-0.5 text-xs font-semibold"
                        [class]="
                          l.status === 'ok'
                            ? 'bg-aurora-400/15 text-aurora-300'
                            : l.status === 'below'
                              ? 'bg-ember-400/15 text-ember-400'
                              : 'bg-rose-400/15 text-rose-400'
                        "
                        >{{
                          l.status === 'ok' ? 'OK' : l.status === 'below' ? 'Below' : 'Missing'
                        }}</span
                      >
                      @if (l.status !== 'ok') {
                        <a
                          routerLink="/languages"
                          [queryParams]="{ test: codeFor(l.language) }"
                          fragment="placement"
                          class="text-xs font-semibold text-aurora-300 hover:underline"
                          >Test my level</a
                        >
                      }
                    </li>
                  }
                </ul>
              </section>
            }

            <!-- Next steps -->
            <section class="surface p-6" aria-labelledby="next-h">
              <h2 id="next-h" class="font-sans text-base font-semibold">What to do next</h2>
              <ol class="mt-4 space-y-2">
                @for (s of r.suggestions; track s; let i = $index) {
                  <li class="flex gap-3 text-sm text-mist-300">
                    <span
                      class="grid size-6 shrink-0 place-items-center rounded-full border-[3px] border-double border-white/25 text-xs font-semibold text-white"
                      >{{ i + 1 }}</span
                    >
                    {{ s }}
                  </li>
                } @empty {
                  <li class="text-sm text-mist-400">Your CV covers this opportunity well.</li>
                }
              </ol>
            </section>
          </div>
        </div>
      }
    }
  `,
})
export class JobMatch {
  private readonly cvs = inject(CvService);
  private readonly opportunities = inject(OpportunitiesService);

  /** `?o=slug` preselects an opportunity. */
  readonly o = input<string | undefined>(undefined);
  protected readonly slug = linkedSignal<string | null>(() => this.o() ?? null);

  protected readonly opportunity = computed(
    () => this.opportunities.all().find((x) => x.slug === this.slug()) ?? null,
  );
  protected readonly result = computed(() => {
    const o = this.opportunity();
    return o ? matchCv(this.cvs.cv(), this.cvs.plainText(), o) : null;
  });
  protected readonly verdict = computed(() => {
    const s = this.result()?.score ?? 0;
    if (s >= 75) return 'Strong match';
    if (s >= 50) return 'Good match, with gaps to close';
    return 'Early match: tailor your CV first';
  });

  protected codeFor(language: string): string {
    return (
      { english: 'en', french: 'fr', german: 'de', spanish: 'es', italian: 'it', arabic: 'ar' }[
        language.toLowerCase()
      ] ?? 'en'
    );
  }
}
