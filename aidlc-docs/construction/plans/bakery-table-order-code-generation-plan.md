# Code Generation Plan — bakery-table-order (Unit 1: Backend API)

## Unit Context
- **유닛**: Unit 1 — Backend API (FastAPI 백엔드 전체)
- **프로젝트 타입**: Greenfield, Multi-unit (모노레포)
- **코드 위치**: `backend/` (워크스페이스 루트 하위)
- **스토리 수**: 27개
- **의존성**: 없음 (완전 독립)

## 참조 아티팩트
- Functional Design: `aidlc-docs/construction/bakery-table-order/functional-design/`
- NFR Requirements: `aidlc-docs/construction/bakery-table-order/nfr-requirements/`
- NFR Design: `aidlc-docs/construction/bakery-table-order/nfr-design/`
- Components: `aidlc-docs/inception/application-design/components.md`
- Services: `aidlc-docs/inception/application-design/services.md`
- Component Methods: `aidlc-docs/inception/application-design/component-methods.md`

---

## 실행 계획

### Step 1: 프로젝트 구조 셋업
- [x] `backend/pyproject.toml` 생성 (Poetry 설정, 전체 의존성)
- [x] `backend/.env.example` 생성 (환경 변수 템플릿)
- [x] `backend/app/__init__.py` 생성
- [x] 하위 패키지 `__init__.py` 파일 생성 (models, schemas, repositories, services, routers, middleware, utils)

### Step 2: 설정 및 인프라 레이어
- [x] `backend/app/config.py` — pydantic-settings 기반 설정 (Settings 클래스)
- [x] `backend/app/database.py` — DatabaseManager (aiosqlite, WAL 모드, 스키마 초기화)
- [x] `backend/app/models/schema.sql` — DDL 스크립트 (9개 테이블 + 인덱스)
- [x] `backend/app/utils/logger.py` — 로깅 설정
- [x] `backend/app/utils/jwt_handler.py` — JWT 토큰 생성/검증
- [x] `backend/app/utils/password_hasher.py` — bcrypt 해싱/검증
- [x] `backend/app/utils/rate_limiter.py` — slowapi Rate Limiter 설정
- **스토리**: 인프라 기반 (전체 스토리 지원)

### Step 3: 커스텀 예외 및 에러 핸들러
- [x] `backend/app/middleware/exceptions.py` — 커스텀 예외 클래스 (AppException 계층)
- [x] `backend/app/middleware/error_handler.py` — 글로벌 에러 핸들러 (fail-closed)
- [x] `backend/app/middleware/security.py` — 보안 헤더 미들웨어
- **스토리**: US-E01, US-E02, US-E03, US-E04, US-E05

### Step 4: Pydantic 스키마 정의
- [x] `backend/app/schemas/common.py` — 공통 스키마 (Enum, 기본 응답)
- [x] `backend/app/schemas/auth.py` — 인증 요청/응답 스키마
- [x] `backend/app/schemas/menu.py` — 메뉴 요청/응답 스키마
- [x] `backend/app/schemas/order.py` — 주문 요청/응답 스키마
- [x] `backend/app/schemas/table.py` — 테이블/세션/이력 스키마
- **스토리**: 전체 스토리 입력/출력 검증

### Step 5: Repository 레이어
- [x] `backend/app/repositories/base.py` — 기본 Repository 패턴 (커넥션 관리)
- [x] `backend/app/repositories/store_repository.py` — 매장 CRUD
- [x] `backend/app/repositories/table_repository.py` — 테이블 CRUD
- [x] `backend/app/repositories/session_repository.py` — 세션 CRUD
- [x] `backend/app/repositories/menu_repository.py` — 메뉴 CRUD + 카테고리 필터
- [x] `backend/app/repositories/order_repository.py` — 주문 CRUD + 세션별 조회
- [x] `backend/app/repositories/order_history_repository.py` — 이력 CRUD + 날짜 필터
- **스토리**: 전체 데이터 접근 기반

### Step 6: Repository 레이어 단위 테스트
- [x] `backend/tests/conftest.py` — 테스트 픽스처 (인메모리 DB, 시드 데이터)
- [x] `backend/tests/test_repositories/test_store_repository.py`
- [x] `backend/tests/test_repositories/test_menu_repository.py`
- [x] `backend/tests/test_repositories/test_order_repository.py`
- [x] `backend/tests/test_repositories/test_session_repository.py`

### Step 7: Service 레이어 — 인증
- [x] `backend/app/services/auth_service.py` — AuthService (테이블/관리자 로그인, 토큰 발급, 로그인 제한)
- [x] `backend/app/services/store_service.py` — StoreService (매장 조회/검증)
- [x] `backend/app/middleware/auth.py` — 인증 Depends (get_current_table_user, get_current_admin_user)
- **스토리**: US-C01, US-C02, US-A01, US-A02, US-E02, US-E03, US-E05

