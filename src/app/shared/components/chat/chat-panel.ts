import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  effect,
  ElementRef,
  inject,
  output,
  viewChild,
} from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { CHAT_MAX_CHARS, ChatService } from '../../../core/services/chat.service';
import { splitPath } from '../../utils/chat-format';
import { Icon } from '../icon/icon';

/** The chat window. Loaded on demand (`@defer`) the first time the launcher is opened. */
@Component({
  selector: 'app-chat-panel',
  imports: [ReactiveFormsModule, RouterLink, Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '(keydown.escape)': 'closed.emit()' },
  template: `
    <section
      class="flex h-full flex-col overflow-hidden rounded-none border-white/10 bg-ink-900 shadow-[0_30px_80px_-20px_rgb(0_0_0/0.45)] sm:rounded-3xl sm:border"
      role="dialog"
      aria-modal="false"
      aria-labelledby="chat-title"
    >
      <!-- Header -->
      <header class="flex items-center gap-3 border-b border-white/[0.07] px-4 py-3">
        <span
          class="grid size-9 place-items-center rounded-full border-[3px] border-double border-white/30 text-white"
          aria-hidden="true"
        >
          <app-icon name="sparkles" [size]="16" />
        </span>
        <div class="min-w-0 flex-1">
          <h2 id="chat-title" class="font-sans text-sm font-semibold">WOLLYO assistant</h2>
          <p class="text-xs text-mist-500">
            @if (chat.mode === 'demo') {
              Demo mode · answers from the sample catalogue
            } @else {
              Powered by Claude · may make mistakes
            }
          </p>
        </div>
        @if (!chat.isEmpty()) {
          <button type="button" class="btn-ghost btn-sm" (click)="chat.clear()">New chat</button>
        }
        <button
          type="button"
          class="grid size-9 place-items-center rounded-full text-mist-400 transition hover:bg-white/[0.06] hover:text-white"
          aria-label="Close assistant"
          (click)="closed.emit()"
        >
          <app-icon name="x" [size]="18" />
        </button>
      </header>

      <!-- Messages -->
      <div
        #scroller
        class="flex-1 space-y-3 overflow-y-auto px-4 py-4"
        aria-live="polite"
        aria-relevant="additions"
      >
        @if (chat.isEmpty()) {
          <div class="py-4 text-center">
            <p class="font-display text-lg font-semibold text-white">How can I help?</p>
            <p class="mt-1 text-sm text-mist-400">
              Ask about opportunities, deadlines, languages or applications.
            </p>
          </div>
          <ul class="flex flex-col items-stretch gap-2" aria-label="Suggested questions">
            @for (s of suggestions; track s) {
              <li>
                <button
                  type="button"
                  class="w-full rounded-2xl border border-white/10 bg-white/[0.03] px-3.5 py-2.5 text-left text-sm text-mist-200 transition hover:border-white/25 hover:text-white"
                  (click)="ask(s)"
                >
                  {{ s }}
                </button>
              </li>
            }
          </ul>
        }

        @for (m of chat.messages(); track m.id) {
          <div class="flex" [class.justify-end]="m.role === 'user'">
            <p
              class="max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed whitespace-pre-line"
              [class]="
                m.role === 'user'
                  ? 'rounded-br-md bg-aurora-400 text-on-accent'
                  : m.isError
                    ? 'rounded-bl-md border border-rose-400/30 bg-rose-400/10 text-rose-400'
                    : 'rounded-bl-md border border-white/[0.07] bg-white/[0.04] text-mist-200'
              "
            >
              <span class="sr-only">{{ m.role === 'user' ? 'You:' : 'Assistant:' }}</span>
              <!-- Kept on one line: whitespace between segments would show up in the text. -->
              <!-- prettier-ignore -->
              @for (seg of m.segments; track $index) {@if (seg.kind === 'link') {<a [routerLink]="route(seg.path).path" [queryParams]="route(seg.path).queryParams" class="font-semibold underline decoration-current/30 underline-offset-2 hover:decoration-current" [class.text-aurora-300]="m.role === 'assistant'">{{ seg.label }}</a>} @else {<ng-container>{{ seg.text }}</ng-container>}}
            </p>
          </div>
        }

        @if (chat.pending()) {
          <div class="flex" role="status">
            <span class="sr-only">Assistant is typing</span>
            <span
              class="flex gap-1 rounded-2xl rounded-bl-md border border-white/[0.07] bg-white/[0.04] px-4 py-3.5"
              aria-hidden="true"
            >
              @for (d of [0, 1, 2]; track d) {
                <span
                  class="size-1.5 animate-bounce rounded-full bg-mist-400"
                  [style.animation-delay.ms]="d * 150"
                ></span>
              }
            </span>
          </div>
        }
      </div>

      <!-- Composer -->
      <form class="border-t border-white/[0.07] p-3" (ngSubmit)="submit()" [formGroup]="form">
        <div
          class="flex items-end gap-2 rounded-2xl border border-white/10 bg-ink-950/60 p-1.5 focus-within:border-aurora-400/60"
        >
          <label for="chat-input" class="sr-only">Message the assistant</label>
          <textarea
            #input
            id="chat-input"
            rows="1"
            formControlName="text"
            [attr.maxlength]="maxChars"
            placeholder="Ask anything…"
            class="max-h-32 min-h-9 flex-1 resize-none bg-transparent px-2.5 py-2 text-sm text-white placeholder:text-mist-500 focus:outline-none"
            (keydown.enter)="onEnter($event)"
            (input)="autosize()"
          ></textarea>
          <button
            type="submit"
            class="grid size-9 shrink-0 place-items-center rounded-xl bg-aurora-400 text-on-accent transition hover:brightness-105 disabled:opacity-40"
            [disabled]="form.invalid || chat.pending()"
            aria-label="Send message"
          >
            <app-icon name="send" [size]="16" />
          </button>
        </div>
        <p class="mt-2 px-1 text-[11px] text-mist-500">
          Don’t share passwords or personal documents in chat.
        </p>
      </form>
    </section>
  `,
})
export class ChatPanel {
  protected readonly chat = inject(ChatService);
  readonly closed = output<void>();

