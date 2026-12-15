import type { Metadata } from 'next';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import PageHero from '@/components/PageHero';
import FaqBoard from '@/components/FaqBoard';
import { getSession } from '@/lib/auth';
import { db } from '@/lib/db';
import { publicFaq } from '@/lib/faq';

export const metadata: Metadata = { title: '자주 묻는 질문' };

export default async function Faq() {
  const session = await getSession();
  const items = (await db.faq.findMany({ orderBy: { createdAt: 'desc' } })).map((faq) => {
    const { id, title, content, category, canEdit, canAnswer } = publicFaq(faq, session);
    return { id, title, content, category, canEdit, canAnswer };
  });
  return (
    <>
      <Header />
      <main>
        <PageHero
          eyebrow="HELP CENTER"
          title="Frequently asked"
          copy="머무름에 대해 자주 묻는 질문을 모았습니다."
        />
        <FaqBoard initialItems={items} loggedIn={!!session} />
      </main>
      <Footer />
    </>
  );
}
