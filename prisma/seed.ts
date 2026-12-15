import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { defaultFaqs } from './faqs';

const db = new PrismaClient();

// passwords that have been published in this repository's examples: never accepted for the admin
const PUBLIC_PASSWORDS = new Set(['adminexam', 'change-me', 'password', 'admin1234']);

/** The admin account named in .env. Running the seed again sets its password to ADMIN_PASSWORD, which is also
 *  how the admin password is changed. */
async function seedAdmin() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD ?? '';
  if (!email || !password) return console.log('ADMIN_EMAIL / ADMIN_PASSWORD not set: admin account skipped');
  if (password.length < 12 || PUBLIC_PASSWORDS.has(password)) {
    throw new Error('ADMIN_PASSWORD must be 12+ characters and not an example value.');
  }
  const hash = await bcrypt.hash(password, 12);
  await db.user.upsert({
    where: { email },
    update: { role: 'ADMIN', password: hash },
    create: { email, name: process.env.ADMIN_NAME || '관리자', password: hash, role: 'ADMIN' },
  });
  console.log(`admin account ready: ${email}`);
}

const rooms = [
  {
    slug: 'forest-suite',
    name: '포레스트 스위트',
    subtitle: 'Forest Suite',
    description: '통창 너머 숲을 담은 2인 스위트',
    capacity: 3,
    baseGuests: 2,
    price: 320000,
    features: ['킹베드', '프라이빗 욕조', '빔 프로젝터'],
  },
  {
    slug: 'pool-villa',
    name: '풀 빌라',
    subtitle: 'Pool Villa',
    description: '사계절 온수풀이 있는 독채 빌라',
    capacity: 6,
    baseGuests: 4,
    price: 480000,
    features: ['온수풀', '바비큐', '독립 정원'],
  },
  {
    slug: 'garden-house',
    name: '가든 하우스',
    subtitle: 'Garden House',
    description: '정원과 가장 가까운 차분한 집',
    capacity: 4,
    baseGuests: 2,
    price: 390000,
    features: ['정원', '벽난로', '다이닝 키친'],
  },
];

/** Adds each starting FAQ whose title is not on the board yet, so running this again neither duplicates one nor
 *  overwrites an answer an admin has edited (one an admin deleted does come back). The board lists newest first,
 *  so the list's first question gets the latest time. */
async function seedFaqs() {
  const have = new Set((await db.faq.findMany({ select: { title: true } })).map((f) => f.title));
  const now = Date.now();
  const missing = defaultFaqs(rooms)
    .map((faq, i) => ({ ...faq, createdAt: new Date(now - i * 1000) }))
    .filter((faq) => !have.has(faq.title));
  if (missing.length) await db.faq.createMany({ data: missing });
  console.log(`FAQs added: ${missing.length}`);
}

async function main() {
  // `npm run db:faqs`: only the FAQs, leaving the admin account and rooms as they are
  if (process.argv.includes('--faqs')) return seedFaqs();
  await seedAdmin();
  for (const room of rooms) await db.room.upsert({ where: { slug: room.slug }, update: room, create: room });
  await seedFaqs();
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
