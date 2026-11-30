import { EN_PLACEMENT } from '../data/placement/en';
import { EN_EXAM_EXTRA } from '../data/placement/en-exam';
import { ExamItem, ExamResponse } from '../models/exam.model';
import { CefrLevel } from '../models/language.model';
import {
  buildExam,
  drawItems,
  estimateLevel,
  isCorrect,
  normalizeAnswer,
  QUICK_BLUEPRINT,
  scoreExam,
} from './exam-engine';

const BANK: ExamItem[] = [
  ...EN_PLACEMENT.map((q) => ({ ...q, kind: 'choice' as const })),
  ...EN_EXAM_EXTRA,
];

function seeded(seed = 3) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/** The correct response for any item. */
function rightAnswer(item: ExamItem): ExamResponse {
  if (item.kind === 'choice') return item.answerIndex;
  if (item.kind === 'order') return item.words.map((_, i) => i);
  return item.answers[0];
}

/** Answers `perLevel[level]` items correctly at each level, leaves the rest unanswered. */
function responses(perLevel: Partial<Record<CefrLevel, number>>, listening = true) {
  const paper = buildExam(BANK, { listening, rng: seeded() });
  const out: Record<string, ExamResponse> = {};
  const used: Partial<Record<CefrLevel, number>> = {};
  for (const { item } of paper.items) {
    const n = used[item.level] ?? 0;
    if (n < (perLevel[item.level] ?? 0)) out[item.id] = rightAnswer(item);
    used[item.level] = n + 1;
  }
  return { paper, out };
}

