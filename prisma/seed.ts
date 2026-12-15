import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
const db = new PrismaClient();
async function main() {
  const adminEmail = process.env.ADMIN_EMAIL,
    adminPassword = process.env.ADMIN_PASSWORD;
  if (adminEmail && adminPassword) {
    if (adminPassword.length < 8) throw new Error('ADMIN_PASSWORD는 8자 이상이어야 합니다.');
    await db.user.upsert({
      where: { email: adminEmail },
      update: { role: 'ADMIN' },
      create: {
        email: adminEmail,
        name: process.env.ADMIN_NAME || '관리자',
        password: await bcrypt.hash(adminPassword, 12),
        role: 'ADMIN',
      },
    });
  }
  const rooms = [
    {
      slug: 'forest-suite',
      name: '포레스트 스위트',
      subtitle: 'Forest Suite',
      description: '통창 너머 숲을 담은 2인 스위트',
      capacity: 3,
      price: 320000,
      features: ['킹베드', '프라이빗 욕조', '빔 프로젝터'],
    },
    {
      slug: 'pool-villa',
      name: '풀 빌라',
      subtitle: 'Pool Villa',
      description: '사계절 온수풀이 있는 독채 빌라',
      capacity: 6,
      price: 480000,
      features: ['온수풀', '바비큐', '독립 정원'],
    },
    {
      slug: 'garden-house',
      name: '가든 하우스',
      subtitle: 'Garden House',
      description: '정원과 가장 가까운 차분한 집',
      capacity: 4,
      price: 390000,
      features: ['정원', '벽난로', '다이닝 키친'],
    },
  ];
  for (const room of rooms) await db.room.upsert({ where: { slug: room.slug }, update: room, create: room });
  if ((await db.faq.count()) === 0)
    for (const faq of [
      {
        category: '예약',
        title: '예약 변경 및 취소는 어떻게 하나요?',
        content: '마이페이지의 예약 상세에서 요청하거나 고객센터로 연락해 주세요.',
      },
      {
        category: '이용',
        title: '체크인과 체크아웃 시간은 언제인가요?',
        content: '체크인은 오후 3시, 체크아웃은 오전 11시입니다.',
      },
    ])
      await db.faq.create({ data: faq });
}
main().finally(() => db.$disconnect());
