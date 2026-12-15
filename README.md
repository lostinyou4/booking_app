# SOOP Private Stay

사진 인터랙션 중심의 펜션 예약 풀스택 서비스입니다. Next.js App Router, PostgreSQL, Prisma, 쿠키 JWT 인증으로 구성했습니다.

## 로컬 실행

```bash
cp .env.example .env
npm install
docker compose up -d db
npx prisma db push
npm run db:seed
npm run dev
```

`.env`에 두 가지를 직접 채웁니다.

- `AUTH_SECRET`: 로그인 토큰 서명 키. `node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"`로 만든 값을 넣습니다. 운영 모드에서는 32자 미만이거나 예시 값이면 서버가 시작을 거부합니다. 바꾸면 기존 로그인은 모두 풀립니다.
- `ADMIN_EMAIL`, `ADMIN_PASSWORD`(12자 이상), `ADMIN_NAME`: `npm run db:seed`가 이 계정을 관리자(`ADMIN`)로 만들거나 승격하고, 비밀번호를 이 값으로 맞춥니다. 관리자 비밀번호를 바꿀 때도 값을 고친 뒤 seed를 다시 실행하면 됩니다.

seed는 기본 FAQ(`prisma/faqs.ts`) 중 같은 제목이 아직 없는 질문만 추가합니다. 관리자가 고친 답변은 덮어쓰지 않고, 지운 질문은 다시 생깁니다. 관리자 계정과 객실은 그대로 두고 FAQ만 채우려면 `npm run db:faqs`를 실행합니다.

배포할 때는 `SITE_URL`(예: `https://stay.example.com`)도 넣어 주세요. 링크 미리보기 이미지 주소가 이 값으로 만들어집니다. Vercel에서는 비워 두면 프로젝트의 운영 도메인을 씁니다.

로그인은 같은 IP·이메일 조합이 15분에 5번, 한 이메일이 15분에 20번 실패하면 잠시 막힙니다.

`http://localhost:3000`에서 확인합니다. 예약은 회원가입/로그인 후 가능하며, 중복 날짜는 API에서 검증합니다.

## Docker로 실행

`.env`에 `AUTH_SECRET`과 `ADMIN_*` 값을 넣은 뒤 실행합니다. `AUTH_SECRET`이 없으면 compose가 시작하지 않습니다.

```bash
docker compose up --build -d
```

`migrate` 서비스가 테이블을 맞추고(`prisma db push`) seed로 객실과 관리자 계정을 만든 뒤 끝나면, 그다음에 `web`이 뜹니다. DB 포트 5432는 이 컴퓨터에서만 열립니다. 운영 모드의 로그인 쿠키는 HTTPS 전용(Secure)이라, `localhost`가 아닌 주소로 서비스할 때는 HTTPS 뒤에 두세요.

다른 호스팅(Railway, Render, Fly.io 등)에서는 이 Dockerfile을 그대로 쓰거나, PostgreSQL을 연결하고 `DATABASE_URL`, `AUTH_SECRET`을 설정한 뒤 `npm run build`, 최초 1회 `npx prisma db push && npm run db:seed`, 시작은 `node .next/standalone/server.js`로 합니다. 이때 `public`과 `.next/static`을 standalone 폴더로 복사해야 합니다(Dockerfile 참고).

## 구현 범위

- 사진 패럴랙스 홈(객실 카드, 머무는 동안 누리는 것들, 이용 안내·오시는 길), 객실 목록
- 객실 상세 페이지 `/rooms/[slug]`: 사진 갤러리, 공간 소개, 편의시설, 이용 안내, 바로 예약 카드, 다른 객실
  - 객실 이름·가격·인원은 DB 한 곳에서 관리하고, 소개 글·면적·침대·편의시설·사진 경로는 `lib/room-content.ts`에서 고칩니다.
  - 객실 사진은 `public/images/rooms/<slug>-1~3.webp`(1번이 대표 사진)입니다. 같은 이름의 파일로 바꾸면 됩니다. 개발 서버에서는 줄여 둔 사본이 남아 있으니 `.next/cache/images`를 지우면 바로 보입니다.
- 예약 폼의 총 금액 미리 보기(객실 요금·추가 인원·합계), 고른 객실·날짜·인원을 주소에 남겨 새로고침·로그인 후에도 유지
- 예약: 객실별 인원 제한, 기준 인원 초과 1인 1박 30,000원, 최대 14박·365일 이내, 동시 요청에도 중복 예약 방지(객실 단위 잠금)
- 예약 상태: 관리자는 마이페이지에서 확정·취소, 회원은 체크인 전날까지 직접 취소
- 회원가입/로그인/로그아웃(로그인 후 원래 보던 페이지로 복귀). 가입할 때 연락처는 필수입니다.
- 아이디 찾기(이름·연락처 → 일부 가린 아이디), 비밀번호 재설정(아이디·이름·연락처가 맞으면 새 비밀번호 설정)
  - 메일 인증 없이 이름과 연락처로 확인하는 방식이라, 이 정보를 아는 사람은 비밀번호를 바꿀 수 있습니다. 관리자 계정은 이 방법으로 바꿀 수 없습니다.
  - 틀린 시도는 같은 IP에서 15분에 10번, 같은 아이디에 15분에 5번까지 받습니다.
- FAQ 조회/작성/수정/삭제 API(작성자 또는 관리자 권한)
- 반응형 레이아웃, Docker 및 PostgreSQL 배포 구성
- `npm test`: 날짜·요금·입력 검증·로그인 후 이동 경로 단위 테스트

실서비스에서는 메일 발송(계정 찾기·예약 알림), 결제 PG, 개인정보처리방침, HTTPS를 추가해야 합니다.
