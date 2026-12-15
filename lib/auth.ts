import { SignJWT, jwtVerify } from 'jose';
import { cookies } from 'next/headers';
import { db } from '@/lib/db';

export type Session = { id: string; email: string; name: string; role: 'USER' | 'ADMIN' };

export const SESSION_COOKIE = 'stay_session';
const SESSION_DAYS = 7;
export const sessionCookie = {
  httpOnly: true,
  sameSite: 'lax' as const,
  secure: process.env.NODE_ENV === 'production',
  maxAge: 60 * 60 * 24 * SESSION_DAYS,
  path: '/',
};

// values that have appeared in this repository (examples, old fallbacks): never acceptable as a real secret
const PUBLIC_VALUES = new Set([
  'replace-with-a-long-random-secret',
  'change-this-in-production',
  'local-dev-secret-change-me',
]);

let key: Uint8Array | null = null;

/** The key that signs session cookies. In production a missing, short or published AUTH_SECRET stops the server
 *  instead of quietly falling back to a value anyone can read here. Checked on first use rather than on import,
 *  so `next build` runs without the secret. */
function secret() {
  if (key) return key;
  const value = process.env.AUTH_SECRET ?? '';
  const weak = value.length < 32 || PUBLIC_VALUES.has(value);
  if (weak && process.env.NODE_ENV === 'production') {
    throw new Error('AUTH_SECRET must be a random string of 32+ characters, e.g. `openssl rand -base64 48`.');
  }
  if (weak) console.warn('[auth] AUTH_SECRET is missing or weak: acceptable for local development only.');
  key = new TextEncoder().encode(value || 'local-development-only');
  return key;
}

/** Throws when AUTH_SECRET is not fit for production; instrumentation.ts runs it when the server starts. */
export const assertAuthSecret = () => void secret();

/** A signed session token that carries only the user id; everything else is read from the database. */
export async function signSession(userId: string) {
  return new SignJWT({})
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject(userId)
    .setIssuedAt()
    .setExpirationTime(`${SESSION_DAYS}d`)
    .sign(secret());
}

/** The signed-in user, looked up fresh on every request, so a changed role or a deleted account takes effect at
 *  once instead of when the 7-day token runs out. */
export async function getSession(): Promise<Session | null> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const k = secret();
  let userId: string | undefined;
  try {
    userId = (await jwtVerify(token, k)).payload.sub;
  } catch {
    return null;
  }
  if (!userId) return null;
  return db.user.findUnique({
    where: { id: userId },
    select: { id: true, email: true, name: true, role: true },
  });
}
