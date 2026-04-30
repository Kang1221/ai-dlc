# Story Generation Plan — 빵집 테이블오더 서비스

## 실행 계획

### Phase 1: 페르소나 정의
- [x] 고객 페르소나 정의 (빵집 방문 고객)
- [x] 관리자 페르소나 정의 (빵집 매장 직원/점주)
- [x] 페르소나 문서 생성 (`aidlc-docs/inception/user-stories/personas.md`)

### Phase 2: 사용자 스토리 작성
- [x] 고객용 스토리 작성 (FR-C01 ~ FR-C05 기반)
  - [x] 테이블 자동 로그인 스토리
  - [x] 메뉴 조회/탐색 스토리
  - [x] 장바구니 관리 스토리
  - [x] 주문 생성 스토리
  - [x] 주문 내역 조회 스토리
- [x] 관리자용 스토리 작성 (FR-A01 ~ FR-A04 기반)
  - [x] 매장 인증 스토리
  - [x] 실시간 주문 모니터링 스토리
  - [x] 테이블 관리 스토리
  - [x] 메뉴 관리 스토리
- [x] 매장 관리 스토리 작성 (FR-S01 기반)
  - [x] 멀티 매장 지원 스토리

### Phase 3: 수용 기준 및 검증
- [x] 각 스토리에 수용 기준(Acceptance Criteria) 추가
- [x] INVEST 기준 검증 (Independent, Negotiable, Valuable, Estimable, Small, Testable)
- [x] 페르소나-스토리 매핑 확인

### Phase 4: 문서 생성
- [x] `aidlc-docs/inception/user-stories/stories.md` 생성
- [x] `aidlc-docs/inception/user-stories/personas.md` 생성

---

## 명확화 질문

아래 질문에 답변해 주세요. 각 질문의 `[Answer]:` 태그 뒤에 선택한 알파벳을 입력해 주세요.

### Question 1: 스토리 분류 방식
사용자 스토리를 어떤 기준으로 분류하시겠습니까?

A) 페르소나 기반 — 고객 스토리 / 관리자 스토리로 분류
B) 기능 기반 — 인증, 메뉴, 주문, 테이블 관리 등 기능 단위로 분류
C) 사용자 여정 기반 — 입장→주문→서빙→퇴장 흐름으로 분류
X) Other (please describe after [Answer]: tag below)

[Answer]: C

### Question 2: 스토리 세분화 수준
각 기능 요구사항(예: FR-C02 메뉴 조회)을 어느 수준까지 세분화하시겠습니까?

A) 기능 단위 1개 스토리 — FR-C02 전체를 하나의 스토리로 (예: "고객으로서 메뉴를 조회하고 싶다")
B) 세부 기능별 분리 — 카테고리 조회, 메뉴 상세 보기, 카테고리 이동 등 각각 별도 스토리
C) 핵심 기능은 1개 스토리, 부가 기능은 별도 스토리로 분리
X) Other (please describe after [Answer]: tag below)

[Answer]: B

### Question 3: 수용 기준 형식
수용 기준(Acceptance Criteria)을 어떤 형식으로 작성하시겠습니까?

A) Given-When-Then 형식 (BDD 스타일)
B) 체크리스트 형식 (간결한 조건 나열)
C) 시나리오 기반 (정상/예외 시나리오 구분)
X) Other (please describe after [Answer]: tag below)

[Answer]: B

### Question 4: 에러/예외 시나리오 포함 범위
에러 및 예외 시나리오를 스토리에 어느 수준까지 포함하시겠습니까?

A) 핵심 에러만 포함 — 주문 실패, 로그인 실패 등 주요 에러만
B) 포괄적 포함 — 네트워크 오류, 세션 만료, 동시 접속 충돌 등 모든 예외 상황
C) 별도 에러 스토리로 분리 — 정상 흐름 스토리와 에러 처리 스토리를 분리
X) Other (please describe after [Answer]: tag below)

[Answer]: C

### Question 5: 관리자 역할 세분화
관리자 페르소나를 더 세분화할 필요가 있나요?

A) 단일 관리자 — 매장 관리자 1개 페르소나로 충분
B) 역할 분리 — 점주(Owner)와 직원(Staff)을 별도 페르소나로 분리
X) Other (please describe after [Answer]: tag below)

[Answer]: A
