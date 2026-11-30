import type { CourseLanguage, CourseLevel } from '../../../shared/models';
import { COURSE_LEVELS } from '../../../shared/models';

/**
 * Indicative CEFR level of a text, from features that can be measured reliably:
 *   - sentence length (longer, more complex sentences come with higher levels),
 *   - vocabulary variety (moving-average type/token ratio over 40-word windows),
 *   - linking words (each level adds more sophisticated connectors),
 *   - accuracy (grammar and spelling issues per 100 words), when a checker was used.
 * It is an ESTIMATE that helps learners see what to work on. It doesn't judge content, task
 * achievement or appropriacy, so it never replaces a rubric evaluation and is never used to
 * pass an exam.
 */

export interface WritingMetrics {
  words: number;
  sentences: number;
  avgSentenceLength: number;
  /** 0–1 */
  variety: number;
  /** Connectors found, with the level they are typical of. */
  connectors: { text: string; level: CourseLevel }[];
  /** Issues per 100 words, or null when no checker ran. */
  errorRate: number | null;
}

export type Dimension = 'complexity' | 'variety' | 'linking' | 'accuracy';

export interface LevelEstimate {
  level: CourseLevel | null;
  /** Too short to estimate. */
  tooShort: boolean;
  dimensions: { key: Dimension; label: string; level: CourseLevel; detail: string; tip: string | null }[];
  metrics: WritingMetrics;
}

export const MIN_WORDS_FOR_LEVEL = 40;

/** Typical connectors per level (A2 = simple linking; C1 = formal, nuanced). */
const CONNECTORS: Record<CourseLanguage, Partial<Record<CourseLevel, string[]>>> = {
  en: {
    A2: ['and', 'but', 'because', 'so', 'then', 'or'],
    B1: ['however', 'although', 'while', 'first', 'firstly', 'finally', 'for example', 'in my opinion', 'also', 'when', 'if'],
    B2: ['moreover', 'furthermore', 'nevertheless', 'whereas', 'on the other hand', 'as a result', 'therefore', 'despite', 'in addition', 'even though'],
    C1: ['notwithstanding', 'consequently', 'albeit', 'insofar as', 'hence', 'thereby', 'in light of', 'by contrast', 'nonetheless', 'to a certain extent'],
  },
  fr: {
    A2: ['et', 'mais', 'parce que', 'donc', 'puis', 'ou'],
    B1: ['cependant', 'pourtant', "d'abord", 'ensuite', 'enfin', 'par exemple', 'à mon avis', 'alors que', 'quand', 'si'],
    B2: ['de plus', 'en outre', 'néanmoins', 'tandis que', 'par conséquent', 'malgré', 'bien que', "d'une part", "d'autre part", 'afin de'],
    C1: ['toutefois', 'en revanche', 'dès lors', 'quoique', 'a fortiori', "en l'occurrence", 'nonobstant', 'force est de constater', 'en somme', 'certes'],
  },
  de: {
    A2: ['und', 'aber', 'weil', 'dann', 'oder', 'denn'],
    B1: ['deshalb', 'trotzdem', 'obwohl', 'zuerst', 'danach', 'zum beispiel', 'meiner meinung nach', 'dass', 'wenn', 'als'],
    B2: ['außerdem', 'dennoch', 'während', 'folglich', 'einerseits', 'andererseits', 'im gegensatz dazu', 'darüber hinaus', 'sodass', 'damit'],
    C1: ['demzufolge', 'wohingegen', 'nichtsdestotrotz', 'infolgedessen', 'insofern', 'zumal', 'hingegen', 'somit', 'gleichwohl', 'mithin'],
  },
  es: {
    A2: ['y', 'pero', 'porque', 'entonces', 'luego', 'o'],
    B1: ['sin embargo', 'aunque', 'primero', 'después', 'por ejemplo', 'en mi opinión', 'también', 'mientras', 'cuando', 'si'],
    B2: ['además', 'no obstante', 'por lo tanto', 'a pesar de', 'por un lado', 'por otro lado', 'en cambio', 'sino que', 'de modo que', 'para que'],
    C1: ['por consiguiente', 'si bien', 'asimismo', 'cabe destacar', 'en cuanto a', 'puesto que', 'dado que', 'en definitiva', 'de ahí que', 'con todo'],
  },
};

const lvl = (i: number): CourseLevel => COURSE_LEVELS[Math.max(0, Math.min(4, i))];
const idx = (l: CourseLevel) => COURSE_LEVELS.indexOf(l);

