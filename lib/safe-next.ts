/** Where to go after logging in, from an untrusted ?next= value: only a path on this site, so a crafted link cannot
 *  send someone to another site after they sign in. Anything else gives the fallback. */
export function safeNext(next: unknown, fallback = '/mypage'): string {
  if (typeof next !== 'string' || next.length > 300) return fallback;
  // '//evil.com' and '/\evil.com' are read by browsers as other hosts
  if (!next.startsWith('/') || next.startsWith('//') || /[\\\u0000-\u001f]/.test(next)) return fallback;
  return next;
}

/** The login page link that comes back to `path` afterwards. */
export const loginHref = (path: string) => `/login?next=${encodeURIComponent(path)}`;
