import { CEFR_LEVELS, PlacementQuestion } from '../../models/language.model';
import { AR_PLACEMENT } from './ar';
import { DE_PLACEMENT } from './de';
import { EN_PLACEMENT } from './en';
import { ES_PLACEMENT } from './es';
import { FR_PLACEMENT } from './fr';
import { IT_PLACEMENT } from './it';
import { hasPlacementTest, loadExamBank, loadPlacementBank, PLACEMENT_LANGUAGES } from './index';

const BANKS: Record<string, PlacementQuestion[]> = {
  en: EN_PLACEMENT,
  fr: FR_PLACEMENT,
  de: DE_PLACEMENT,
  es: ES_PLACEMENT,
  it: IT_PLACEMENT,
  ar: AR_PLACEMENT,
};

/** Guards the content itself: a broken question silently skews someone's level. */
describe.each(Object.entries(BANKS))('placement bank: %s', (code, bank) => {
  it('has exactly 4 questions for every CEFR level', () => {
    for (const level of CEFR_LEVELS) {
      expect(bank.filter((q) => q.level === level)).toHaveLength(4);
    }
  });

  it('uses unique, prefixed ids', () => {
    const ids = bank.map((q) => q.id);
    expect(new Set(ids).size).toBe(ids.length);
    ids.forEach((id) => expect(id.startsWith(`${code}-`)).toBe(true));
  });

  it('has 4 distinct options, a valid answer and an explanation for every question', () => {
    for (const q of bank) {
      expect(q.options).toHaveLength(4);
      expect(new Set(q.options.map((o) => o.trim())).size).toBe(4);
      expect(q.answerIndex).toBeGreaterThanOrEqual(0);
      expect(q.answerIndex).toBeLessThan(q.options.length);
      expect(q.prompt.trim()).not.toBe('');
      expect(q.explanation.trim()).not.toBe('');
    }
  });

  it('includes grammar, vocabulary and reading, with a passage for each reading question', () => {
    const skills = new Set(bank.map((q) => q.skill));
    expect([...skills].sort()).toEqual(['grammar', 'reading', 'vocabulary']);
    bank
      .filter((q) => q.skill === 'reading')
      .forEach((q) => expect(q.passage?.trim()).toBeTruthy());
  });
});

describe('placement bank loader', () => {
  it('knows every bank and loads them lazily', async () => {
    expect([...PLACEMENT_LANGUAGES].sort()).toEqual(Object.keys(BANKS).sort());
    expect(hasPlacementTest('constructor')).toBe(false);
    expect(await loadPlacementBank('fr')).toBe(FR_PLACEMENT);
    await expect(loadPlacementBank('xx')).rejects.toThrow();
  });
});

describe.each(PLACEMENT_LANGUAGES)('exam pool: %s', (code) => {
  it('has 84 unique items: 14 per level, covering all five skills', async () => {
    const pool = await loadExamBank(code);
    expect(pool).toHaveLength(84);
    expect(new Set(pool.map((i) => i.id)).size).toBe(84);
    expect(new Set(pool.map((i) => i.skill)).size).toBe(5);
    for (const level of CEFR_LEVELS) {
      expect(pool.filter((i) => i.level === level)).toHaveLength(14);
    }
  });

  it('can fill two complete, non-overlapping papers at every level', async () => {
    const pool = await loadExamBank(code);
    for (const level of CEFR_LEVELS) {
      const at = pool.filter((i) => i.level === level);
      const count = (skill: string) => at.filter((i) => i.skill === skill).length;
      expect(count('grammar') + count('vocabulary')).toBeGreaterThanOrEqual(8);
      expect(count('reading')).toBeGreaterThanOrEqual(2);
      expect(count('listening')).toBeGreaterThanOrEqual(2);
      expect(count('writing')).toBeGreaterThanOrEqual(2);
    }
  });

  it('has valid listening items: a script and four distinct options', async () => {
    for (const item of (await loadExamBank(code)).filter((i) => i.skill === 'listening')) {
      expect(item.kind).toBe('choice');
      if (item.kind === 'choice') {
        expect(item.audio?.trim()).toBeTruthy();
        expect(new Set(item.options).size).toBe(4);
      }
    }
  });

  it('has valid multiple-choice items: four distinct options and a valid key', async () => {
    for (const item of await loadExamBank(code)) {
      if (item.kind !== 'choice') continue;
      expect(new Set(item.options.map((o) => o.trim())).size).toBe(4);
      expect(item.answerIndex).toBeGreaterThanOrEqual(0);
      expect(item.answerIndex).toBeLessThan(4);
      expect(item.explanation.trim()).not.toBe('');
      if (item.skill === 'reading') expect(item.passage?.trim()).toBeTruthy();
    }
  });

  it('has valid writing tasks: alternatives reuse exactly the same word tiles', async () => {
    // Marking ignores case, so compare tiles case-insensitively.
    const tiles = (s: string) => s.toLowerCase().split(' ').sort().join('|');
    for (const item of await loadExamBank(code)) {
      if (item.kind === 'order') {
        expect(item.words.length).toBeGreaterThanOrEqual(4);
        for (const alt of item.alternatives ?? []) {
          expect(tiles(alt)).toBe(tiles(item.words.join(' ')));
        }
      } else if (item.kind === 'gap') {
        expect(item.sentence).toContain('___');
        expect(item.answers.length).toBeGreaterThan(0);
      }
    }
  });
});