describe('exam engine', () => {
  it('builds a 42-question paper in four parts, easy to hard within each part', () => {
    const paper = buildExam(BANK, { listening: true, rng: seeded() });
    expect(paper.items).toHaveLength(42);
    expect(paper.parts.map((p) => p.part.id)).toEqual(['use', 'reading', 'listening', 'writing']);
    for (const { first, last } of paper.parts) {
      const levels = paper.items.slice(first - 1, last).map((i) => i.item.level);
      expect([...levels].sort()).toEqual(levels);
    }
    expect(paper.items.map((i) => i.number)).toEqual(Array.from({ length: 42 }, (_, i) => i + 1));
  });

  it('drops the listening part when audio is unavailable', () => {
    const paper = buildExam(BANK, { listening: false, rng: seeded() });
    expect(paper.items).toHaveLength(36);
    expect(paper.items.some((i) => i.item.skill === 'listening')).toBe(false);
  });

  it('marks typed answers leniently on case/spacing but strictly on spelling and accents', () => {
    const gap: ExamItem = {
      kind: 'gap',
      id: 'g',
      level: 'A2',
      skill: 'writing',
      prompt: '',
      explanation: '',
      sentence: '',
      answers: ['comí'],
    };
    expect(isCorrect(gap, '  Comí ')).toBe(true);
    expect(isCorrect(gap, 'comi')).toBe(false);
    expect(normalizeAnswer('don’t  go.')).toBe("don't go");
    expect(normalizeAnswer('ذَهَبْتُ')).toBe('ذهبت');
  });

  it('marks sentence building, accepting listed alternatives only', () => {
    const item = EN_EXAM_EXTRA.find((i) => i.id === 'en-x-c1-w')!;
    if (item.kind !== 'order') throw new Error('expected an order item');
    const indexOf = (sentence: string) => sentence.split(' ').map((w) => item.words.indexOf(w));
    expect(
      isCorrect(
        item,
        item.words.map((_, i) => i),
      ),
    ).toBe(true);
    expect(isCorrect(item, indexOf('I have Rarely seen such a convincing argument'))).toBe(true);
    expect(isCorrect(item, indexOf('Rarely I have seen such a convincing argument'))).toBe(false);
    expect(isCorrect(item, [0, 1])).toBe(false); // incomplete
  });

  it('a perfect paper scores 100 and C2', () => {
    const { paper } = responses({});
    const all = Object.fromEntries(paper.items.map(({ item }) => [item.id, rightAnswer(item)]));
    const result = scoreExam(paper, all);
    expect(result.score).toBe(100);
    expect(result.level).toBe('C2');
  });

  it('an empty paper is below A1 with a score of 0', () => {
    const { paper, out } = responses({});
    const result = scoreExam(paper, out);
    expect(result.level).toBeNull();
    expect(result.score).toBe(0);
    expect(result.answered).toBe(0);
  });

  it('estimates a typical intermediate profile', () => {
    const { paper, out } = responses({ A1: 7, A2: 6, B1: 5, B2: 3, C1: 1, C2: 0 });
    const result = scoreExam(paper, out);
    expect(result.level).toBe('B1');
    expect(result.approaching).toBe('B2');
    expect(result.levels.find((l) => l.level === 'B1')).toEqual({
      level: 'B1',
      correct: 5,
      total: 7,
    });
  });

  it('tolerates one weak level below a stronger one, but not two', () => {
    const lv = (level: CefrLevel, correct: number) => ({ level, correct, total: 7 });
    expect(estimateLevel([lv('A1', 7), lv('A2', 3), lv('B1', 5), lv('B2', 1)]).level).toBe('B1');
    expect(estimateLevel([lv('A1', 7), lv('A2', 3), lv('B1', 3), lv('B2', 6)]).level).toBe('A1');
  });

  it('reports scores per skill, covering every item', () => {
    const { paper, out } = responses({ A1: 7, A2: 7 });
    const result = scoreExam(paper, out);
    const total = Object.values(result.skills).reduce((n, s) => n + s!.total, 0);
    expect(total).toBe(42);
    expect(Object.keys(result.skills).sort()).toEqual([
      'grammar',
      'listening',
      'reading',
      'vocabulary',
      'writing',
    ]);
  });

  it('shuffles answer options and word tiles without losing the answer key', () => {
    const paper = buildExam(BANK, { listening: true, rng: seeded(11) });
    const choices = paper.items.filter((p) => p.item.kind === 'choice');
    // The correct option (authored first) must not always be displayed first.
    expect(choices.some((p) => p.order[0] !== 0)).toBe(true);
    for (const p of paper.items) {
      const size =
        p.item.kind === 'choice'
          ? p.item.options.length
          : p.item.kind === 'order'
            ? p.item.words.length
            : 0;
      expect([...p.order].sort((a, b) => a - b)).toEqual(Array.from({ length: size }, (_, i) => i));
    }
    // Word tiles are not shown in the solution order.
    const tiles = paper.items.filter((p) => p.item.kind === 'order');
    expect(tiles.every((p) => p.order.every((v, i) => v === i))).toBe(false);
  });

  describe('drawing papers from a pool', () => {
    // Full English pool: placement + extras + second set (84 items).
    let pool: ExamItem[] = [];
    beforeAll(async () => {
      const { loadExamBank } = await import('../data/placement');
      pool = await loadExamBank('en');
    });

    it('draws a balanced 42-item paper: 2 grammar, 2 vocabulary, 1 reading, 1 listening, 1 writing per level', () => {
      const paper = buildExam(pool, { listening: true, rng: seeded(5) });
      expect(paper.items).toHaveLength(42);
      for (const level of ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'] as const) {
        const at = paper.items.filter((p) => p.item.level === level).map((p) => p.item.skill);
        expect(at).toHaveLength(7);
        for (const skill of ['reading', 'listening', 'writing'] as const) {
          expect(at.filter((s) => s === skill)).toHaveLength(1);
        }
        expect(at.filter((s) => s === 'grammar' || s === 'vocabulary')).toHaveLength(4);
      }
    });

    it('gives completely different questions on the next attempt', () => {
      const first = buildExam(pool, { listening: true, rng: seeded(1) });
      const firstIds = new Set(first.items.map((p) => p.item.id));
      const second = buildExam(pool, { listening: true, rng: seeded(2), avoid: firstIds });
      expect(second.items).toHaveLength(42);
      expect(second.items.filter((p) => firstIds.has(p.item.id))).toHaveLength(0);
    });

    it('still builds a full paper once every question has been seen', () => {
      const everything = new Set(pool.map((i) => i.id));
      expect(
        buildExam(pool, { listening: true, rng: seeded(3), avoid: everything }).items,
      ).toHaveLength(42);
    });

    it('draws up to 8 quick-check items per level and rotates the ones asked last time', () => {
      const first = drawItems(pool, QUICK_BLUEPRINT, { rng: seeded(4) });
      expect(first).toHaveLength(48);
      expect(first.every((i) => i.kind === 'choice' && !('audio' in i && i.audio))).toBe(true);
      // Typically only the first 4 of each level are asked: those are avoided next time.
      const stageOne = (items: typeof first) =>
        ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'].flatMap((l) => items.filter((i) => i.level === l).slice(0, 4));
      const asked = new Set(stageOne(first).map((i) => i.id));
      const second = drawItems(pool, QUICK_BLUEPRINT, { rng: seeded(6), avoid: asked });
      expect(second).toHaveLength(48);
      expect(stageOne(second).filter((i) => asked.has(i.id))).toHaveLength(0);
    });
  });
});
