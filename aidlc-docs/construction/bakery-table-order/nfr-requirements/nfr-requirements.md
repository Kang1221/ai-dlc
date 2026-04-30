# NFR Requirements — bakery-table-order (Unit 1: Backend API)

---

## 1. 성능 요구사항

### NFR-PERF-01: API 응답 시간
- **목표**: 일반 API 엔드포인트 응답 시간 500ms 이내 (p95)
- **대상**: 메뉴 조회, 주문 생성, 주문 상태 변경, 인증 등 모든 REST API
- **측정 기준**: 서버 측 처리 시간 (네트워크 지연 제외)

### NFR-PERF-02: SSE 이벤트 전달 지연
- **목표**: 주문 이벤트 발생 후 SSE 클라이언트 전달까지 2초 이내
- **대상**: order_created, order_status_changed, order_deleted 이벤트
- **측정 기준**: 이벤트 발행 시점 ~ 클라이언트 수신 시점

### NFR-PERF-03: 데이터베이스 쿼리 성능
- **목표**: 단일 쿼리 실행 시간 100ms 이내
- **대상**: 모든 Repository 메서드
- **전략**: 적절한 인덱스 설정, 쿼리 최적화

---

## 2. 확장성 요구사항

### NFR-SCALE-01: 동시 접속 지원
- **목표**: 단일 매장 기준 최대 15명 동시 접속 (10 테이블 + 관리자 5명)
- **전략**: FastAPI 비동기 처리 (asyncio), aiosqlite 비동기 DB 접근

### NFR-SCALE-02: 멀티 매장 지원
- **목표**: 복수 매장 독립 운영 지원
- **전략**: 모든 데이터에 store_id 기반 격리, 매장 간 데이터 교차 접근 차단

### NFR-SCALE-03: 데이터 증가 대응
- **목표**: 매장당 일일 주문 ~100건 기준 1년 운영 데이터 처리
- **전략**: OrderHistory 아카이브 패턴, 적절한 인덱스, 날짜 기반 조회 최적화

---

## 3. 가용성 요구사항

### NFR-AVAIL-01: 데이터 백업
- **전략**: 일일 자동 백업 (cron/스케줄러)
- **백업 대상**: SQLite 데이터베이스 파일
- **보관 기간**: 최소 7일 보관 (로테이션)

### NFR-AVAIL-02: 장애 복구
- **SQLite WAL 모드**: 쓰기 중 읽기 가능, 비정상 종료 시 자동 복구
- **애플리케이션 재시작**: 프로세스 매니저(systemd 등)로 자동 재시작

### NFR-AVAIL-03: SSE 연결 복구
- **서버 측**: 클라이언트 연결 끊김 감지 및 리소스 정리
- **클라이언트 측**: 연결 끊김 시 자동 재연결 (3초 간격)

---

## 4. 보안 요구사항

### NFR-SEC-01: 인증/인가 (SECURITY-08, SECURITY-12)
- JWT 토큰 기반 인증 (테이블/관리자 분리)
- 모든 API 엔드포인트 인증 필수 (공개 엔드포인트 없음)
- 토큰 서버 측 검증 (서명, 만료, audience)
- 매장 격리: 토큰의 store_id로 데이터 접근 범위 제한 (IDOR 방지)
- 관리자 역할 검증: admin 전용 엔드포인트에 role 체크

### NFR-SEC-02: 비밀번호 관리 (SECURITY-12)
- bcrypt 해싱 (adaptive algorithm)
- 최소 8자 비밀번호 정책
- 관리자 로그인 시도 제한 (5회 실패 → 30분 잠금)

### NFR-SEC-03: Rate Limiting (SECURITY-11)
- 모든 공개 API에 IP 기반 Rate Limiting 적용
- 기본: 분당 60회 (일반 API)
- 로그인: 분당 10회 (강화)

### NFR-SEC-04: CORS 정책 (SECURITY-08)
- 환경 변수로 허용 origin 목록 관리
- 인증된 엔드포인트에 와일드카드(*) origin 금지
- 개발/프로덕션 동일 방식, 환경 변수 값만 변경

### NFR-SEC-05: HTTP 보안 헤더 (SECURITY-04)
- Content-Security-Policy: `default-src 'self'`
- Strict-Transport-Security: `max-age=31536000; includeSubDomains`
- X-Content-Type-Options: `nosniff`
- X-Frame-Options: `DENY`
- Referrer-Policy: `strict-origin-when-cross-origin`

### NFR-SEC-06: 입력 검증 (SECURITY-05)
- Pydantic v2 스키마 기반 모든 API 입력 검증
- 문자열 길이 제한, 숫자 범위 제한
- SQL Injection 방지: 파라미터화된 쿼리 사용
- 요청 본문 크기 제한 (JSON: 1MB, 이미지 포함: 10MB)

