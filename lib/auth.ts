import { SignJWT, jwtVerify } from 'jose';
import { cookies } from 'next/headers';
const secret = new TextEncoder().encode(process.env.AUTH_SECRET || 'local-dev-secret-change-me');
export type Session = { id: string; email: string; name: string; role: 'USER' | 'ADMIN' };
export async function signSession(data: Session) {
  return new SignJWT(data)
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('7d')
    .sign(secret);
}
export async function getSession(): Promise<Session | null> {
  try {
    const token = (await cookies()).get('stay_session')?.value;
    if (!token) return null;
    return (await jwtVerify(token, secret)).payload as unknown as Session;
  } catch {
    return null;
  }
}
