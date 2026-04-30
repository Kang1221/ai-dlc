# NFR Design 질문 — Unit 3: Frontend Admin

아래 질문에 답변해 주세요. 각 질문의 [Answer]: 태그 뒤에 선택지 문자를 입력해 주세요.
해당하는 선택지가 없으면 마지막 옵션(Other)을 선택하고 설명을 추가해 주세요.

---

## Question 1
SSE 연결 끊김 후 재연결 성공 시 데이터 동기화 방식은?

A) 전체 주문 목록 재조회 (GET /api/admin/orders) — 단순하고 확실함
B) 마지막 이벤트 ID 기반 누락 이벤트 재수신 — 효율적이나 백엔드 지원 필요
C) Other (please describe after [Answer]: tag below)

[Answer]: A

---

## Question 2
MUI 테마 커스터마이징 수준은?

A) MUI 기본 테마 그대로 사용 (최소 커스터마이징)
B) 브랜드 색상 + 폰트만 커스터마이징 (primary/secondary 색상, 한글 폰트)
C) 전체 테마 커스터마이징 (색상, 타이포그래피, 컴포넌트 스타일 오버라이드)
D) Other (please describe after [Answer]: tag below)

[Answer]: A

---

## Question 3
목업 데이터와 실제 API 전환 패턴은?

A) 환경변수 기반 분기 — API 클라이언트 내부에서 `NEXT_PUBLIC_API_URL` 유무로 분기
B) 어댑터 패턴 — API 인터페이스 정의 후 MockAdapter/RealAdapter 구현체 전환
C) MSW (Mock Service Worker) — 네트워크 레벨 목업 인터셉트
D) Other (please describe after [Answer]: tag below)

[Answer]: A

---

## Question 4
에러 바운더리 적용 범위는?

A) 앱 전체를 감싸는 단일 에러 바운더리 (간단)
B) 페이지별 에러 바운더리 (페이지 단위 격리, 다른 페이지는 정상 동작)
C) 페이지별 + 주요 컴포넌트별 에러 바운더리 (세밀한 격리)
D) Other (please describe after [Answer]: tag below)

[Answer]: A

---

## Question 5
next-intl 번역 키 구조는?

A) 페이지별 네임스페이스 (login.title, dashboard.tableCard 등)
B) 기능별 네임스페이스 (auth.login, order.status, menu.form 등)
C) 단일 플랫 구조 (loginTitle, dashboardTableCard 등)
D) Other (please describe after [Answer]: tag below)

[Answer]: A
