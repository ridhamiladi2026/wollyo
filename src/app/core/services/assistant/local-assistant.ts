import {
  DEFAULT_OPPORTUNITY_FILTERS,
  FundingType,
  Language,
  Opportunity,
  OpportunityFilters,
  OpportunityType,
  WorkMode,
} from '../../../shared/models';
import { describeDeadline } from '../../../shared/pipes/deadline.pipe';
import { daysUntil, filterOpportunities } from '../../../shared/utils/opportunity-filters';

/**
 * Demo-mode assistant used when Claude is not connected. It answers from the catalogue with
 * simple keyword matching, so the chat works end to end before the backend exists.
 * Replies use the same `[label](/path)` link format as the Claude-backed assistant.
 */

const TYPE_WORDS: [RegExp, OpportunityType][] = [
  [/\bscholarships?\b|\bmasters?\b|\bphd\b|\bstud(y|ies)\b/, 'scholarship'],
  [/\binternships?\b|\bintern\b/, 'internship'],
  [/\bjobs?\b|\broles?\b|\bwork\b|\bemployment\b/, 'job'],
  [/\bfellowships?\b/, 'fellowship'],
  [/\bexchanges?\b/, 'exchange'],
  [/\bvolunteer(ing)?\b/, 'volunteering'],
  [/\btraining\b|\bbootcamps?\b|\bcourses?\b|\bsummer school\b/, 'training'],
];

const STOP_WORDS = new Set(
  'a an and any are can could do does for find from get give have help how i in is it me my of on or please show some something that the there to what where which with would you your want looking opportunity opportunities need open'.split(
    ' ',
  ),
);

export interface AssistantContext {
  opportunities: readonly Opportunity[];
  languages: readonly Language[];
  today?: Date;
}

const link = (o: Opportunity) => `[${o.title}](/opportunities/${o.slug})`;

function listOpportunities(items: readonly Opportunity[], today: Date): string {
  return items
    .slice(0, 3)
    .map(
      (o) =>
        `• ${link(o)} · ${o.city ? o.city + ', ' : ''}${o.country} · ${describeDeadline(o.deadline, today).label}`,
    )
    .join('\n');
}

