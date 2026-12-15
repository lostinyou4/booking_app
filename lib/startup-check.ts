import { PHASE_PRODUCTION_BUILD } from 'next/constants';
import { assertAuthSecret } from '@/lib/auth';

// A production server with a missing, short or published AUTH_SECRET stops here, before anyone can log in.
if (process.env.NODE_ENV === 'production' && process.env.NEXT_PHASE !== PHASE_PRODUCTION_BUILD) {
  try {
    assertAuthSecret();
  } catch (error) {
    console.error(`[startup] ${(error as Error).message}`);
    process.exit(1);
  }
}
