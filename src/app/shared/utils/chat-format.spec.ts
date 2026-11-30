import { splitPath, toSegments } from './chat-format';

describe('toSegments', () => {
  it('turns in-app markdown links into link segments', () => {
    expect(toSegments('See [Global Masters](/opportunities/global-masters) today.')).toEqual([
      { kind: 'text', text: 'See ' },
      { kind: 'link', label: 'Global Masters', path: '/opportunities/global-masters' },
      { kind: 'text', text: ' today.' },
    ]);
  });

  it('leaves external, protocol-relative and script links as plain text', () => {
    for (const text of [
      '[x](https://evil.example)',
      '[x](//evil.example)',
      '[x](javascript:alert(1))',
    ]) {
      expect(toSegments(text).every((s) => s.kind === 'text')).toBe(true);
    }
  });

  it('never produces HTML', () => {
    const segments = toSegments('<img src=x onerror=alert(1)>');
    expect(segments).toEqual([{ kind: 'text', text: '<img src=x onerror=alert(1)>' }]);
  });
});

describe('splitPath', () => {
  it('separates query parameters', () => {
    expect(splitPath('/opportunities?type=job&mode=remote')).toEqual({
      path: '/opportunities',
      queryParams: { type: 'job', mode: 'remote' },
    });
  });
});
