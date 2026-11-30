export type EventType = 'webinar' | 'workshop' | 'live-qa' | 'masterclass';

export interface WollyoEvent {
  id: string;
  title: string;
  type: EventType;
  host: { name: string; role: string };
  /** ISO date-time with timezone offset. */
  start: string;
  durationMinutes: number;
  language: string;
  format: 'online' | 'in-person';
  location: string | null;
  summary: string;
  topics: string[];
}

export const EVENT_TYPE_LABELS: Record<EventType, string> = {
  webinar: 'Webinar',
  workshop: 'Workshop',
  'live-qa': 'Live Q&A',
  masterclass: 'Masterclass',
};
