import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Icon, IconName } from '../../../shared/components/icon/icon';

interface Guide {
  icon: IconName;
  title: string;
  text: string;
  points: string[];
}

@Component({
  selector: 'app-career-resources-home',
  imports: [RouterLink, Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="relative isolate overflow-hidden border-b border-white/[0.06]">
      <div class="grid-lines absolute inset-0 -z-10" aria-hidden="true"></div>
      <div class="container-page pt-16 pb-12 sm:pt-20">
        <p class="eyebrow">Career resources</p>
        <h1 class="mt-3 max-w-3xl text-4xl font-semibold tracking-tight sm:text-5xl">
          Applications that open doors
        </h1>
        <p class="mt-4 max-w-2xl text-lg text-mist-400">
          Practical guides for international applicants. Templates, checklists and interview
          practice are coming soon.
        </p>
      </div>
    </section>

    <section class="container-page py-16">
      <ul class="grid gap-5 md:grid-cols-3">
        @for (g of guides; track g.title) {
          <li class="surface flex flex-col p-6">
            <span
              class="grid size-11 place-items-center rounded-xl bg-iris-400/10 text-iris-300 ring-1 ring-iris-400/25 ring-inset"
            >
              <app-icon [name]="g.icon" [size]="20" />
            </span>
            <h2 class="mt-5 text-lg font-semibold">{{ g.title }}</h2>
            <p class="mt-2 text-sm text-mist-400">{{ g.text }}</p>
            <ul class="mt-5 space-y-2.5">
              @for (p of g.points; track p) {
                <li class="flex gap-2.5 text-sm text-mist-300">
                  <app-icon name="check" [size]="16" class="mt-0.5 text-aurora-400" /> {{ p }}
                </li>
              }
            </ul>
          </li>
        }
      </ul>

      <div
        class="surface mt-10 flex flex-col items-start justify-between gap-5 p-6 sm:flex-row sm:items-center"
      >
        <div>
          <p class="font-display text-lg font-semibold text-white">
            Ready to put it into practice?
          </p>
          <p class="mt-1 text-sm text-mist-400">
            Find an opportunity and start your application today.
          </p>
        </div>
        <a routerLink="/opportunities" class="btn-primary">
          Browse opportunities <app-icon name="arrow-right" [size]="16" />
        </a>
      </div>
    </section>
  `,
})
export class CareerResourcesHome {
  protected readonly guides: Guide[] = [
    {
      icon: 'file-text',
      title: 'Write a CV that travels',
      text: 'Recruiters abroad skim fast. Make every line count.',
      points: [
        'One page for students, two for professionals',
        'Lead with outcomes, not duties',
        'State language levels using CEFR',
      ],
    },
    {
      icon: 'award',
      title: 'Motivation letters',
      text: 'Show selection panels why you, why now, why them.',
      points: [
        'Open with a specific story',
        'Connect your goals to the programme',
        'Close with your plan after it ends',
      ],
    },
    {
      icon: 'mic',
      title: 'Interview preparation',
      text: 'Practise the questions every panel asks.',
      points: [
        'Prepare three STAR stories',
        'Research the organisation’s mission',
        'Rehearse in the interview language',
      ],
    },
  ];
}
