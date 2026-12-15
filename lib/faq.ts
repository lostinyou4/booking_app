import type { Faq } from '@prisma/client';
import type { Session } from '@/lib/auth';

/** What the pages get for one FAQ: no author id (it would hand out user ids), just what this viewer may do. */
export function publicFaq(faq: Faq, session: Session | null) {
  const { userId, ...rest } = faq;
  return {
    ...rest,
    canEdit: !!session && (session.role === 'ADMIN' || userId === session.id),
    canAnswer: session?.role === 'ADMIN',
  };
}

export type PublicFaq = ReturnType<typeof publicFaq>;
