import { computed, inject, Injectable, signal } from '@angular/core';
import { environment } from '../../../environments/environment';
import { ChatMessage, ChatRole } from '../../shared/models';
import { toSegments } from '../../shared/utils/chat-format';
import { SupabaseService } from '../supabase/supabase.client';
import { localAssistantReply } from './assistant/local-assistant';
import { LanguageProgressService } from './language-progress.service';
import { OpportunitiesService } from './opportunities.service';

/** Longest message a member can send (the Edge Function also caps each turn server-side). */
export const CHAT_MAX_CHARS = 1000;
/** How many recent turns are sent as context. */
const HISTORY_TURNS = 20;

/**
 * The site assistant. Uses Claude through the `chat` Supabase Edge Function when available;
 * otherwise runs the built-in demo assistant over the catalogue. The conversation lives in this
 * root service, so it survives page navigation (but not a reload).
 */
@Injectable({ providedIn: 'root' })
export class ChatService {
  private readonly supabase = inject(SupabaseService);
  private readonly opportunities = inject(OpportunitiesService);
  private readonly languages = inject(LanguageProgressService);

  readonly mode: 'claude' | 'demo' =
    this.supabase.isConfigured && environment.assistant.useClaude ? 'claude' : 'demo';

  private nextId = 1;
  private readonly _messages = signal<ChatMessage[]>([]);
  private readonly _pending = signal(false);

  readonly messages = this._messages.asReadonly();
  readonly pending = this._pending.asReadonly();
  readonly isEmpty = computed(() => this._messages().length === 0);

  async send(text: string): Promise<void> {
    const question = text.trim().slice(0, CHAT_MAX_CHARS);
    if (!question || this._pending()) return;

    this.append('user', question);
    this._pending.set(true);
    try {
      const reply = this.mode === 'claude' ? await this.askClaude() : await this.askDemo(question);
      this.append('assistant', reply);
    } catch (err) {
      console.error('[ChatService]', err);
      this.append(
        'assistant',
        err instanceof ChatError
          ? err.message
          : 'Sorry, I couldn’t reach the assistant. Please try again.',
        true,
      );
    } finally {
      this._pending.set(false);
    }
  }

  clear(): void {
    this._messages.set([]);
  }

  private append(role: ChatRole, text: string, isError = false) {
    this._messages.update((list) => [
      ...list,
      { id: this.nextId++, role, text, segments: toSegments(text), isError },
    ]);
  }

  private async askClaude(): Promise<string> {
    const client = await this.supabase.client();
    if (!client) throw new ChatError('The assistant isn’t connected yet.');
    const history = this._messages()
      .filter((m) => !m.isError)
      .slice(-HISTORY_TURNS)
      .map((m) => ({ role: m.role, content: m.text }));

    const { data, error } = await client.functions.invoke<{ reply?: string; error?: string }>(
      'chat',
      { body: { messages: history } },
    );
    if (error) {
      // FunctionsHttpError carries the function's JSON body (e.g. a rate-limit message).
      const body = await (error as { context?: Response }).context?.json?.().catch(() => null);
      throw new ChatError(
        body?.error ?? 'The assistant is unavailable right now. Please try again.',
      );
    }
    if (!data?.reply) throw new ChatError('The assistant sent an empty reply. Please try again.');
    return data.reply;
  }

  private async askDemo(question: string): Promise<string> {
    await this.opportunities.load();
    const languages = await this.languages.listLanguages();
    // A short pause so the typing indicator reads naturally.
    await new Promise((resolve) => setTimeout(resolve, 450));
    return localAssistantReply(question, { opportunities: this.opportunities.all(), languages });
  }
}

/** An error whose message is safe to show to the user. */
class ChatError extends Error {}
