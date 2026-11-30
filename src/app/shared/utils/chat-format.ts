import { ChatSegment } from '../models/chat.model';

/** `[label](/internal/path?query)`; only same-site paths are recognised. */
const LINK = /\[([^\]\n]{1,120})\]\((\/[A-Za-z0-9\-._~/?=&%]*)\)/g;

/**
 * Splits assistant text into plain-text and in-app link segments. Nothing is ever rendered as
 * HTML: text is bound with interpolation, and links must be relative paths (no `//host`, no
 * `javascript:`), so model output cannot inject markup or send users off-site.
 */
export function toSegments(text: string): ChatSegment[] {
  const segments: ChatSegment[] = [];
  let last = 0;
  for (const match of text.matchAll(LINK)) {
    const [whole, label, path] = match;
    const index = match.index ?? 0;
    if (path.startsWith('//')) continue;
    if (index > last) segments.push({ kind: 'text', text: text.slice(last, index) });
    segments.push({ kind: 'link', label, path });
    last = index + whole.length;
  }
  if (last < text.length) segments.push({ kind: 'text', text: text.slice(last) });
  return segments;
}

/** Splits an in-app path into router commands and query params for `routerLink`. */
export function splitPath(path: string): { path: string; queryParams: Record<string, string> } {
  const [base, query = ''] = path.split('?');
  return { path: base, queryParams: Object.fromEntries(new URLSearchParams(query)) };
}