export function localAssistantReply(question: string, ctx: AssistantContext): string {
  const q = question.toLowerCase().trim();
  const today = ctx.today ?? new Date();

  if (!q || /^(hi|hello|hey|salut|bonjour|hola|مرحبا|good (morning|evening))\b/.test(q)) {
    return 'Hi! I’m the WOLLYO assistant. I can find scholarships, internships and jobs, show what’s closing soon, or help you pick a language to learn. What are you looking for?';
  }

  if (/\b(cv|resume|résumé|motivation|cover letter|interview)\b/.test(q)) {
    return 'Good applications lead with outcomes, state language levels using CEFR (e.g. “French B2”), and tailor the motivation letter to the programme’s mission. Our guides cover CVs, motivation letters and interview prep: [Career resources](/career-resources).';
  }

  if (/\b(sign ?up|account|log ?in|register|save|track)\b/.test(q)) {
    return 'Create a free account to save opportunities, track deadlines and follow your language progress: [Create account](/auth/sign-up). You can also tap the bookmark on any opportunity to save it.';
  }

  // Word boundaries so "Germany" doesn't count as the language "German".
  const languageWord = (l: Language) => new RegExp(`\\b${l.name.toLowerCase()}\\b`);
  const mentionedLanguage = ctx.languages.find((l) => languageWord(l).test(q));
  if (/\b(learn|language|languages|cefr|level|a1|a2|b1|b2|c1|c2|quiz|speak)\b/.test(q)) {
    const names = ctx.languages.map((l) => l.name).join(', ');
    const extra = mentionedLanguage
      ? ` ${mentionedLanguage.name} is available from ${mentionedLanguage.levelsAvailable[0]} to ${mentionedLanguage.levelsAvailable.at(-1)}. [Opportunities in ${mentionedLanguage.name}](/opportunities?lang=${encodeURIComponent(mentionedLanguage.name)})`
      : '';
    return `You can learn ${names} on WOLLYO with short daily lessons mapped to CEFR levels. Most scholarships ask for B2. Take the adaptive level test (A1–C2) on [Languages](/languages).${extra}`;
  }

  if (/\b(deadlines?|clos(e|es|ing)|soon|urgent|this (week|month)|next \d+ days)\b/.test(q)) {
    const soon = ctx.opportunities
      .filter((o) => {
        const d = daysUntil(o.deadline, today);
        return d !== null && d >= 0 && d <= 30;
      })
      .sort((a, b) => (a.deadline ?? '').localeCompare(b.deadline ?? ''));
    return soon.length
      ? `These close in the next 30 days:\n${listOpportunities(soon, today)}\n\nSee all: [Closing soon](/opportunities?closing=30)`
      : 'Nothing closes in the next 30 days. [Browse all opportunities](/opportunities)';
  }

  // Search: map words to filters, keep the rest as free-text terms.
  const filters: OpportunityFilters = { ...DEFAULT_OPPORTUNITY_FILTERS };
  let rest = q;
  for (const [pattern, type] of TYPE_WORDS) {
    if (pattern.test(rest)) {
      filters.types = [...filters.types, type];
      rest = rest.replace(pattern, ' ');
    }
  }
  const modes: [RegExp, WorkMode][] = [
    [/\bremote(ly)?\b|\bonline\b/, 'remote'],
    [/\bhybrid\b/, 'hybrid'],
  ];
  for (const [pattern, mode] of modes) {
    if (pattern.test(rest)) {
      filters.workMode = mode;
      rest = rest.replace(pattern, ' ');
    }
  }
  const funding: [RegExp, FundingType][] = [
    [/\bfully funded\b|\bfree\b/, 'fully_funded'],
    [/\bpaid\b|\bsalary\b|\bstipend\b/, 'paid'],
  ];
  for (const [pattern, value] of funding) {
    if (pattern.test(rest)) {
      filters.funding = value;
      rest = rest.replace(pattern, ' ');
    }
  }
  const country = [...new Set(ctx.opportunities.map((o) => o.country))].find((c) =>
    rest.includes(c.toLowerCase()),
  );
  if (country) {
    filters.country = country;
    rest = rest.replace(country.toLowerCase(), ' ');
  }
  if (mentionedLanguage) {
    filters.language = mentionedLanguage.name;
    rest = rest.replace(languageWord(mentionedLanguage), ' ');
  }
  filters.query = rest
    .replace(/[^\p{L}\p{N}\s-]/gu, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 2 && !STOP_WORDS.has(w))
    .join(' ');

  let results = filterOpportunities(ctx.opportunities, filters, today);
  // If free-text terms were too strict, retry with just the structured filters (if any).
  const hasStructuredFilters =
    filters.types.length > 0 ||
    !!(filters.country || filters.workMode || filters.funding || filters.language);
  if (!results.length && filters.query && hasStructuredFilters) {
    results = filterOpportunities(ctx.opportunities, { ...filters, query: '' }, today);
  }

  if (!results.length) {
    return 'I couldn’t find a match for that. Try a broader search, like “remote internships” or “scholarships in Germany”, or [browse all opportunities](/opportunities).';
  }

  const params = new URLSearchParams();
  if (filters.types.length) params.set('type', filters.types.join(','));
  if (filters.country) params.set('country', filters.country);
  if (filters.workMode) params.set('mode', filters.workMode);
  if (filters.funding) params.set('funding', filters.funding);
  if (filters.language) params.set('lang', filters.language);
  const more =
    results.length > 3
      ? `\n\n[See all ${results.length} results](/opportunities${params.size ? '?' + params : ''})`
      : '';
  return `Here’s what I found:\n${listOpportunities(results, today)}${more}`;
}
