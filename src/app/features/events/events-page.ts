import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { eventToIcs, EventsService } from '../../core/services/events.service';
import { Flag } from '../../shared/components/flag/flag';
import { Icon } from '../../shared/components/icon/icon';
import { EmptyState, SampleDataNotice } from '../../shared/components/states/states';
import { EVENT_TYPE_LABELS, EventType, WollyoEvent } from '../../shared/models/event.model';

const dateFmt = new Intl.DateTimeFormat('en-GB', {
  weekday: 'short',
  day: 'numeric',
  month: 'short',
});
const timeFmt = new Intl.DateTimeFormat('en-GB', {
  hour: '2-digit',
  minute: '2-digit',
  timeZoneName: 'short',
});

/** Webinars, workshops and live Q&As, with registration and "add to calendar". */
@Component({
  selector: 'app-events-page',
  imports: [Icon, Flag, EmptyState, SampleDataNotice],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="relative isolate overflow-hidden border-b border-white/[0.06]">
      <div class="grid-lines absolute inset-0 -z-10" aria-hidden="true"></div>
      <div class="container-page pt-14 pb-10 sm:pt-20">
        <p class="eyebrow">Events</p>
        <h1 class="mt-3 text-4xl font-semibold tracking-tight sm:text-5xl">
          Learn live with experts
        </h1>
        <p class="mt-4 max-w-2xl text-lg text-mist-400">
          Webinars, workshops and live Q&As on CVs, interviews, scholarships and studying abroad.
        </p>
        <div class="mt-5"><app-sample-data-notice text="Sample events: hosts are fictional" /></div>
      </div>
    </section>

    <section class="container-page py-10" aria-label="Upcoming events">
      <div class="flex flex-wrap gap-2" role="group" aria-label="Filter by type">
        @for (f of filters; track f.id) {
          <button
            type="button"
            class="chip cursor-pointer hover:border-white/25"
            [class.!border-aurora-400]="filter() === f.id"
            [class.!text-aurora-300]="filter() === f.id"
            [attr.aria-pressed]="filter() === f.id"
            (click)="filter.set(f.id)"
          >
            {{ f.label }}
          </button>
        }
      </div>

      <ul class="mt-8 grid gap-5 md:grid-cols-2">
        @for (e of visible(); track e.id) {
          @let on = events.registered().has(e.id);
          <li class="surface flex gap-5 p-5 sm:p-6">
            <div
              class="grid h-fit w-16 shrink-0 place-items-center rounded-2xl border-[3px] border-double border-white/25 py-2 text-center"
              aria-hidden="true"
            >
              <span class="font-display text-2xl font-semibold text-white">{{ day(e) }}</span>
              <span class="text-[11px] tracking-wider text-mist-400 uppercase">{{ month(e) }}</span>
            </div>
            <div class="min-w-0 flex-1">
              <div class="flex flex-wrap items-center gap-2 text-xs">
                <span class="rounded-full bg-iris-400/15 px-2 py-0.5 font-semibold text-iris-300">{{
                  typeLabels[e.type]
                }}</span>
                <span class="inline-flex items-center gap-1 text-mist-400"
                  ><app-flag [language]="e.language" [width]="14" /> {{ e.language }}</span
                >
                <span class="inline-flex items-center gap-1 text-mist-400">
                  <app-icon [name]="e.format === 'online' ? 'laptop' : 'map-pin'" [size]="12" />
                  {{ e.format === 'online' ? 'Online' : e.location }}
                </span>
              </div>
              <h2 class="mt-2 font-sans text-lg font-semibold">{{ e.title }}</h2>
              <p class="mt-1 text-sm text-mist-400">{{ when(e) }} · {{ e.durationMinutes }} min</p>
              <p class="mt-1 text-sm text-mist-300">{{ e.host.name }} · {{ e.host.role }}</p>
              <p class="mt-3 text-sm leading-relaxed text-mist-400">{{ e.summary }}</p>
              <div class="mt-4 flex flex-wrap gap-2">
                <button
                  type="button"
                  [class]="
                    on
                      ? 'btn-secondary btn-sm border-aurora-400/50 text-aurora-300'
                      : 'btn-primary btn-sm'
                  "
                  [attr.aria-pressed]="on"
                  (click)="toggle(e)"
                >
                  @if (on) {
                    <app-icon name="check" [size]="14" /> Registered
                  } @else {
                    Register
                  }
                </button>
                <button type="button" class="btn-ghost btn-sm" (click)="addToCalendar(e)">
                  <app-icon name="calendar" [size]="14" /> Add to calendar
                </button>
              </div>
            </div>
          </li>
        } @empty {
          <li class="md:col-span-2">
            <app-empty-state
              icon="calendar"
              heading="No events of this type yet"
              message="Check back soon, or choose another type."
            />
          </li>
        }
      </ul>
    </section>
  `,
})
export class EventsPage {
  protected readonly events = inject(EventsService);
  private readonly snackBar = inject(MatSnackBar);

  protected readonly typeLabels = EVENT_TYPE_LABELS;
  protected readonly filters: { id: EventType | 'all'; label: string }[] = [
    { id: 'all', label: 'All' },
    ...(Object.entries(EVENT_TYPE_LABELS) as [EventType, string][]).map(([id, label]) => ({
      id,
      label,
    })),
  ];
  protected readonly filter = signal<EventType | 'all'>('all');
  protected readonly visible = computed(() =>
    this.events.upcoming().filter((e) => this.filter() === 'all' || e.type === this.filter()),
  );

  protected day(e: WollyoEvent) {
    return new Date(e.start).getDate();
  }
  protected month(e: WollyoEvent) {
    return new Date(e.start).toLocaleString('en-GB', { month: 'short' });
  }
  protected when(e: WollyoEvent) {
    const d = new Date(e.start);
    return `${dateFmt.format(d)}, ${timeFmt.format(d)}`;
  }

  protected toggle(e: WollyoEvent) {
    const on = this.events.toggle(e.id);
    this.snackBar.open(on ? `Registered for “${e.title}”` : 'Registration cancelled', undefined, {
      duration: 2500,
    });
  }

  /** Downloads an .ics file the member can open in any calendar app. */
  protected addToCalendar(e: WollyoEvent) {
    const blob = new Blob([eventToIcs(e)], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${e.id}.ics`;
    a.click();
    URL.revokeObjectURL(url);
  }
}