  protected readonly maxChars = CHAT_MAX_CHARS;
  protected readonly route = splitPath;
  protected readonly suggestions = [
    'Find fully funded scholarships',
    'What closes in the next 30 days?',
    'I want a remote job',
    'Which language should I learn for Germany?',
  ];
  protected readonly form = new FormGroup({
    text: new FormControl('', {
      nonNullable: true,
      // Requiring a non-space character rejects whitespace-only messages.
      validators: [
        Validators.required,
        Validators.maxLength(CHAT_MAX_CHARS),
        Validators.pattern(/\S/),
      ],
    }),
  });

  private readonly scroller = viewChild.required<ElementRef<HTMLElement>>('scroller');
  private readonly input = viewChild.required<ElementRef<HTMLTextAreaElement>>('input');

  constructor() {
    afterNextRender(() => this.input().nativeElement.focus());
    // Keep the newest message in view.
    effect(() => {
      this.chat.messages();
      this.chat.pending();
      queueMicrotask(() => {
        const el = this.scroller().nativeElement;
        el.scrollTop = el.scrollHeight;
      });
    });
  }

  protected ask(text: string) {
    void this.chat.send(text);
  }

  protected submit() {
    if (this.form.invalid || this.chat.pending()) return;
    const text = this.form.controls.text.value;
    this.form.reset();
    this.autosize();
    void this.chat.send(text);
  }

  /** Enter sends; Shift+Enter adds a new line. */
  protected onEnter(event: Event) {
    const e = event as KeyboardEvent;
    if (e.shiftKey || e.isComposing) return;
    e.preventDefault();
    this.submit();
  }

  protected autosize() {
    const el = this.input().nativeElement;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 128)}px`;
  }
}