### NFR-SEC-07: 이미지 업로드 보안 (SECURITY-05, SECURITY-09)
- 파일 확장자 검증 (JPEG, PNG, WebP만 허용)
- MIME 타입 검증
- 매직 바이트 검증 (파일 헤더 확인)
- 이미지 리사이징/재인코딩 (악성 코드 제거, Pillow 사용)
- 최대 파일 크기: 5MB

### NFR-SEC-08: 에러 처리 (SECURITY-09, SECURITY-15)
- 프로덕션 에러 응답: 스택 트레이스, 내부 경로, DB 상세 정보 노출 금지
- FastAPI 기본 에러 형식: `{"detail": "에러 메시지"}`
- 글로벌 에러 핸들러: 미처리 예외 캐치, 안전한 응답 반환
- Fail-closed: 에러 시 접근 거부 (인증/인가 우회 방지)

### NFR-SEC-09: 데이터 보호 (SECURITY-01)
- SQLite WAL 모드 (데이터 무결성)
- 로컬 파일 시스템 권한 관리
- 민감 데이터 로그 출력 금지 (비밀번호, 토큰, PII)

### NFR-SEC-10: 소프트웨어 공급망 (SECURITY-10)
- Poetry lock 파일 버전 관리
- 정확한 버전 고정 (poetry.lock)
- 공식 PyPI 레지스트리만 사용

---

## 5. 신뢰성 요구사항

### NFR-REL-01: 에러 처리 패턴
- 모든 외부 호출(DB, 파일 I/O)에 명시적 에러 처리
- try/finally 패턴으로 리소스 정리 (DB 연결, 파일 핸들)
- 글로벌 에러 핸들러로 미처리 예외 캐치

### NFR-REL-02: 트랜잭션 관리
- 주문 생성: Order + OrderItem 원자적 생성
- 이용 완료: 아카이브 + 삭제 + 세션 종료 원자적 처리
- 실패 시 자동 롤백

### NFR-REL-03: SSE 안정성
- 클라이언트 연결 끊김 감지 및 구독자 목록 정리
- 이벤트 발행 실패 시 개별 구독자 에러 격리 (다른 구독자 영향 없음)

---

## 6. 유지보수성 요구사항

### NFR-MAINT-01: 코드 품질
- 타입 힌트 전체 적용 (Python type hints)
- Pydantic v2 모델로 데이터 검증
- 레이어 분리: Router → Service → Repository

### NFR-MAINT-02: 테스트
- 테스트 커버리지 목표: ~75% (서비스 + 리포지토리 레이어)
- pytest + pytest-asyncio 사용
- 테스트용 인메모리 SQLite DB

### NFR-MAINT-03: 로깅 (SECURITY-03)
- 콘솔 출력 (개발 환경 수준)
- 로그 포함 항목: timestamp, request ID, log level, message
- 민감 데이터 로그 출력 금지

---

## 7. SECURITY 확장 규칙 매핑

| SECURITY Rule | 적용 여부 | NFR 매핑 | 비고 |
|---|---|---|---|
| SECURITY-01 | 적용 | NFR-SEC-09 | SQLite WAL, 파일 권한 |
| SECURITY-02 | N/A | — | 네트워크 중간자(LB, API GW) 없음 (로컬 개발) |
| SECURITY-03 | 적용 | NFR-MAINT-03 | 구조화된 로깅, 민감 데이터 제외 |
| SECURITY-04 | 적용 | NFR-SEC-05 | HTTP 보안 헤더 미들웨어 |
| SECURITY-05 | 적용 | NFR-SEC-06 | Pydantic 입력 검증, 파라미터화 쿼리 |
| SECURITY-06 | N/A | — | IAM 정책 없음 (로컬 개발) |
| SECURITY-07 | N/A | — | 네트워크 구성 없음 (로컬 개발) |
| SECURITY-08 | 적용 | NFR-SEC-01, NFR-SEC-04 | 인증/인가, CORS, IDOR 방지 |
| SECURITY-09 | 적용 | NFR-SEC-08, NFR-SEC-07 | 에러 처리, 이미지 보안 |
| SECURITY-10 | 적용 | NFR-SEC-10 | Poetry lock, 버전 고정 |
| SECURITY-11 | 적용 | NFR-SEC-03 | Rate Limiting, 보안 모듈 분리 |
| SECURITY-12 | 적용 | NFR-SEC-01, NFR-SEC-02 | JWT, bcrypt, 로그인 제한 |
| SECURITY-13 | 적용 (부분) | NFR-SEC-07 | 이미지 무결성 검증, 안전한 역직렬화 |
| SECURITY-14 | 적용 (부분) | NFR-MAINT-03 | 로깅 (알림은 로컬 개발 범위 외) |
| SECURITY-15 | 적용 | NFR-REL-01, NFR-SEC-08 | 에러 처리, fail-closed, 리소스 정리 |
