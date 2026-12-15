import { NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import { route } from '@/lib/api';

// Logged out is an answer, not an error: 200 with authenticated false, so browsers do not log a failed request.
export const GET = route(async () => {
  const session = await getSession();
  return NextResponse.json(session ? { authenticated: true, user: session } : { authenticated: false });
});
