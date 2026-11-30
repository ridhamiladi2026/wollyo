import { EN_PLACEMENT } from '../data/placement/en';
import { CEFR_LEVELS, CefrLevel, PlacementQuestion } from '../models/language.model';
import {
  answerCurrent,
  askedIds,
  correctedScore,
  createPlacement,
  currentItem,
  PlacementAnswer,
  PlacementState,
  placementResult,
  progress,
  sectionOutcome,
} from './placement-engine';

/** Deterministic RNG so shuffles are reproducible. */
function seeded(seed = 42) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/** 8 four-option questions per level, as the quick check draws them. */
const BANK: PlacementQuestion[] = CEFR_LEVELS.flatMap((level) =>
  Array.from({ length: 8 }, (_, i) => ({
    id: `${level}-${i}`,
    level,
    skill: (['grammar', 'vocabulary', 'grammar', 'reading'] as const)[i % 4],
    prompt: `${level} question ${i}`,
    options: ['right', 'w1', 'w2', 'w3'],
    answerIndex: 0,
    explanation: '',
  })),
);

/**
 * Plays an attempt. `plan[level]` is the sequence of answers given at that level, in order:
 * 'r' right, 'w' wrong, 'u' "I don't know". Missing answers default to wrong.
 */
function play(plan: Partial<Record<CefrLevel, string>>, bank = BANK): PlacementState {
  let state = createPlacement(bank, seeded());
  const given: Partial<Record<CefrLevel, number>> = {};
  let item = currentItem(state);
  while (item) {
    const { level, answerIndex, options } = item.question;
    const n = given[level] ?? 0;
    given[level] = n + 1;
    const code = plan[level]?.[n] ?? 'w';
    const answer: PlacementAnswer =
      code === 'r' ? answerIndex : code === 'u' ? null : (answerIndex + 1) % options.length;
    state = answerCurrent(state, answer);
    item = currentItem(state);
  }
  return state;
}

