import {
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  inject,
  linkedSignal,
  OnDestroy,
  signal,
  viewChild,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { SpeechService } from '../../../core/services/speech.service';
import { Flag } from '../../../shared/components/flag/flag';
import { Icon } from '../../../shared/components/icon/icon';
import type { CourseLanguage, CourseLevel } from '../../../shared/models';
import { COURSE_LANGUAGES, COURSE_LEVELS } from '../../../shared/models';
import { ActivityTracker } from '../services/activity-tracker';
import { LearningService } from '../services/learning.service';
import { CHAT_TOPICS, CLOSING, REACTIONS, type ChatTopic } from '../writing/chat-topics';
import { CorrectedText } from '../writing/corrected-text';
import { estimateLevel, words, type LevelEstimate } from '../writing/writing-analysis';
import { correctedVersion, countsAsError, WritingChecker, type WritingIssue } from '../writing/writing-checker';
import { languageName } from './shared';

interface ChatMessage {
  role: 'partner' | 'learner';
  text: string;
  issues?: WritingIssue[];
  /** Corrected / more natural version (null when no correction ran). */
  better?: string | null;
  checked?: boolean;
}

interface SavedChat {
  language: CourseLanguage;
  level: CourseLevel;
  topicId: string;
  messages: ChatMessage[];
  question: number;
  done: boolean;
}

const STORAGE_KEY = 'wollyo.writing.chat';
const RECOGNITION_LANG: Record<CourseLanguage, string> = { en: 'en-GB', fr: 'fr-FR', de: 'de-DE', es: 'es-ES' };

/**
 * Writing practice as a conversation: the partner asks questions on a topic, every reply is
 * corrected (mistakes highlighted with explanations) and rewritten in a better version, and
 * the conversation continues. With the AI partner enabled, replies and better versions come
 * from Claude; otherwise corrections come from LanguageTool and questions follow the topic.
 */
@Component({
  selector: 'app-writing-chat',
  imports: [RouterLink, Icon, Flag, CorrectedText],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [ActivityTracker],
  template: `
    <header class="flex flex-wrap items-end gap-3">
      <div class="flex-1">
        <p class="eyebrow">Writing practice</p>
        <h1 class="mt-1 text-2xl font-semibold tracking-tight">Write, get corrected, keep talking</h1>
        <p class="mt-1 text-sm text-mist-400">Pick a topic and answer the questions. Every message is corrected and rewritten in a better version.</p>
      </div>
      <label class="flex items-center gap-2 text-sm text-mist-400">
        Language
        <select class="field-input w-auto min-w-32 py-1.5" aria-label="Language" [disabled]="!!topic()" (change)="setLanguage($any($event.target).value)">
          @for (l of languages; track l) { <option [value]="l" [selected]="l === language()">{{ name(l) }}</option> }
        </select>
      </label>
      <label class="flex items-center gap-2 text-sm text-mist-400">
        Level
        <select class="field-input w-auto min-w-20 py-1.5" aria-label="Level" [disabled]="!!topic()" (change)="level.set($any($event.target).value)">
          @for (l of levels; track l) { <option [value]="l" [selected]="l === level()">{{ l }}</option> }
        </select>
      </label>
    </header>

    @if (!topic()) {
      <!-- Topic picker -->
      <ul class="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        @for (t of topics; track t.id) {
          <li>
            <button type="button" class="surface-interactive flex h-full w-full flex-col p-5 text-left" (click)="start(t)"
              [class.border-aurora-400]="t.level === level()">
              <span class="flex items-center justify-between">
                <app-icon [name]="t.icon" [size]="22" class="text-aurora-300" />
                <span class="chip">{{ t.level }}</span>
              </span>
              <span class="mt-3 font-semibold text-white">{{ t.title }}</span>
              <span class="mt-1 text-xs text-mist-400" [attr.lang]="language()">{{ t.questions[language()][0] }}</span>
            </button>
          </li>
        }
      </ul>
      <p class="mt-4 text-xs text-mist-500">Topics at your level are highlighted. You can choose any topic.</p>
      @if (history().length) {
        <h2 class="mt-8 font-sans text-base font-semibold">Recent conversations</h2>
        <ul class="mt-3 space-y-2 text-sm">
          @for (h of history(); track h.id) {
            <li class="flex items-center gap-3"><app-flag [language]="h.language" [width]="18" /><span class="flex-1 text-mist-200">{{ h.title }}</span>
              <span class="text-xs text-mist-500">{{ h.issues }} mistakes</span><strong class="w-8 text-right text-white">{{ h.aiLevel ?? h.indicativeLevel ?? '–' }}</strong></li>
          }
        </ul>
      }
    } @else {
      @let t = topic()!;
      <div class="mt-6 flex flex-wrap items-center gap-3">
        <app-flag [language]="language()" [width]="24" />
        <p class="flex-1 font-semibold text-white">{{ t.title }} <span class="text-sm font-normal text-mist-400">· {{ mode() === 'ai' ? 'AI partner' : 'Question ' + Math.min(question() + 1, t.questions[language()].length) + ' of ' + t.questions[language()].length }}</span></p>
        @if (!done()) { <button type="button" class="btn-secondary btn-sm" (click)="finish()">End and see my summary</button> }
        <button type="button" class="btn-ghost btn-sm" (click)="reset()">New topic</button>
      </div>

      @if (mode() === 'none') {
        <div class="mt-4 rounded-xl border border-white/10 bg-white/[0.03] p-4 text-sm">
          <p class="text-mist-200">Corrections use <strong class="text-white">LanguageTool</strong> (languagetool.org): each message you send is checked on their server.</p>
          <button type="button" class="btn-primary btn-sm mt-3" (click)="checker.setConsent(true)">Allow corrections</button>
          <span class="ml-2 text-xs text-mist-500">Without it you can still chat, but nothing is corrected.</span>
        </div>
      }

      <!-- Conversation -->
      <ol class="mt-5 space-y-4" aria-live="polite">
        @for (m of messages(); track $index) {
          @if (m.role === 'partner') {
            <li class="flex max-w-[85%] gap-2">
              <span class="grid size-8 shrink-0 place-items-center rounded-full bg-aurora-400/15 text-aurora-300"><app-icon name="message" [size]="16" /></span>
              <div class="rounded-2xl rounded-tl-sm bg-white/[0.05] px-4 py-3">
                <p class="text-mist-100" [attr.lang]="language()">{{ m.text }}</p>
                <button type="button" class="mt-1 text-xs text-mist-500 hover:text-aurora-300" (click)="say(m.text)"><app-icon name="volume" [size]="12" /> Listen</button>
              </div>
            </li>
          } @else {
            <li class="ml-auto max-w-[92%] sm:max-w-[85%]">
              <div class="rounded-2xl rounded-tr-sm border border-white/10 bg-ink-850 p-4">
                @if (m.issues?.length) {
                  <app-corrected-text [text]="m.text" [issues]="m.issues!" [language]="language()" [compact]="true" [readonly]="true" />
                } @else {
                  <p class="whitespace-pre-wrap text-mist-100" [attr.lang]="language()">{{ m.text }}</p>
                  @if (m.checked) { <p class="mt-2 flex items-center gap-1 text-xs text-aurora-300"><app-icon name="check" [size]="12" /> No mistakes found</p> }
                }
                @if (m.better && m.better.trim() !== m.text.trim()) {
                  <div class="mt-3 rounded-xl border border-aurora-400/30 bg-aurora-400/[0.06] px-3 py-2">
                    <p class="text-xs font-semibold text-aurora-300">Better version</p>
                    <p class="mt-1 text-sm text-mist-100" [attr.lang]="language()">{{ m.better }}</p>
                  </div>
                }
              </div>
            </li>
          }
        }
        @if (thinking()) {
          <li class="flex gap-2 text-sm text-mist-400"><span class="skeleton h-8 w-8 rounded-full"></span> Correcting your message…</li>
        }
      </ol>

      @if (!done()) {
        <form class="sticky bottom-3 mt-5 rounded-2xl border border-white/10 bg-ink-900/95 p-3 backdrop-blur" (submit)="$event.preventDefault(); send()">
          <label for="reply" class="sr-only">Your answer</label>
          <textarea #composer id="reply" class="field-input min-h-20 resize-y" [attr.lang]="language()" spellcheck="false"
            placeholder="Write your answer… (Enter to send, Shift+Enter for a new line)"
            [value]="draft()" (input)="draft.set($any($event.target).value)" (keydown.enter)="onEnter($event)"></textarea>
          <div class="mt-2 flex flex-wrap items-center gap-2">
            <button type="submit" class="btn-primary btn-sm" [disabled]="thinking() || !draft().trim()"><app-icon name="send" [size]="14" /> Send</button>
            @if (canDictate) {
              <button type="button" class="btn-secondary btn-sm" (click)="dictate()" [attr.aria-pressed]="listening()">
                <app-icon name="mic" [size]="14" /> {{ listening() ? 'Stop' : 'Speak instead' }}
              </button>
            }
            <span class="text-xs text-mist-500">{{ draftWords() }} words</span>
            @if (canDictate) { <span class="w-full text-[11px] text-mist-500">Dictation uses your browser’s speech recognition, which may send audio to its provider (e.g. Google in Chrome).</span> }
          </div>
          @if (error()) { <p class="field-error">{{ error() }}</p> }
        </form>
      } @else {
        <!-- Summary -->
        <section class="surface mt-6 p-6" aria-labelledby="sum-h">
          <h2 id="sum-h" class="font-sans text-lg font-semibold">Your summary</h2>
          <dl class="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div class="rounded-xl border border-white/[0.07] p-3"><dt class="text-xs text-mist-500">Messages</dt><dd class="font-display text-xl font-semibold text-white">{{ learnerMessages().length }}</dd></div>
            <div class="rounded-xl border border-white/[0.07] p-3"><dt class="text-xs text-mist-500">Words</dt><dd class="font-display text-xl font-semibold text-white">{{ totalWords() }}</dd></div>
            <div class="rounded-xl border border-white/[0.07] p-3"><dt class="text-xs text-mist-500">Mistakes</dt><dd class="font-display text-xl font-semibold text-white">{{ mistakes() }}</dd></div>
            <div class="rounded-xl border border-white/[0.07] p-3"><dt class="text-xs text-mist-500">Writing level</dt><dd class="font-display text-xl font-semibold text-white">{{ summary()?.level ?? '—' }}</dd></div>
          </dl>
          @if (summary()?.tooShort) { <p class="mt-2 text-xs text-mist-500">Write at least 40 words in total to get a level estimate.</p> }
          @if (byCategory().length) {
            <p class="mt-4 text-sm text-mist-300">Most frequent: {{ byCategory().join(' · ') }}</p>
          }
          @if (summary(); as s) {
            <ul class="mt-3 space-y-1 text-xs text-mist-400">
              @for (d of s.dimensions; track d.key) { @if (d.tip) { <li>• {{ d.tip }}</li> } }
            </ul>
          }
          <h3 class="mt-5 text-xs font-semibold uppercase tracking-wide text-mist-500">Your answers, improved</h3>
          <ol class="mt-2 list-decimal space-y-2 pl-5 text-sm text-mist-100" [attr.lang]="language()">
            @for (m of learnerMessages(); track $index) { <li>{{ m.better ?? m.text }}</li> }
          </ol>
          <div class="mt-5 flex flex-wrap gap-2">
            <button type="button" class="btn-primary btn-sm" (click)="reset()">Choose another topic</button>
            <a class="btn-secondary btn-sm" [routerLink]="['/dashboard/learn', language(), 'writing']">Longer texts: writing coach</a>
          </div>
        </section>
      }
    }
  `,
})
export class WritingChat implements OnDestroy {
  private readonly learning = inject(LearningService);
  protected readonly checker = inject(WritingChecker);
  private readonly speech = inject(SpeechService);
  private readonly tracker = inject(ActivityTracker);
  private readonly composer = viewChild<ElementRef<HTMLTextAreaElement>>('composer');

  protected readonly Math = Math;
  protected readonly languages = COURSE_LANGUAGES;
  protected readonly levels = COURSE_LEVELS;
  protected readonly topics = CHAT_TOPICS;
  protected readonly name = languageName;

  private readonly saved = readSaved();
  protected readonly language = signal<CourseLanguage>(this.saved?.language ?? this.defaultLanguage());
  protected readonly level = linkedSignal<CourseLevel>(() => this.saved?.level ?? this.learning.currentLevel(this.language()));
  protected readonly topic = signal<ChatTopic | null>(CHAT_TOPICS.find((t) => t.id === this.saved?.topicId) ?? null);
  protected readonly messages = signal<ChatMessage[]>(this.saved?.messages ?? []);
  protected readonly question = signal(this.saved?.question ?? 0);
  protected readonly done = signal(this.saved?.done ?? false);
  protected readonly draft = signal('');
  protected readonly thinking = signal(false);
  protected readonly error = signal('');
  protected readonly listening = signal(false);

  protected readonly mode = computed<'ai' | 'checker' | 'none'>(() =>
    this.checker.aiAvailable ? 'ai' : this.checker.consent() ? 'checker' : 'none',
  );
  protected readonly draftWords = computed(() => words(this.draft()).length);
  protected readonly learnerMessages = computed(() => this.messages().filter((m) => m.role === 'learner'));
  protected readonly totalWords = computed(() => this.learnerMessages().reduce((n, m) => n + words(m.text).length, 0));
  protected readonly mistakes = computed(() =>
    this.learnerMessages().reduce((n, m) => n + (m.issues ?? []).filter(countsAsError).length, 0),
  );
  protected readonly byCategory = computed(() => {
    const counts = new Map<string, number>();
    for (const m of this.learnerMessages()) for (const i of m.issues ?? []) counts.set(i.category, (counts.get(i.category) ?? 0) + 1);
    return [...counts].sort((a, b) => b[1] - a[1]).map(([k, n]) => `${k} (${n})`);
  });
  protected readonly summary = signal<LevelEstimate | null>(null);

  protected readonly history = computed(() =>
    [...(this.learning.data().writings ?? [])]
      .filter((w) => w.promptId?.startsWith('chat:'))
      .reverse()
      .slice(0, 6)
      .map((w) => ({ ...w, title: CHAT_TOPICS.find((t) => `chat:${t.id}` === w.promptId)?.title ?? 'Conversation' })),
  );

  private readonly Recognition: (new () => SpeechRecognitionLike) | null =
    typeof window === 'undefined'
      ? null
      : // eslint-disable-next-line @typescript-eslint/no-explicit-any
        ((window as any).SpeechRecognition ?? (window as any).webkitSpeechRecognition ?? null);
  protected readonly canDictate = this.Recognition !== null;
  private recognition: SpeechRecognitionLike | null = null;

  constructor() {
    if (this.done()) this.summary.set(this.estimate());
  }

  private defaultLanguage(): CourseLanguage {
    const recent = Object.values(this.learning.data().lessons).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))[0];
    return recent?.language ?? 'en';
  }

  protected setLanguage(code: string) {
    this.language.set(code as CourseLanguage);
  }

  protected start(t: ChatTopic) {
    this.topic.set(t);
    this.question.set(0);
    this.done.set(false);
    this.summary.set(null);
    this.messages.set([{ role: 'partner', text: t.questions[this.language()][0] }]);
    this.persist();
    this.tracker.start(this.language());
    queueMicrotask(() => this.composer()?.nativeElement.focus());
  }

  protected reset() {
    this.speech.stop();
    this.topic.set(null);
    this.messages.set([]);
    this.done.set(false);
    this.summary.set(null);
    this.draft.set('');
    clearSaved();
  }

  protected onEnter(e: Event) {
    const k = e as KeyboardEvent;
    if (k.shiftKey || k.isComposing) return;
    k.preventDefault();
    void this.send();
  }

  protected async send() {
    const text = this.draft().trim();
    const t = this.topic();
    if (!text || !t || this.thinking()) return;
    this.recognition?.stop();
    this.error.set('');
    this.thinking.set(true);
    const learner: ChatMessage = { role: 'learner', text, better: null };
    this.messages.update((m) => [...m, learner]);
    this.draft.set('');
    this.tracker.start(this.language());
    const questions = t.questions[this.language()];
    try {
      let reply: string;
      if (this.mode() === 'ai') {
        const r = await this.checker.aiChat(
          this.language(),
          this.level(),
          t.title,
          this.messages().slice(0, -1).map((m) => ({ role: m.role, text: m.text })),
          text,
        );
        Object.assign(learner, { issues: r.issues, better: r.better, checked: true });
        reply = r.reply;
      } else {
        if (this.mode() === 'checker') {
          const issues = await this.checker.check(this.language(), text);
          Object.assign(learner, { issues, better: correctedVersion(text, issues), checked: true });
        }
        const next = this.question() + 1;
        this.question.set(next);
        const reactions = REACTIONS[this.language()];
        reply = next < questions.length ? `${reactions[next % reactions.length]} ${questions[next]}` : CLOSING[this.language()];
        if (next >= questions.length) this.complete();
      }
      this.messages.update((m) => [...m.slice(0, -1), { ...learner }, { role: 'partner', text: reply }]);
    } catch (e) {
      this.error.set(e instanceof Error ? e.message : 'Something went wrong.');
      this.messages.update((m) => [...m.slice(0, -1), { ...learner }]);
    } finally {
      this.thinking.set(false);
      this.persist();
      queueMicrotask(() => this.composer()?.nativeElement.focus());
    }
  }

  protected finish() {
    this.complete();
    this.persist();
  }

  private complete() {
    this.done.set(true);
    const est = this.estimate();
    this.summary.set(est);
    const t = this.topic();
    if (!t || !this.learnerMessages().length) return;
    void this.learning.saveWriting({
      language: this.language(),
      targetLevel: this.level(),
      promptId: `chat:${t.id}`,
      text: this.learnerMessages().map((m) => m.text).join('\n'),
      words: this.totalWords(),
      issues: this.mistakes(),
      indicativeLevel: est.level,
      aiLevel: null,
    });
  }

  private estimate(): LevelEstimate {
    const all = this.learnerMessages();
    const text = all.map((m) => m.text).join('\n');
    const checked = all.some((m) => m.checked);
    return estimateLevel(this.language(), text, checked ? this.mistakes() : null);
  }

  protected say(text: string) {
    void this.speech.speakLine(text, this.language(), 0.9).catch(() => undefined);
  }

  protected dictate() {
    if (this.listening()) {
      this.recognition?.stop();
      return;
    }
    if (!this.Recognition) return;
    const r = new this.Recognition();
    r.lang = RECOGNITION_LANG[this.language()];
    r.interimResults = true;
    const before = this.draft();
    r.onresult = (e) => {
      const said = Array.from(e.results).map((res) => res[0].transcript).join(' ');
      this.draft.set(before ? `${before} ${said}` : said);
    };
    r.onerror = (e) =>
      this.error.set(e.error === 'not-allowed' ? 'Microphone access was refused.' : 'Dictation stopped. Try again.');
    r.onend = () => this.listening.set(false);
    this.recognition = r;
    r.start();
    this.listening.set(true);
  }

  private persist() {
    const t = this.topic();
    if (!t) return;
    try {
      const data: SavedChat = {
        language: this.language(),
        level: this.level(),
        topicId: t.id,
        messages: this.messages(),
        question: this.question(),
        done: this.done(),
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // Not kept after a refresh.
    }
  }

  ngOnDestroy() {
    this.recognition?.stop();
    this.speech.stop();
  }
}

interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onend: (() => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  start(): void;
  stop(): void;
}

function readSaved(): SavedChat | null {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null');
  } catch {
    return null;
  }
}

function clearSaved() {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
}
