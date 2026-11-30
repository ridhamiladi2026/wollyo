import { computed, Injectable, signal } from '@angular/core';
import { SAMPLE_EVENTS } from '../../shared/data/sample-events';
import { WollyoEvent } from '../../shared/models/event.model';

const STORAGE_KEY = 'wollyo.events.registered';

/** Upcoming events and the member's registrations (kept on this device for now). */
@Injectable({ providedIn: 'root' })
export class EventsService {
  private readonly now = signal(Date.now());
  private readonly _registered = signal<string[]>(read());

  readonly registered = computed(() => new Set(this._registered()));
  readonly upcoming = computed(() =>
    SAMPLE_EVENTS.filter((e) => Date.parse(e.start) + e.durationMinutes * 60_000 > this.now()).sort(
      (a, b) => a.start.localeCompare(b.start),
    ),
  );
  /** The next event the member registered for, or else the next event overall. */
  readonly next = computed(() => {
    const mine = this.upcoming().find((e) => this.registered().has(e.id));
    return mine
      ? { event: mine, registered: true }
      : this.upcoming()[0]
        ? { event: this.upcoming()[0], registered: false }
        : null;
  });

  toggle(id: string): boolean {
    const on = !this.registered().has(id);
    const next = on ? [...this._registered(), id] : this._registered().filter((x) => x !== id);
    this._registered.set(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Not persisted.
    }
    return on;
  }
}

/** iCalendar file for one event, so it can be added to any calendar app. */
export function eventToIcs(e: WollyoEvent, now = new Date()): string {
  const stamp = (d: Date) =>
    d
      .toISOString()
      .replace(/[-:]/g, '')
      .replace(/\.\d{3}/, '');
  const start = new Date(e.start);
  const end = new Date(start.getTime() + e.durationMinutes * 60_000);
  const escape = (s: string) => s.replace(/[\\,;]/g, (m) => '\\' + m).replace(/\n/g, '\\n');
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//WOLLYO//Events//EN',
    'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',
    `UID:${e.id}@wollyo`,
    `DTSTAMP:${stamp(now)}`,
    `DTSTART:${stamp(start)}`,
    `DTEND:${stamp(end)}`,
    `SUMMARY:${escape(e.title)}`,
    `DESCRIPTION:${escape(`${e.summary}\nHost: ${e.host.name}, ${e.host.role}`)}`,
    `LOCATION:${escape(e.format === 'online' ? 'Online' : (e.location ?? ''))}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');
}

function read(): string[] {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]');
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}