describe('placement engine', () => {
  it('corrects for guessing: wrong answers cost a third, "I don’t know" costs nothing', () => {
    const items = BANK.slice(0, 4).map((question) => ({ question }));
    const ids = items.map((i) => i.question.id);
    const answers = (codes: string) =>
      Object.fromEntries(ids.map((id, i) => [id, codes[i] === 'r' ? 0 : codes[i] === 'u' ? null : 1]));
    expect(correctedScore(items, answers('rrrr'))).toBe(100);
    expect(correctedScore(items, answers('rrru'))).toBe(75);
    expect(correctedScore(items, answers('rrrw'))).toBe(67);
    expect(correctedScore(items, answers('wwww'))).toBe(0);
    expect(sectionOutcome(65)).toBe('pass');
    expect(sectionOutcome(40)).toBe('weak');
    expect(sectionOutcome(39)).toBe('fail');
  });

  it('decides clear levels after 4 questions', () => {
    const state = play({ A1: 'rrrr', A2: 'rrrr', B1: 'rwww' });
    const r = placementResult(state);
    expect(r.level).toBe('A2');
    expect(r.sections.map((s) => s.total)).toEqual([4, 4, 4]);
    expect(r.sections.map((s) => s.extended)).toEqual([false, false, false]);
    expect(r.confidence).toBe('high');
  });

  it('asks 4 more questions when the first 4 are uncertain', () => {
    // A2: 3/4 → extended; 7/8 overall → pass.
    const passed = placementResult(play({ A1: 'rrrr', A2: 'rrrwrrrr', B1: 'wwww' }));
    expect(passed.sections[1]).toMatchObject({ level: 'A2', total: 8, extended: true, outcome: 'pass' });
    expect(passed.level).toBe('A2');

    // A2: 3/4 then 1/4 → 4 right, 4 wrong → corrected 33% → fail.
    const failed = placementResult(play({ A1: 'rrrr', A2: 'rrrwrwww' }));
    expect(failed.sections[1].outcome).toBe('fail');
    expect(failed.level).toBe('A1');
  });

  it('a lucky guess no longer passes a level', () => {
    // Old rule: 3/4 passed. Now 3 right + 1 wrong is uncertain; guessing the rest fails it.
    const r = placementResult(play({ A1: 'rrrr', A2: 'rrrwwwrw' }));
    expect(r.level).toBe('A1');
  });

  it('honest "I don’t know" answers are not penalised like wrong ones', () => {
    const unsure = placementResult(play({ A1: 'rrrr', A2: 'rrrurrru', B1: 'wwww' }));
    const wrong = placementResult(play({ A1: 'rrrr', A2: 'rrrwrrrw', B1: 'wwww' }));
    expect(unsure.sections[1].score).toBeGreaterThan(wrong.sections[1].score);
    expect(unsure.level).toBe('A2');
  });

  it('flags a borderline next level and lowers confidence', () => {
    // B1: 2 right, then 2 right + 4 unsure overall → 50% → weak; B2 fails.
    const r = placementResult(play({ A1: 'rrrr', A2: 'rrrr', B1: 'rruurruu', B2: 'wwww' }));
    expect(r.level).toBe('A2');
    expect(r.approaching).toBe('B1');
    expect(r.confidence).not.toBe('high');
  });

  it('stops after two borderline levels in a row', () => {
    const state = play({ A1: 'rrrr', A2: 'rruurruu', B1: 'rruurruu' });
    const r = placementResult(state);
    expect(state.finished).toBe(true);
    expect(r.sections).toHaveLength(3);
    expect(r.level).toBe('A1');
    expect(r.confidence).toBe('low');
  });

  it('a perfect attempt reaches C2 with 4 questions per level', () => {
    const r = placementResult(play({ A1: 'rrrr', A2: 'rrrr', B1: 'rrrr', B2: 'rrrr', C1: 'rrrr', C2: 'rrrr' }));
    expect(r.level).toBe('C2');
    expect(r.total).toBe(24);
    expect(r.confidence).toBe('high');
  });

  it('stops early for beginners and reports "below A1"', () => {
    const state = play({ A1: 'rwww' });
    expect(state.finished).toBe(true);
    expect(placementResult(state).level).toBeNull();
    expect(placementResult(state).total).toBe(4);
  });

  it('still works with a bank of only 4 questions per level', () => {
    const r = placementResult(play({ A1: 'rrrr', A2: 'rrrw', B1: 'wwww' }, EN_PLACEMENT));
    expect(r.sections[1]).toMatchObject({ total: 4, extended: false });
    expect(r.sections[1].outcome).toBe('pass'); // 67% after guessing correction
  });

  it('tracks progress, asked questions and skills', () => {
    let state = createPlacement(BANK, seeded());
    expect(progress(state)).toEqual({ answered: 0, max: 24 });
    state = answerCurrent(state, currentItem(state)!.question.answerIndex);
    expect(progress(state).answered).toBe(1);

    const done = play({ A1: 'rrrr', A2: 'rrrwrrrr', B1: 'wwww' });
    expect(askedIds(done)).toHaveLength(16);
    const r = placementResult(done);
    expect(Object.values(r.skills).reduce((n, s) => n + s.total, 0)).toBe(r.total);
  });

  it('shuffles option order but keeps the answer key intact', () => {
    const state = createPlacement(EN_PLACEMENT, seeded(7));
    for (const section of state.sections) {
      for (const { question, order } of section.items) {
        expect([...order].sort()).toEqual(question.options.map((_, i) => i));
      }
    }
    const firsts = state.sections.flatMap((s) => s.items.map((i) => i.order[0]));
    expect(firsts.some((i) => i !== 0)).toBe(true);
  });

  it('handles an empty bank', () => {
    const state = createPlacement([] as PlacementQuestion[]);
    expect(state.finished).toBe(true);
    expect(currentItem(state)).toBeNull();
  });
});
