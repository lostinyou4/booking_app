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

`.env`의 `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `ADMIN_NAME`으로 최초 관리자 계정을 지정합니다. `npm run db:seed`를 실행하면 해당 이메일의 계정이 관리자(`ADMIN`)로 생성되고, 이미 존재하는 계정이면 관리자 역할로 승격됩니다. 운영 환경에서는 예시 비밀번호를 반드시 변경하세요.

`http://localhost:3000`에서 확인합니다. 예약은 회원가입/로그인 후 가능하며, 중복 날짜는 API에서 검증합니다.

## 전체 Docker 배포

운영 환경에서 충분히 긴 `AUTH_SECRET`을 설정한 뒤 실행합니다.

```bash
docker compose up --build -d
docker compose exec web npx prisma db seed
```

Railway/Render/Fly.io 등에서는 PostgreSQL을 연결하고 `DATABASE_URL`, `AUTH_SECRET`을 설정하면 됩니다. 빌드는 `npm run build`, 시작은 `npm start`, 최초 배포 시 `npx prisma db push`를 실행하세요.

## 구현 범위

- 사진 패럴랙스 홈, 객실 타입, 예약 및 중복 검증
- 회원가입/로그인/로그아웃용 API, 아이디·비밀번호 찾기 UI
- FAQ 조회/작성/수정/삭제 API(작성자 또는 관리자 권한)
- 마이페이지 예약 현황
- 반응형 레이아웃, Docker 및 PostgreSQL 배포 구성

실서비스에서는 메일 발송 서비스, 결제 PG, 개인정보처리방침, HTTPS와 관리자 화면을 추가해야 합니다.
