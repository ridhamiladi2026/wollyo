import { inject, Injectable, signal } from '@angular/core';
import { environment } from '../../../../environments/environment';
import { SupabaseService } from '../../../core/supabase/supabase.client';
import type { CourseLanguage, CourseLevel } from '../../../shared/models';

/** One problem found in a text, located by character offsets. */
export interface WritingIssue {
  offset: number;
  length: number;
  message: string;
  replacements: string[];
  category: 'grammar' | 'spelling' | 'punctuation' | 'style';
  /** Short explanation shown in the list (AI corrections have one; checker rules use the message). */
  explanation?: string;
}

export interface AiFeedback {
  level: CourseLevel;
  rubric: { task: number; coherence: number; range: number; accuracy: number };
  issues: WritingIssue[];
  improved: string;
  strengths: string[];
  nextSteps: string[];
}

const LT_URL = 'https://api.languagetool.org/v2/check';
const LT_LANG: Record<CourseLanguage, string> = { en: 'en-GB', fr: 'fr', de: 'de-DE', es: 'es' };
const CONSENT_KEY = 'wollyo.writing.checkerConsent';

/**
 * Corrections for learner texts.
 *
 *  - Grammar and spelling checker: the public LanguageTool API (languagetool.org). The text is
 *    sent to their server, so it runs only after the learner agrees (remembered on this device).
 *    Free use is rate-limited (about 20 checks a minute, 20 KB per text).
 *  - Detailed AI feedback: the `writing-coach` Edge Function (Claude), only when enabled in the
 *    environment and the learner is signed in to a configured Supabase project.
 */
@Injectable({ providedIn: 'root' })
export class WritingChecker {
  private readonly supabase = inject(SupabaseService);

  readonly aiAvailable = environment.learning.aiWritingEvaluation && this.supabase.isConfigured;
  private readonly _consent = signal(readConsent());
  readonly consent = this._consent.asReadonly();

  setConsent(value: boolean) {
    this._consent.set(value);
    try {
      localStorage.setItem(CONSENT_KEY, value ? '1' : '0');
    } catch {
      // Not remembered: the learner is asked again next time.
    }
  }

  async check(language: CourseLanguage, text: string): Promise<WritingIssue[]> {
    if (!this._consent()) throw new Error('Allow the grammar checker first.');
    const body = new URLSearchParams({ text: text.slice(0, 18000), language: LT_LANG[language], level: 'picky' });
    const res = await fetch(LT_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body,
    });
    if (res.status === 429) throw new Error('Too many checks in a short time. Wait a minute and try again.');
    if (!res.ok) throw new Error('The grammar checker is not reachable right now.');
    const data = (await res.json()) as {
      matches: {
        offset: number;
        length: number;
        message: string;
        shortMessage?: string;
        replacements: { value: string }[];
        rule: { issueType?: string; category?: { id?: string } };
      }[];
    };
    return data.matches.map((m) => ({
      offset: m.offset,
      length: m.length,
      message: m.message,
      replacements: m.replacements.slice(0, 4).map((r) => r.value),
      category: categoryOf(m.rule.issueType, m.rule.category?.id),
    }));
  }

  /** Detailed feedback from the writing-coach Edge Function. `mode: 'hint'` asks for hints only. */
  /** One turn of the writing chat with the AI partner: corrections, better version and reply. */
  async aiChat(
    language: CourseLanguage,
    level: CourseLevel,
    topic: string,
    history: { role: 'partner' | 'learner'; text: string }[],
    text: string,
  ): Promise<ChatTurnFeedback> {
    const client = await this.supabase.client();
    if (!client || !this.aiAvailable) throw new Error('The AI partner is not enabled on this installation.');
    const { data, error } = await client.functions.invoke('writing-coach', {
      body: { mode: 'chat', language, level, topic, history: history.slice(-12), text },
    });
    if (error) throw error;
    return { issues: locate(text, data.corrections), better: String(data.better ?? text), reply: String(data.reply ?? '') };
  }

  async aiFeedback(
    language: CourseLanguage,
    level: CourseLevel,
    text: string,
    task: string | null,
  ): Promise<AiFeedback> {
    const client = await this.supabase.client();
    if (!client || !this.aiAvailable) throw new Error('AI feedback is not enabled on this installation.');
    const { data, error } = await client.functions.invoke('writing-coach', {
      body: { language, level, text, task },
    });
    if (error) throw error;
    const fb = data as Omit<AiFeedback, 'issues'> & {
      corrections: { original: string; correction: string; explanation: string; type: string }[];
    };
    return { ...fb, issues: locate(text, fb.corrections) };
  }
}

/** Locates quoted AI corrections in the text so they can be highlighted. */
function locate(text: string, corrections: { original: string; correction: string; explanation: string; type: string }[]): WritingIssue[] {
  const issues: WritingIssue[] = [];
  let from = 0;
  for (const c of corrections ?? []) {
    if (!c.original) continue;
    let at = text.indexOf(c.original, from);
    if (at < 0) at = text.indexOf(c.original);
    if (at < 0) continue;
    from = at + c.original.length;
    issues.push({
      offset: at,
      length: c.original.length,
      message: c.explanation,
      explanation: c.explanation,
      replacements: [c.correction],
      category: (['grammar', 'spelling', 'punctuation', 'style'] as const).find((k) => k === c.type) ?? 'grammar',
    });
  }
  return issues;
}

function categoryOf(issueType?: string, categoryId?: string): WritingIssue['category'] {
  if (issueType === 'misspelling' || categoryId === 'TYPOS') return 'spelling';
  if (categoryId === 'PUNCTUATION' || categoryId === 'TYPOGRAPHY' || issueType === 'typographical') return 'punctuation';
  if (issueType === 'style' || categoryId === 'STYLE' || categoryId === 'REDUNDANCY' || issueType === 'locale-violation') return 'style';
  return 'grammar';
}

function readConsent(): boolean {
  try {
    return localStorage.getItem(CONSENT_KEY) === '1';
  } catch {
    return false;
  }
}

/** Issues that count against accuracy (style suggestions don't). */
export const countsAsError = (i: WritingIssue) => i.category !== 'style';

/**
 * Applies the first suggestion of every grammar, spelling and punctuation issue (style
 * suggestions are left out, as they are optional). Overlapping issues are skipped.
 */
export function correctedVersion(text: string, issues: readonly WritingIssue[]): string {
  let out = text;
  let end = Infinity;
  const fixes = [...issues]
    .filter((i) => countsAsError(i) && i.replacements.length)
    .sort((a, b) => b.offset - a.offset);
  for (const i of fixes) {
    if (i.offset + i.length > end) continue;
    out = out.slice(0, i.offset) + i.replacements[0] + out.slice(i.offset + i.length);
    end = i.offset;
  }
  return out;
}

export interface ChatTurnFeedback {
  issues: WritingIssue[];
  /** Corrected and more natural version of the learner's message. */
  better: string;
  /** The partner's answer, including the next question. */
  reply: string;
}
