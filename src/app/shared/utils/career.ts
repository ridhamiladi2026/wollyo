import { CEFR_LEVELS, CefrLevel } from '../models/language.model';
import { CvDocument, CvLanguageLevel } from '../models/cv.model';
import { Opportunity, OpportunityType, OPPORTUNITY_TYPE_LABELS } from '../models/opportunity.model';

/* ─────────────────────────── ATS checklist ─────────────────────────── */

export interface AtsCheck {
  id: string;
  label: string;
  ok: boolean;
  tip: string;
}

/** Simple, explainable checks that applicant tracking systems and recruiters care about. */
export function atsChecklist(cv: CvDocument): { checks: AtsCheck[]; score: number } {
  const bullets = cv.experience.flatMap((e) => e.bullets.split('\n').filter((b) => b.trim()));
  const checks: AtsCheck[] = [
    {
      id: 'contact',
      label: 'Name, email and phone',
      ok: !!(
        cv.basics.fullName.trim() &&
        /\S+@\S+\.\S+/.test(cv.basics.email) &&
        cv.basics.phone.trim()
      ),
      tip: 'Recruiters must be able to reach you: add your full name, email and phone.',
    },
    {
      id: 'title',
      label: 'A target job title',
      ok: cv.basics.title.trim().length >= 3,
      tip: 'Add the role you’re aiming for, e.g. “Data Analyst Intern”.',
    },
    {
      id: 'summary',
      label: 'A 2–4 sentence summary',
      ok: cv.summary.trim().length >= 120 && cv.summary.trim().length <= 700,
      tip: 'Write 120–700 characters on who you are, your strengths and your goal.',
    },
    {
      id: 'experience',
      label: 'At least one experience with achievements',
      ok: cv.experience.some((e) => e.role.trim() && e.bullets.trim()),
      tip: 'Add internships, jobs, volunteering or projects, with one achievement per line.',
    },
    {
      id: 'numbers',
      label: 'Measurable results',
      ok: bullets.some((b) => /\d/.test(b)),
      tip: 'Quantify at least one achievement (e.g. “cut preparation time by 30%”).',
    },
    {
      id: 'education',
      label: 'Education',
      ok: cv.education.some((e) => e.degree.trim() && e.school.trim()),
      tip: 'Add your degree and school.',
    },
    {
      id: 'skills',
      label: 'At least 6 skills',
      ok: cv.skills.length >= 6,
      tip: 'List tools and skills recruiters search for (software, methods, languages).',
    },
    {
      id: 'languages',
      label: 'Languages with CEFR levels',
      ok: cv.languages.length > 0 && cv.languages.every((l) => !!l.level),
      tip: 'Add your languages with a level (A1–C2). Take the level test to know yours.',
    },
  ];
  const score = Math.round((checks.filter((c) => c.ok).length / checks.length) * 100);
  return { checks, score };
}

/* ─────────────────────────── Job match ─────────────────────────── */

const STOP_WORDS = new Set(
  `about above after again against also among an and any are around as at be because been before
  being below between both but by can could did do does during each either for from further had has
  have having here how if in into is it its itself least less more most must no nor not of off on
  once only or other our out over own per same should so some such than that the their them then
  there these they this those through to too under until up upon very via was were what when where
  which while who whom why will with within without would you your yours year years least plus
  candidates candidate applicants applicant programme program required requirement experience level
  ability strong good great including include includes opportunity opportunities role team work
  working month months week weeks students student based full part people new one two three`
    .split(/\s+/)
    .filter(Boolean),
);

export interface MatchKeyword {
  keyword: string;
  matched: boolean;
  /** Tags weigh more than words taken from descriptions. */
  weight: number;
}

export interface LanguageCheck {
  language: string;
  required: CefrLevel | null;
  yours: CvLanguageLevel | null;
  status: 'ok' | 'below' | 'missing' | 'unknown';
}

export interface MatchResult {
  score: number;
  keywords: MatchKeyword[];
  languages: LanguageCheck[];
  suggestions: string[];
}

const LEVEL_RANK = (l: CvLanguageLevel | null): number =>
  l === 'Native' ? 6 : l ? CEFR_LEVELS.indexOf(l) : -1;

const contains = (haystack: string, needle: string) =>
  new RegExp(
    `(^|[^\\p{L}])${needle.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}($|[^\\p{L}])`,
    'iu',
  ).test(haystack);

