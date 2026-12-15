/** Login throttling: after LIMIT failed attempts a key is blocked until its WINDOW runs out. Two keys per attempt:
 *  the IP + email pair (one person guessing), and the email alone with a looser limit (guessing from many IPs).
 *  Kept in this server's memory, so it resets on restart and counts per instance: enough to stop casual
 *  password guessing on a single server. Move it to a shared store (Redis, the database) for several instances. */
const WINDOW_MS = 15 * 60_000;
const LIMITS = { pair: 5, email: 20 };

const failures = new Map<string, { count: number; until: number }>();

export function clientIp(req: Request) {
  return (
    req.headers.get('x-forwarded-for')?.split(',')[0].trim() || req.headers.get('x-real-ip') || 'unknown'
  );
}

export function loginKeys(req: Request, email: string) {
  return [
    { key: `pair:${clientIp(req)}:${email}`, limit: LIMITS.pair },
    { key: `email:${email}`, limit: LIMITS.email },
  ];
}

type Key = { key: string; limit: number };

/** Account recovery: wrong name / phone / ID guesses, per IP and per ID. */
export function recoverKeys(req: Request, email?: string): Key[] {
  const keys = [{ key: `recover:ip:${clientIp(req)}`, limit: 10 }];
  if (email) keys.push({ key: `recover:email:${email}`, limit: 5 });
  return keys;
}

/** Seconds until the caller may try again, or 0 when not blocked. */
export function blockedFor(keys: Key[], now = Date.now()) {
  let wait = 0;
  for (const { key, limit } of keys) {
    const f = failures.get(key);
    if (!f) continue;
    if (now >= f.until) failures.delete(key);
    else if (f.count >= limit) wait = Math.max(wait, Math.ceil((f.until - now) / 1000));
  }
  return wait;
}

export function recordFailure(keys: Key[], now = Date.now()) {
  for (const { key } of keys) {
    const f = failures.get(key);
    if (!f || now >= f.until) failures.set(key, { count: 1, until: now + WINDOW_MS });
    else f.count++;
  }
  if (failures.size > 10_000) for (const [k, f] of failures) if (now >= f.until) failures.delete(k);
}

export function clearFailures(keys: Key[]) {
  for (const { key } of keys) failures.delete(key);
}
