import { mc, gap, order, match, multi } from '../data/build';
import { DE_A1_UNITS } from '../data/de/a1';
import { authoredExamBank } from '../data/exams';
import { DEFAULT_RULES, drawPaper, examOutcome, scoreObjectiveSections } from './exam-paper';
import { grade, matchText, normalize } from './grading';
import { NEW_CARD, review } from './srs';

describe('grading', () => {
  it('ignores case, spaces, curly apostrophes and final punctuation but not accents', () => {
    expect(normalize('  Je m’appelle   Lina. ')).toBe("je m'appelle lina");
    expect(matchText('ich heisse', ['ich heiße']).correct).toBe(false);
    expect(matchText('ich heisse', ['ich heiße']).hint).toContain('accents');
    expect(matchText('Ich heiße!', ['ich heiße']).correct).toBe(true);
  });

  it('accepts any answer of the accepted set', () => {
    const e = gap('t1', 'Ich ___ Amina.', [['heiße', 'bin']], '');
    expect(grade(e, ['bin']).correct).toBe(true);
    expect(grade(e, ['heißt']).correct).toBe(false);
  });

  it('gives partial credit for multi, gap and match', () => {
    expect(grade(gap('t2', '___ und ___', ['a', 'b'], ''), ['a', 'x']).score).toBe(0.5);
    const m = multi('t3', 'vocabulary', 'q', ['a', 'b'], ['c'], '');
    expect(grade(m, [0]).score).toBe(0.5);
    expect(grade(m, [0, 1]).correct).toBe(true);
    const ma = match('t4', 'q', [['a', '1'], ['b', '2']], '');
    expect(grade(ma, [0, 0]).score).toBe(0.5);
  });

  it('accepts alternative word orders', () => {
    const o = order('t5', 'Ich wohne in Bonn', '', { alternatives: ['In Bonn wohne ich'] });
    expect(grade(o, [2, 3, 1, 0]).correct).toBe(true);
    expect(grade(o, [1, 0, 2, 3]).correct).toBe(false);
    expect(grade(mc('t6', 'grammar', 'q', 'a', ['b'], ''), 0).correct).toBe(true);
  });
});

describe('spaced repetition', () => {
  it('grows intervals on success and resets on a lapse', () => {
    const now = new Date('2026-10-21T10:00:00Z');
    const a = review(NEW_CARD(now), 2, now);
    expect(a.intervalDays).toBe(1);
    const b = review(a, 2, now);
    expect(b.intervalDays).toBe(6);
    const c = review(b, 2, now);
    expect(c.intervalDays).toBeGreaterThan(6);
    const d = review(c, 0, now);
    expect(d.repetitions).toBe(0);
    expect(d.lapses).toBe(1);
    expect(d.ease).toBeLessThan(c.ease);
  });
});

describe('level exams', () => {
  it('never passes while a section is unscored, and fails on a weak section', () => {
    expect(examOutcome({ reading: 90, listening: 90, grammar: 90, writing: null }, DEFAULT_RULES).status).toBe('awaiting_review');
    expect(examOutcome({ reading: 40, listening: 90, grammar: 90, writing: null }, DEFAULT_RULES).status).toBe('failed');
    expect(examOutcome({ reading: 60, listening: 60, grammar: 60, writing: 60 }, DEFAULT_RULES).status).toBe('failed');
    const pass = examOutcome({ reading: 80, listening: 70, grammar: 75, writing: 60 }, DEFAULT_RULES);
    expect(pass.status).toBe('passed');
    expect(pass.overall).toBe(71);
  });

  it('draws different papers and scores sections', () => {
    const base = authoredExamBank('de', 'A1');
    const bank = { ...base, grammar: Array.from({ length: 30 }, (_, i) => gap('g' + i, 'x ___', ['y'], '')) };
    const a = drawPaper(bank, new Set(), () => 0.1);
    const recent = new Set([...a.questions.map((q) => q.id), ...a.passages.map((p) => p.id)]);
    const b = drawPaper(bank, recent, () => 0.1);
    expect(a.questions.length).toBeGreaterThan(0);
    expect(b.questions.filter((q) => q.section === 'grammar' && recent.has(q.id)).length).toBe(0);
    expect(14).toBe(
      a.questions.filter((q) => q.section === 'grammar').length,
    );
    const scores = scoreObjectiveSections(a, {});
    expect(scores.reading).toBe(0);
    expect(scores.writing).toBeNull();
  });
});

describe('course content', () => {
  it('has unique exercise ids and objective references within range', () => {
    const ids = new Set<string>();
    for (const unit of Object.values(DE_A1_UNITS).flat()) {
      for (const lesson of unit.lessons) {
        for (const e of [...lesson.exercises, ...lesson.quiz, ...(lesson.listening?.questions ?? [])]) {
          expect(ids.has(e.id)).toBe(false);
          ids.add(e.id);
          if (e.objective !== undefined) expect(e.objective).toBeLessThan(lesson.objectives.length);
        }
      }
    }
  });
});
