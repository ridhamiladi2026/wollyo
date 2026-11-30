/**
 * Only allow same-app paths as post-login redirects, to prevent open redirects
 * such as `?returnUrl=https://evil.example` or `//evil.example`.
 */
export function safeReturnUrl(value: string | null | undefined, fallback = '/dashboard'): string {
  if (!value || !value.startsWith('/') || value.startsWith('//') || value.startsWith('/\\')) {
    return fallback;
  }
  return value;
}
