import { safeReturnUrl } from './return-url';

describe('safeReturnUrl', () => {
  it('allows in-app paths', () => {
    expect(safeReturnUrl('/opportunities?type=job')).toBe('/opportunities?type=job');
  });

  it.each([
    'https://evil.example',
    '//evil.example',
    '/\\evil.example',
    'javascript:alert(1)',
    '',
    null,
    undefined,
  ])('falls back to the dashboard for %s', (value) => {
    expect(safeReturnUrl(value)).toBe('/dashboard');
  });
});