export function words(text: string): string[] {
  return (text.toLowerCase().match(/[\p{L}\p{N}]+(?:['’-][\p{L}\p{N}]+)*/gu) ?? []);
}

export function sentences(text: string): string[] {
  return text
    .split(/(?<=[.!?…])\s+|\n+/u)
    .map((s) => s.trim())
    .filter((s) => /[\p{L}]/u.test(s));
}

/** Moving-average type/token ratio: stable across text lengths, unlike plain TTR. */
export function variety(tokens: string[], window = 40): number {
  if (tokens.length === 0) return 0;
  if (tokens.length <= window) return new Set(tokens).size / tokens.length;
  let sum = 0;
  let n = 0;
  for (let i = 0; i + window <= tokens.length; i++) {
    sum += new Set(tokens.slice(i, i + window)).size / window;
    n++;
  }
  return sum / n;
}

export function findConnectors(language: CourseLanguage, text: string): { text: string; level: CourseLevel }[] {
  const haystack = ` ${words(text).join(' ')} `;
  const found: { text: string; level: CourseLevel }[] = [];
  for (const [level, list] of Object.entries(CONNECTORS[language]) as [CourseLevel, string[]][]) {
    for (const c of list) {
      const needle = ` ${words(c).join(' ')} `;
      if (haystack.includes(needle)) found.push({ text: c, level });
    }
  }
  return found;
}

export function measure(language: CourseLanguage, text: string, issues: number | null): WritingMetrics {
  const tokens = words(text);
  const sents = sentences(text);
  return {
    words: tokens.length,
    sentences: sents.length,
    avgSentenceLength: sents.length ? tokens.length / sents.length : 0,
    variety: variety(tokens),
    connectors: findConnectors(language, text),
    errorRate: issues === null || !tokens.length ? null : (issues / tokens.length) * 100,
  };
}

export function estimateLevel(language: CourseLanguage, text: string, issues: number | null): LevelEstimate {
  const m = measure(language, text, issues);
  const dims: LevelEstimate['dimensions'] = [];

  const len = m.avgSentenceLength;
  const complexity = lvl(len < 8 ? 0 : len < 11 ? 1 : len < 15 ? 2 : len < 19 ? 3 : 4);
  dims.push({
    key: 'complexity',
    label: 'Sentence complexity',
    level: complexity,
    detail: `${len.toFixed(1)} words per sentence on average`,
    tip: idx(complexity) < 3 ? 'Join short sentences with linking words and relative clauses (who, which, that…).' : null,
  });

  const v = m.variety;
  const varietyLevel = lvl(v < 0.55 ? 0 : v < 0.62 ? 1 : v < 0.68 ? 2 : v < 0.74 ? 3 : 4);
  dims.push({
    key: 'variety',
    label: 'Vocabulary variety',
    level: varietyLevel,
    detail: `${Math.round(v * 100)}% different words in each stretch of text`,
    tip: idx(varietyLevel) < 3 ? 'Avoid repeating the same words: use synonyms and more precise nouns and verbs.' : null,
  });

  const best = m.connectors.reduce((b, c) => Math.max(b, idx(c.level)), 0);
  const linking = lvl(m.connectors.length === 0 ? 0 : best);
  dims.push({
    key: 'linking',
    label: 'Linking words',
    level: linking,
    detail: m.connectors.length ? m.connectors.map((c) => c.text).join(', ') : 'none found',
    tip: idx(linking) < 4 ? `Try connectors typical of ${lvl(idx(linking) + 1)}: ${(CONNECTORS[language][lvl(idx(linking) + 1)] ?? []).slice(0, 4).join(', ')}.` : null,
  });

  let accuracy: CourseLevel | null = null;
  if (m.errorRate !== null) {
    const e = m.errorRate;
    accuracy = lvl(e > 12 ? 0 : e > 8 ? 1 : e > 5 ? 2 : e > 2.5 ? 3 : 4);
    dims.push({
      key: 'accuracy',
      label: 'Accuracy',
      level: accuracy,
      detail: `${e.toFixed(1)} issues per 100 words`,
      tip: idx(accuracy) < 3 ? 'Review the highlighted mistakes: accuracy limits your level the most.' : null,
    });
  }

  const tooShort = m.words < MIN_WORDS_FOR_LEVEL;
  if (tooShort) return { level: null, tooShort, dimensions: dims, metrics: m };

  // Range sets the level: the middle value of complexity, variety and linking, so a single
  // outlier (short texts always look varied) can't inflate it. Accuracy can only lower it:
  // the result is at most one level above the accuracy level.
  const range = dims
    .filter((d) => d.key !== 'accuracy')
    .map((d) => idx(d.level))
    .sort((a, b) => a - b);
  const avg = range[Math.floor(range.length / 2)];
  const capped = accuracy === null ? avg : Math.min(avg, idx(accuracy) + 1);
  return { level: lvl(capped), tooShort, dimensions: dims, metrics: m };
}
