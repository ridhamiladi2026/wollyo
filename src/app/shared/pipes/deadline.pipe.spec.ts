import { describeDeadline } from './deadline.pipe';

const today = new Date(2026, 9, 20); // 20 Oct 2026

describe('describeDeadline', () => {
  it('handles rolling deadlines', () => {
    expect(describeDeadline(null, today)).toEqual({ label: 'Rolling deadline', tone: 'rolling' });
  });

  it('flags deadlines in the next two weeks', () => {
    expect(describeDeadline('2026-10-20', today)).toEqual({ label: 'Closes today', tone: 'soon' });
    expect(describeDeadline('2026-10-21', today)).toEqual({
      label: 'Closes tomorrow',
      tone: 'soon',
    });
    expect(describeDeadline('2026-10-25', today)).toEqual({
      label: 'Closes in 5 days',
      tone: 'soon',
    });
  });

  it('shows the date for later deadlines and marks past ones closed', () => {
    expect(describeDeadline('2026-12-15', today)).toEqual({
      label: 'Closes 15 Dec 2026',
      tone: 'open',
    });
    expect(describeDeadline('2026-10-01', today).tone).toBe('closed');
  });
});
