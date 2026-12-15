/** What the room pages say beyond the database row: words, sizes and photos that are edited by hand here.
 *  Names, prices and guest limits stay in the database. A room added there without an entry here still gets a
 *  page, with its own description and the site photo. */

export type RoomPhoto = { src: string; alt: string };

export type RoomContent = {
  size?: string;
  beds?: string;
  view?: string;
  story: string[];
  amenities: string[];
  /** the first one is the room's cover */
  photos: RoomPhoto[];
  /** a JPG of the cover for link previews: some messengers do not read WebP */
  share?: string;
};

const photo = (slug: string, n: number, alt: string): RoomPhoto => ({
  src: `/images/rooms/${slug}-${n}.webp`,
  alt,
});

const CONTENT: Record<string, RoomContent> = {
  'forest-suite': {
    size: '42㎡',
    beds: '킹베드 1',
    view: '소나무 숲 전망',
    story: [
      '침대 맞은편 벽을 통창으로 비워 두었습니다. 눈을 뜨면 가장 먼저 숲의 색이 보이고, 해 질 무렵에는 나무 사이로 낮은 빛이 방 안까지 들어옵니다.',
      '창가의 욕조에서 숲을 보며 몸을 데우고, 밤에는 빔 프로젝터로 좋아하는 영화를 벽 가득 띄워 보세요. 두 사람이 머물기에 꼭 맞는 크기입니다.',
    ],
    amenities: [
      '바닥 난방 · 에어컨',
      '커피 머신 · 드립 세트',
      '블루투스 스피커',
      '냉장고 · 전기 포트',
      '친환경 욕실 어메니티',
      '무선 인터넷',
    ],
    photos: [
      photo('forest-suite', 1, '통창 너머로 소나무 숲이 보이는 포레스트 스위트 침실'),
      photo('forest-suite', 2, '숲을 마주한 창가의 욕조'),
      photo('forest-suite', 3, '빔 프로젝터로 숲 영상을 벽에 띄운 포레스트 스위트 거실'),
    ],
    share: '/images/rooms/forest-suite-og.jpg',
  },
  'pool-villa': {
    size: '98㎡',
    beds: '퀸베드 2 · 침실 2',
    view: '계곡 전망',
    story: [
      '현관부터 정원과 온수풀까지 한 팀만 쓰는 독채입니다. 계곡 쪽으로 열린 데크에 온수풀이 있어, 겨울에도 김이 오르는 물에서 산을 바라볼 수 있습니다.',
      '침실 두 개와 넓은 거실, 바비큐 그릴을 둔 정원까지 갖춰 가족이나 친구와 함께 머물기 좋습니다.',
    ],
    amenities: [
      '사계절 온수풀',
      '바비큐 그릴 · 숯 제공',
      '조리할 수 있는 주방',
      '욕실 2',
      '바닥 난방 · 에어컨',
      '무선 인터넷',
    ],
    photos: [
      photo('pool-villa', 1, '해 질 녘 산을 마주한 풀 빌라의 온수풀'),
      photo('pool-villa', 2, '통창과 소파가 있는 풀 빌라 거실'),
      photo('pool-villa', 3, '바비큐 그릴이 놓인 풀 빌라 정원 데크'),
    ],
    share: '/images/rooms/pool-villa-og.jpg',
  },
  'garden-house': {
    size: '66㎡',
    beds: '퀸베드 1 · 싱글베드 2',
    view: '정원 전망',
    story: [
      '정원과 문턱 하나로 이어진 단층집입니다. 계절마다 바뀌는 꽃과 풀을 거실 창으로 가까이 볼 수 있습니다.',
      '저녁이면 벽난로에 불을 피우고, 다이닝 키친의 긴 테이블에 둘러앉아 천천히 식사를 즐겨 보세요.',
    ],
    amenities: ['장작 벽난로', '다이닝 키친', '정원 테라스', '바닥 난방 · 에어컨', '세탁기', '무선 인터넷'],
    photos: [
      photo('garden-house', 1, '꽃이 핀 정원 너머로 보이는 가든 하우스'),
      photo('garden-house', 2, '장작 벽난로가 있는 가든 하우스 거실'),
      photo('garden-house', 3, '긴 원목 테이블이 놓인 다이닝 키친'),
    ],
    share: '/images/rooms/garden-house-og.jpg',
  },
};

export function roomContent(room: { slug: string; description: string }): RoomContent {
  return (
    CONTENT[room.slug] ?? {
      story: [room.description],
      amenities: [],
      photos: [{ src: '/images/hero.webp', alt: '숲속에 자리한 SOOP 전경' }],
    }
  );
}
