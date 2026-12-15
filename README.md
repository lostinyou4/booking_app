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

로그인은 같은 IP·이메일 조합이 15분에 5번, 한 이메일이 15분에 20번 실패하면 잠시 막힙니다.

`http://localhost:3000`에서 확인합니다. 예약은 회원가입/로그인 후 가능하며, 중복 날짜는 API에서 검증합니다.

## 전체 Docker 배포

운영 환경에서는 `.env`에 새 `AUTH_SECRET`과 관리자 값을 넣은 뒤 실행합니다.

```bash
docker compose up --build -d
docker compose exec web npx prisma db seed
```

Railway/Render/Fly.io 등에서는 PostgreSQL을 연결하고 `DATABASE_URL`, `AUTH_SECRET`을 설정하면 됩니다. 빌드는 `npm run build`, 시작은 `npm start`, 최초 배포 시 `npx prisma db push`를 실행하세요.

## 구현 범위

- 사진 패럴랙스 홈, 객실 소개(객실 정보·가격·인원은 DB 한 곳에서 관리)
- 예약: 객실별 인원 제한, 기준 인원 초과 1인 1박 30,000원, 최대 14박·365일 이내, 동시 요청에도 중복 예약 방지(객실 단위 잠금)
- 예약 상태: 관리자는 마이페이지에서 확정·취소, 회원은 체크인 전날까지 직접 취소
- 회원가입/로그인/로그아웃(로그인 후 원래 보던 페이지로 복귀), 계정 찾기는 고객센터 안내
- FAQ 조회/작성/수정/삭제 API(작성자 또는 관리자 권한)
- 반응형 레이아웃, Docker 및 PostgreSQL 배포 구성
- `npm test`: 날짜·요금·입력 검증·로그인 후 이동 경로 단위 테스트

실서비스에서는 메일 발송(계정 찾기·예약 알림), 결제 PG, 개인정보처리방침, HTTPS를 추가해야 합니다.
