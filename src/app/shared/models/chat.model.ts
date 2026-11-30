export type ChatRole = 'user' | 'assistant';

/** A piece of a rendered message: plain text, or an in-app link. */
export type ChatSegment =
  { kind: 'text'; text: string } | { kind: 'link'; label: string; path: string };

export interface ChatMessage {
  id: number;
  role: ChatRole;
  /** Raw text as sent/received (links in `[label](/path)` form). */
  text: string;
  /** Pre-parsed for safe rendering. */
  segments: ChatSegment[];
  /** True for error notices shown in the thread (not sent back to the model). */
  isError?: boolean;
}
