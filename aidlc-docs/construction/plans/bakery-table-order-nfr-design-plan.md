# NFR Design Plan — bakery-table-order (Unit 1: Backend API)

## 실행 계획

### Phase 1: NFR Requirements 분석
- [x] 성능 요구사항 분석 (API 500ms, SSE 2초, DB 100ms)
- [x] 보안 요구사항 분석 (SECURITY-01~15 매핑, 인증/인가 패턴)
- [x] 신뢰성 요구사항 분석 (에러 처리, 트랜잭션, SSE 안정성)
- [x] 기술 스택 결정사항 분석 (FastAPI, aiosqlite, PyJWT, Poetry)

### Phase 2: 보안 설계 패턴
- [x] 인증/인가 미들웨어 패턴 설계 (JWT Depends, 역할 기반 접근 제어)
- [x] 매장 격리 패턴 설계 (store_id 기반 데이터 스코핑)
- [x] Rate Limiting 패턴 설계 (slowapi, IP 기반, 차등 적용)
- [x] 입력 검증 패턴 설계 (Pydantic v2 스키마 계층)
- [x] 이미지 보안 파이프라인 설계 (검증 → 리사이징 1920px → 재인코딩)

### Phase 3: 신뢰성/성능 설계 패턴
- [x] 글로벌 에러 핸들러 패턴 설계 (fail-closed, 커스텀 예외 계층)
- [x] 트랜잭션 관리 패턴 설계 (요청별 커넥션, 원자적 연산, 자동 롤백)
- [x] SSE Pub/Sub 패턴 설계 (매장별 asyncio.Queue, 구독자 관리)
- [x] 비동기 DB 접근 패턴 설계 (aiosqlite, 요청별 커넥션)

### Phase 4: 논리적 컴포넌트 설계
- [x] 미들웨어 스택 구성 (SecurityHeaders → CORS → RateLimit → ErrorHandler)
- [x] 의존성 주입 패턴 설계 (인증만 Depends, 서비스 직접 인스턴스화)
- [x] 설정 관리 컴포넌트 설계 (pydantic-settings, .env)
- [x] 로깅 컴포넌트 설계 (Python logging, 타임스탬프 기반)

### Phase 5: 문서 생성
- [x] nfr-design-patterns.md 생성
- [x] logical-components.md 생성

---

## 명확화 질문

아래 질문에 대한 답변은 별도 질문 파일에서 수집합니다.
→ `aidlc-docs/construction/bakery-table-order/nfr-design/nfr-design-questions.md`
