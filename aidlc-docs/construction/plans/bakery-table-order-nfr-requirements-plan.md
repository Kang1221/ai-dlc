# NFR Requirements Plan — bakery-table-order (Unit 1: Backend API)

## 실행 계획

### Phase 1: Functional Design 분석
- [x] 도메인 엔티티 분석 (9개 테이블, 관계, 제약조건)
- [x] 비즈니스 로직 복잡도 분석 (인증, 주문, 세션, SSE)
- [x] 비즈니스 규칙 분석 (인증 5개, 주문 5개, 세션 4개, 메뉴 4개, 검증 3개)
- [x] API 엔드포인트 분석 (8개 라우터, Customer/Admin 분리)

### Phase 2: NFR 요구사항 도출
- [x] 성능 요구사항 정의 (응답 시간, 처리량, SSE 지연)
- [x] 확장성 요구사항 정의 (매장 수, 동시 접속, 데이터 증가)
- [x] 가용성 요구사항 정의 (가동 시간, 장애 복구, 데이터 백업)
- [x] 보안 요구사항 정의 (SECURITY-01~15 매핑, 인증/인가, 데이터 보호)
- [x] 신뢰성 요구사항 정의 (에러 처리, 장애 허용, 모니터링)
- [x] 유지보수성 요구사항 정의 (코드 품질, 테스트, 문서화)

### Phase 3: 기술 스택 결정
- [x] 백엔드 프레임워크 상세 설정 (FastAPI 0.115+, Uvicorn 0.32+)
- [x] 데이터베이스 상세 설정 (SQLite WAL, aiosqlite 0.20+)
- [x] 인증 라이브러리 선택 (PyJWT 2.9+, passlib[bcrypt] 1.7+)
- [x] 테스트 프레임워크 선택 (pytest 8.3+, pytest-asyncio 0.24+)
- [x] 로깅 프레임워크 선택 (Python logging 표준 라이브러리)
- [x] 입력 검증 전략 (Pydantic v2, 요청 크기 제한)

### Phase 4: 문서 생성
- [x] nfr-requirements.md 생성
- [x] tech-stack-decisions.md 생성

---

## 명확화 질문

아래 질문에 대한 답변은 별도 질문 파일에서 수집합니다.
→ `aidlc-docs/construction/bakery-table-order/nfr-requirements/nfr-requirements-questions.md`