/** Words worth matching from an opportunity: its tags first, then distinctive requirement words. */
export function opportunityKeywords(o: Opportunity): { keyword: string; weight: number }[] {
  const out = new Map<string, number>();
  for (const tag of o.tags) out.set(tag.toLowerCase(), 2);
  const text = [o.title, ...o.eligibility, o.summary].join(' ');
  for (const raw of text.split(/[^\p{L}\p{N}+#-]+/u)) {
    const word = raw.toLowerCase().replace(/^-+|-+$/g, '');
    if (word.length < 4 || STOP_WORDS.has(word) || /^\d+$/.test(word)) continue;
    if (!out.has(word)) out.set(word, 1);
  }
  return [...out].slice(0, 18).map(([keyword, weight]) => ({ keyword, weight }));
}

/** The CEFR level an opportunity asks for in a given language, if it says so. */
export function requiredLevel(o: Opportunity, language: string): CefrLevel | null {
  for (const line of o.eligibility) {
    if (!line.toLowerCase().includes(language.toLowerCase())) continue;
    const match = line.match(/\b(A1|A2|B1|B2|C1|C2)\b/);
    if (match) return match[1] as CefrLevel;
  }
  return null;
}

/** Compares a CV with an opportunity: keyword coverage, language levels and next steps. */
export function matchCv(cv: CvDocument, cvText: string, o: Opportunity): MatchResult {
  const keywords = opportunityKeywords(o).map(({ keyword, weight }) => ({
    keyword,
    weight,
    matched: contains(cvText, keyword),
  }));
  const total = keywords.reduce((n, k) => n + k.weight, 0);
  const got = keywords.filter((k) => k.matched).reduce((n, k) => n + k.weight, 0);

  const languages: LanguageCheck[] = o.languages.map((language) => {
    const required = requiredLevel(o, language);
    const entry = cv.languages.find((l) => l.name.trim().toLowerCase() === language.toLowerCase());
    const yours = entry?.level ?? null;
    let status: LanguageCheck['status'] = 'unknown';
    if (!entry) status = 'missing';
    else if (required) status = LEVEL_RANK(yours) >= LEVEL_RANK(required) ? 'ok' : 'below';
    else status = 'ok';
    return { language, required, yours, status };
  });

  // Keywords 70%, languages 30%.
  const keywordScore = total ? got / total : 1;
  const languageScore = languages.length
    ? languages.filter((l) => l.status === 'ok').length / languages.length
    : 1;
  const score = Math.round((keywordScore * 0.7 + languageScore * 0.3) * 100);

  const suggestions: string[] = [];
  const missingTags = keywords.filter((k) => !k.matched && k.weight > 1).map((k) => k.keyword);
  if (missingTags.length) {
    suggestions.push(
      `If they’re true for you, mention ${missingTags.slice(0, 4).join(', ')} in your skills or experience.`,
    );
  }
  for (const l of languages) {
    if (l.status === 'missing')
      suggestions.push(`Add ${l.language} to your languages with your CEFR level.`);
    if (l.status === 'below') {
      suggestions.push(
        `${l.language}: ${l.required} is required and your CV says ${l.yours}. Plan lessons before the deadline.`,
      );
    }
  }
  if (!cv.summary.trim())
    suggestions.push('Add a summary that names this type of role and your main strength.');
  if (score >= 75)
    suggestions.push('Strong match: tailor your first summary line to this programme and apply.');
  return { score, keywords, languages, suggestions };
}

/* ─────────────────────────── Interview prep ─────────────────────────── */

const COMMON_QUESTIONS = [
  'Tell us about yourself.',
  'Why are you interested in this opportunity?',
  'What is your greatest strength, and a weakness you are working on?',
  'Describe a challenge you faced and how you handled it.',
];

const TYPE_QUESTIONS: Record<OpportunityType, string[]> = {
  scholarship: [
    'How will this programme help your long-term goals?',
    'How will you contribute to your home community afterwards?',
    'Tell us about an academic project you are proud of.',
  ],
  internship: [
    'What do you hope to learn during this internship?',
    'Tell us about a time you worked in a team under a deadline.',
    'Which of our products or projects interests you most, and why?',
  ],
  job: [
    'Walk us through a project you shipped from start to finish.',
    'How do you prioritise when everything feels urgent?',
    'Where do you see yourself in two years?',
  ],
  fellowship: [
    'What impact do you want to have during the fellowship?',
    'Describe a time you led a change without formal authority.',
    'Which problem would you like to work on, and why?',
  ],
  exchange: [
    'How do you adapt to a new culture or environment?',
    'What will you share about your own culture?',
    'How will you handle homesickness or difficulties abroad?',
  ],
  volunteering: [
    'Why does this cause matter to you?',
    'How do you stay motivated on repetitive tasks?',
    'Tell us about a time you helped someone in a difficult situation.',
  ],
  training: [
    'How will you make time for the course alongside other commitments?',
    'What do you already know about this subject?',
    'What will you do with these skills afterwards?',
  ],
};

export function interviewQuestions(o: Opportunity): string[] {
  return [...COMMON_QUESTIONS, ...TYPE_QUESTIONS[o.type]];
}

export function questionsToAsk(o: Opportunity): string[] {
  const base = [
    'What does a typical week look like for someone in this programme or role?',
    'How will my progress be supported or evaluated?',
    'What do the most successful participants have in common?',
  ];
  if (o.funding === 'fully_funded' || o.funding === 'partially_funded') {
    base.push('Which costs are covered, and when are payments made?');
  }
  if (o.workMode !== 'onsite') base.push('How does the team collaborate when working remotely?');
  return base;
}

/* ─────────────────────────── Motivation letter ─────────────────────────── */

export type LetterLanguage = 'en' | 'fr';
export type LetterTone = 'formal' | 'warm';

/** Drafts a motivation letter from the CV and the opportunity. Always review and personalise it. */
export function draftLetter(
  cv: CvDocument,
  o: Opportunity,
  options: { language: LetterLanguage; tone: LetterTone; motivation?: string },
): string {
  const name =
    cv.basics.fullName.trim() || (options.language === 'fr' ? '[Votre nom]' : '[Your name]');
  const title = cv.basics.title.trim();
  const topSkills = cv.skills.slice(0, 3);
  const exp = cv.experience.find((e) => e.role.trim());
  const firstWin = exp?.bullets
    .split('\n')
    .find((b) => b.trim())
    ?.trim();
  const edu = cv.education.find((e) => e.degree.trim());
  const typeLabel = OPPORTUNITY_TYPE_LABELS[o.type].toLowerCase();
  const reason = options.motivation?.trim();

  if (options.language === 'fr') {
    const opening = options.tone === 'formal' ? 'Madame, Monsieur,' : 'Bonjour,';
    const closing =
      options.tone === 'formal'
        ? 'Je vous prie d’agréer, Madame, Monsieur, l’expression de mes salutations distinguées.'
        : 'Merci pour votre temps et votre attention. Au plaisir d’échanger avec vous.';
    return [
      opening,
      '',
      `Je souhaite vous présenter ma candidature pour « ${o.title} » proposé par ${o.organization}.${title ? ` Actuellement ${title.toLowerCase()},` : ''} je suis convaincu(e) que cette opportunité correspond à mon parcours et à mes objectifs.`,
      '',
      [
        edu ? `Titulaire de ${edu.degree} (${edu.school}),` : 'Au cours de mon parcours,',
        exp
          ? `j’ai notamment été ${exp.role} chez ${exp.company}${firstWin ? ` : ${firstWin.replace(/\.$/, '')}` : ''}.`
          : 'j’ai développé des compétences solides.',
        topSkills.length
          ? `Je maîtrise ${topSkills.join(', ')}, des atouts directement utiles pour ce programme.`
          : '',
      ]
        .filter(Boolean)
        .join(' '),
      '',
      reason ||
        `Ce qui m’attire particulièrement, c’est ${o.summary.charAt(0).toLowerCase() + o.summary.slice(1).replace(/\.$/, '')}. [Expliquez en une ou deux phrases ce que vous apporterez et ce que vous en retirerez.]`,
      '',
      'Je serais ravi(e) de vous exposer plus en détail ma motivation lors d’un entretien.',
      '',
      closing,
      '',
      name,
    ].join('\n');
  }

  const opening = options.tone === 'formal' ? 'Dear Selection Committee,' : 'Dear hiring team,';
  const closing = options.tone === 'formal' ? 'Yours faithfully,' : 'Kind regards,';
  return [
    opening,
    '',
    `I am writing to apply for the ${o.title} ${typeLabel === 'job' ? 'position' : typeLabel} at ${o.organization}.${title ? ` As a ${title.toLowerCase()},` : ''} I believe this opportunity is an excellent fit for my background and goals.`,
    '',
    [
      edu ? `I studied ${edu.degree} at ${edu.school},` : 'Throughout my studies and work,',
      exp
        ? `and most recently worked as ${exp.role} at ${exp.company}${firstWin ? `, where I ${firstWin.charAt(0).toLowerCase() + firstWin.slice(1).replace(/\.$/, '')}` : ''}.`
        : 'I have built solid, practical skills.',
      topSkills.length
        ? `My skills in ${topSkills.join(', ')} would let me contribute from day one.`
        : '',
    ]
      .filter(Boolean)
      .join(' '),
    '',
    reason ||
      `What attracts me most is that this programme offers ${o.summary.charAt(0).toLowerCase() + o.summary.slice(1).replace(/\.$/, '')}. [Add one or two sentences on what you will bring and what you hope to gain.]`,
    '',
    'I would welcome the opportunity to discuss my application in an interview. Thank you for your time and consideration.',
    '',
    closing,
    name,
  ].join('\n');
}
