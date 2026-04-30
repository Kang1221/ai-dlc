# NFR Design 명확화 질문 — bakery-table-order (Unit 1: Backend API)

아래 질문에 답변하여 NFR 설계 패턴과 논리적 컴포넌트를 확정합니다.
각 질문의 `[Answer]:` 태그 뒤에 선택지 문자를 입력해 주세요.

---

## Question 1: 의존성 주입 패턴
FastAPI의 의존성 주입(Depends)을 어떤 수준으로 활용하시겠습니까?

A) 최소 — 인증 미들웨어만 Depends 사용, 서비스/리포지토리는 직접 인스턴스화
B) 표준 — 인증 + 서비스 레이어를 Depends로 주입, 리포지토리는 서비스 내부에서 생성
C) 전체 — 인증 + 서비스 + 리포지토리 + DB 세션 모두 Depends 체인으로 주입
D) Other (please describe after [Answer]: tag below)

[Answer]: A

---

## Question 2: DB 커넥션 관리 전략
aiosqlite 커넥션 관리 방식은?

A) 요청별 커넥션 — 각 API 요청마다 새 커넥션 생성/해제
B) 싱글톤 커넥션 — 앱 시작 시 하나의 커넥션 유지, 모든 요청이 공유
C) 커넥션 풀 — 제한된 수의 커넥션을 풀로 관리 (aiosqlite는 단일 파일이므로 소규모 풀)
D) Other (please describe after [Answer]: tag below)

[Answer]: A

---

## Question 3: 인증 미들웨어 구현 방식
JWT 인증 검증을 어떤 방식으로 구현하시겠습니까?

A) FastAPI Depends 함수 — 각 라우터에서 `Depends(get_current_user)` 명시적 선언
B) 글로벌 미들웨어 — 모든 요청에 자동 적용, 공개 경로만 화이트리스트
C) 라우터 그룹별 — Customer/Admin 라우터 그룹에 각각 다른 인증 Depends 적용
D) Other (please describe after [Answer]: tag below)

[Answer]: A

---

## Question 4: Request ID 생성 방식
요청 추적을 위한 Request ID는 어떻게 관리하시겠습니까?

A) UUID v4 자동 생성 — 미들웨어에서 모든 요청에 자동 부여
B) 클라이언트 전달 우선 — X-Request-ID 헤더가 있으면 사용, 없으면 자동 생성
C) Request ID 불필요 — 소규모 서비스이므로 로그 타임스탬프로 충분
D) Other (please describe after [Answer]: tag below)

[Answer]: C

---

## Question 5: 이미지 리사이징 최대 크기
업로드 이미지의 리사이징 최대 해상도는?

A) 800x800px (모바일 최적화, 파일 크기 최소화)
B) 1024x1024px (일반 웹 표시에 적합)
C) 1920x1920px (고해상도 디스플레이 대응)
D) Other (please describe after [Answer]: tag below)

[Answer]: C