### Step 8: Service 레이어 — 핵심 비즈니스
- [x] `backend/app/services/table_service.py` — TableService (테이블 설정, 세션 관리, 이용 완료)
- [x] `backend/app/services/menu_service.py` — MenuService (메뉴 CRUD, 카테고리, 순서)
- [x] `backend/app/services/order_service.py` — OrderService (주문 생성, 상태 변경, 삭제)
- [x] `backend/app/services/order_history_service.py` — OrderHistoryService (아카이브, 이력 조회)
- [x] `backend/app/services/sse_service.py` — SSEService (Pub/Sub, 매장별 채널)
- [x] `backend/app/services/image_storage_service.py` — ImageStorageService (검증, 리사이징, 로컬/S3)
- **스토리**: US-C03, US-C04, US-C12, US-C13, US-C14, US-A03~A15, US-E01, US-E04

### Step 9: Service 레이어 단위 테스트
- [x] `backend/tests/test_services/test_auth_service.py`
- [x] `backend/tests/test_services/test_order_service.py`
- [x] `backend/tests/test_services/test_menu_service.py`
- [x] `backend/tests/test_services/test_table_service.py`

### Step 10: API 라우터 — Customer
- [x] `backend/app/routers/customer_auth.py` — 테이블 설정, 로그인 API
- [x] `backend/app/routers/customer_menu.py` — 메뉴 조회 API
- [x] `backend/app/routers/customer_order.py` — 주문 생성, 내역 조회 API
- **스토리**: US-C01~C04, US-C12~C14

### Step 11: API 라우터 — Admin
- [x] `backend/app/routers/admin_auth.py` — 관리자 로그인 API
- [x] `backend/app/routers/admin_order.py` — 주문 모니터링, 상태 변경, 삭제 API
- [x] `backend/app/routers/admin_table.py` — 테이블 관리, 이용 완료, 이력 조회 API
- [x] `backend/app/routers/admin_menu.py` — 메뉴 CRUD, 이미지 업로드 API
- [x] `backend/app/routers/sse.py` — SSE 이벤트 스트림 API
- **스토리**: US-A01~A15, US-E02, US-E04

### Step 12: FastAPI 앱 엔트리포인트
- [x] `backend/app/main.py` — FastAPI 앱 (lifespan, 미들웨어 등록, 라우터 등록)
- **스토리**: 전체 통합

### Step 13: 시드 데이터 및 배포 아티팩트
- [x] `backend/seed_data.py` — 시드 데이터 스크립트 (매장, 관리자, 테이블, 메뉴 샘플)
- [x] `backend/README.md` — 프로젝트 셋업 가이드

### Step 14: 코드 생성 요약 문서
- [x] `aidlc-docs/construction/bakery-table-order/code/code-generation-summary.md` — 생성된 파일 목록, 스토리 매핑

---

## 스토리 트레이서빌리티

| Story ID | Step | 구현 위치 |
|---|---|---|
| US-C01 | 7, 10 | auth_service, customer_auth router |
| US-C02 | 7, 10 | auth_service, customer_auth router |
| US-C03 | 8, 10 | menu_service, customer_menu router |
| US-C04 | 8, 10 | menu_service, customer_menu router |
| US-C12 | 8, 10 | order_service, customer_order router |
| US-C13 | 8, 10 | order_service, customer_order router |
| US-C14 | 8, 10 | order_service, customer_order router |
| US-A01 | 7, 11 | auth_service, admin_auth router |
| US-A02 | 7 | jwt_handler, auth middleware |
| US-A03 | 8, 11 | order_service, admin_order router |
| US-A04 | 8, 11 | sse_service, sse router |
| US-A05 | 8, 11 | order_service, admin_order router |
| US-A06 | 8, 11 | order_service, admin_order router |
| US-A07 | 8, 11 | table_service, admin_table router |
| US-A08 | 8, 11 | order_service, admin_order router |
| US-A09 | 8, 11 | table_service, admin_table router |
| US-A10 | 8, 11 | order_history_service, admin_table router |
| US-A11 | 8, 11 | menu_service, admin_menu router |
| US-A12 | 8, 11 | menu_service, image_storage, admin_menu router |
| US-A13 | 8, 11 | menu_service, admin_menu router |
| US-A14 | 8, 11 | menu_service, admin_menu router |
| US-A15 | 8, 11 | menu_service, admin_menu router |
| US-E01 | 3, 8 | error_handler, order_service |
| US-E02 | 3, 7 | error_handler, auth_service |
| US-E03 | 3, 7 | error_handler, auth_service |
| US-E04 | 3, 8 | error_handler, sse_service |
| US-E05 | 3, 7 | error_handler, jwt_handler |
