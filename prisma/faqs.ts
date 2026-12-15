import { CONTACT } from '../lib/site';
import { EXTRA_GUEST_FEE, won } from '../lib/stay';

type Room = { name: string; baseGuests: number; capacity: number };
type DefaultFaq = { category: '예약' | '이용' | '시설'; title: string; content: string };

/** The FAQ board's starting questions, in the order the page shows them (the page lists newest first, so the seed
 *  gives the first one the latest time). Answers follow this stay's own rules; line breaks are kept on the page. */
export function defaultFaqs(rooms: Room[]): DefaultFaq[] {
  return [
    {
      category: '예약',
      title: '예약은 언제 확정되나요?',
      content:
        "예약을 신청하면 '확인 중'으로 접수되고, 숙소에서 확인하면 '예약 확정'으로 바뀝니다.\n" +
        '진행 상태는 마이페이지에서 바로 볼 수 있습니다.',
    },
    {
      category: '예약',
      title: '요금은 어떻게 결제하나요?',
      content:
        '홈페이지에서는 예약 신청만 받고 결제는 받지 않습니다.\n' +
        '예약이 확정되면 결제 방법과 기한을 따로 안내해 드립니다.',
    },
    {
      category: '예약',
      title: '환불 규정은 어떻게 되나요?',
      content:
        '체크인 전날까지는 마이페이지에서 직접 취소할 수 있습니다.\n' +
        `체크인 당일과 지난 예약은 온라인으로 취소할 수 없으니 고객센터(${CONTACT.phone})로 연락해 주세요.\n` +
        '결제하신 금액의 환불 기준은 예약이 확정될 때 결제 안내와 함께 알려 드립니다.',
    },
    {
      category: '예약',
      title: '인원 제한이 있나요?',
      content:
        '객실마다 기준 인원과 최대 인원이 정해져 있습니다.\n' +
        rooms.map((r) => `${r.name}: 기준 ${r.baseGuests}명 · 최대 ${r.capacity}명`).join('\n') +
        `\n기준 인원을 넘으면 1인 1박 ${won(EXTRA_GUEST_FEE)}이 추가되며, 최대 인원을 넘겨서는 예약할 수 없습니다.`,
    },
    {
      category: '이용',
      title: '반려동물과 함께 갈 수 있나요?',
      content:
        '죄송하지만 반려동물은 동반할 수 없습니다.\n' +
        '알레르기가 있는 손님도 편히 머무실 수 있도록 모든 객실에서 동반을 제한하고 있습니다.',
    },
    {
      category: '이용',
      title: '픽업 서비스가 있나요?',
      content:
        '픽업 서비스는 운영하지 않습니다.\n' +
        '숙소가 산자락 깊이 있어 대중교통이 닿지 않으니 자가용으로 오시길 권해 드립니다.\n' +
        `주소: ${CONTACT.address}`,
    },
    {
      category: '이용',
      title: '조식이 제공되나요?',
      content:
        '조식은 따로 준비하지 않습니다.\n' +
        '포레스트 스위트에는 커피 머신과 전기 포트가, 풀 빌라와 가든 하우스에는 조리할 수 있는 주방이 있어 ' +
        '간단한 아침을 직접 차려 드실 수 있습니다.',
    },
    {
      category: '이용',
      title: '흡연할 수 있는 곳이 있나요?',
      content:
        '모든 객실과 실내는 금연입니다.\n' +
        '객실마다 화재 감지기가 있어 실내에서 담배를 피우면 경보가 울릴 수 있습니다. ' +
        '바깥의 지정된 흡연 구역을 이용해 주세요.',
    },
    {
      category: '시설',
      title: '객실에는 어떤 시설과 비품이 있나요?',
      content:
        '모든 객실에 바닥 난방과 에어컨, 무선 인터넷이 있습니다.\n' +
        '포레스트 스위트: 빔 프로젝터, 블루투스 스피커, 커피 머신\n' +
        '풀 빌라: 사계절 온수풀, 바비큐 그릴, 욕실 2개\n' +
        '가든 하우스: 장작 벽난로, 다이닝 키친, 세탁기\n' +
        '객실별 전체 목록은 각 객실 페이지에서 볼 수 있습니다.',
    },
    {
      category: '시설',
      title: '욕실에 세면도구가 있나요?',
      content:
        '샴푸, 컨디셔너, 바디워시, 비누와 수건, 헤어드라이어를 준비해 둡니다.\n' +
        '일회용 칫솔과 면도기는 두지 않으니 챙겨 와 주세요.',
    },
    {
      category: '시설',
      title: '주방을 쓸 때 주의할 점이 있나요?',
      content:
        '풀 빌라와 가든 하우스에는 조리할 수 있는 주방이 있습니다.\n' +
        '조리할 때는 꼭 후드를 켜 주세요. 생선구이나 튀김처럼 연기와 냄새가 많이 나는 요리는 다음 손님을 위해 ' +
        '삼가 주시고, 연기로 화재 감지기가 울릴 수 있으니 주의해 주세요.',
    },
    {
      category: '시설',
      title: '바비큐는 어떻게 이용하나요?',
      content:
        '바비큐 그릴은 풀 빌라 정원 데크에 있고, 숯은 미리 준비해 둡니다. 식재료만 챙겨 오시면 됩니다.\n' +
        '그릴은 입실한 뒤부터 쓸 수 있으며, 다른 객실에는 바비큐 시설이 없습니다.',
    },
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
  ];
}
