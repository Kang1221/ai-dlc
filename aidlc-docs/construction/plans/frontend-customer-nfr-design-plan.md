# NFR Design Plan — Unit 2: Frontend Customer (고객용 프론트엔드)

## 실행 계획

### Phase 1: NFR Requirements 분석
- [x] NFR Requirements 아티팩트 분석
- [x] 성능/보안/신뢰성/유지보수성 요구사항 확인

### Phase 2: 디자인 패턴 적용
- [x] 성능 패턴 설계 (이미지 최적화, 코드 스플리팅, 캐싱)
- [x] 보안 패턴 설계 (Security Headers, 입력 검증, 토큰 관리)
- [x] 신뢰성 패턴 설계 (에러 핸들링, 재시도, 오프라인 감지)
- [x] 상태 관리 패턴 설계 (Context, localStorage 동기화)

### Phase 3: 논리적 컴포넌트 설계
- [x] API 클라이언트 아키텍처 (인터셉터, 재시도, 목업 전환)
- [x] 에러 처리 아키텍처 (Error Boundary, 글로벌 핸들러)
- [x] 미들웨어 설계 (인증 가드, Security Headers)

### Phase 4: 아티팩트 생성
- [x] nfr-design-patterns.md 생성
- [x] logical-components.md 생성

---

## 명확화 질문

### Question 1: API 클라이언트 재시도 전략
API 호출 실패 시 재시도 전략을 어떻게 설정하시겠습니까?

A) 모든 GET 요청만 재시도 (POST/PUT/DELETE는 재시도 안 함 — 멱등성 보장)
B) 모든 요청 재시도 (POST 포함 — 주문 생성도 재시도)
X) Other (please describe after [Answer]: tag below)

[Answer]: A

### Question 2: 목업 데이터 전환 방식
개발 모드에서 목업 데이터를 어떻게 제공하시겠습니까?

A) API 클라이언트 레벨에서 분기 — 환경변수 미설정 시 mock-data.ts에서 직접 반환
B) Next.js API Routes로 목업 서버 구현 — /api/* 엔드포인트에서 목업 반환
X) Other (please describe after [Answer]: tag below)

[Answer]: A
