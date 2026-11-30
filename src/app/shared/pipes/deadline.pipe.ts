import { Pipe, PipeTransform } from '@angular/core';
import { daysUntil } from '../utils/opportunity-filters';

export interface DeadlineInfo {
  label: string;
  /** `soon` = 14 days or fewer. */
  tone: 'closed' | 'soon' | 'open' | 'rolling';
}

const dateFormat = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
});

export function describeDeadline(deadline: string | null, today = new Date()): DeadlineInfo {
  const days = daysUntil(deadline, today);
  if (days === null || !deadline) return { label: 'Rolling deadline', tone: 'rolling' };
  if (days < 0) return { label: 'Closed', tone: 'closed' };
  if (days === 0) return { label: 'Closes today', tone: 'soon' };
  if (days === 1) return { label: 'Closes tomorrow', tone: 'soon' };
  if (days <= 14) return { label: `Closes in ${days} days`, tone: 'soon' };
  return { label: `Closes ${dateFormat.format(new Date(`${deadline}T00:00:00`))}`, tone: 'open' };
}

/** `{{ opportunity.deadline | deadline }}` → "Closes in 5 days", "Rolling deadline", … */
@Pipe({ name: 'deadline' })
export class DeadlinePipe implements PipeTransform {
  transform(deadline: string | null): DeadlineInfo {
    return describeDeadline(deadline);
  }
}

/** Formats an ISO date (YYYY-MM-DD) as "15 Dec 2026". */
@Pipe({ name: 'longDate' })
export class LongDatePipe implements PipeTransform {
  transform(date: string | null): string {
    return date ? dateFormat.format(new Date(`${date.slice(0, 10)}T00:00:00`)) : '';
  }
}
