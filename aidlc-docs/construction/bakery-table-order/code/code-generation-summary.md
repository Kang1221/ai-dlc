# Code Generation Summary — bakery-table-order (Unit 1: Backend API)

## 생성된 파일 목록

### 프로젝트 설정 (2)
- `backend/pyproject.toml` — Poetry 설정, 전체 의존성
- `backend/.env.example` — 환경 변수 템플릿

### 설정/인프라 (6)
- `backend/app/config.py` — pydantic-settings 기반 설정
- `backend/app/database.py` — DatabaseManager (aiosqlite, WAL)
- `backend/app/models/schema.sql` — DDL (9 테이블 + 7 인덱스)
- `backend/app/utils/logger.py` — 로깅 설정
- `backend/app/utils/jwt_handler.py` — JWT 생성/검증
- `backend/app/utils/password_hasher.py` — bcrypt 해싱
- `backend/app/utils/rate_limiter.py` — slowapi Rate Limiter

### 미들웨어 (4)
- `backend/app/middleware/exceptions.py` — 커스텀 예외 (6개)
- `backend/app/middleware/error_handler.py` — 글로벌 에러 핸들러
- `backend/app/middleware/security.py` — 보안 헤더 미들웨어
- `backend/app/middleware/auth.py` — JWT 인증 Depends

### Pydantic 스키마 (5)
- `backend/app/schemas/common.py` — Enum, 공통 응답
- `backend/app/schemas/auth.py` — 인증 스키마
- `backend/app/schemas/menu.py` — 메뉴 스키마
- `backend/app/schemas/order.py` — 주문 스키마
- `backend/app/schemas/table.py` — 테이블/세션/이력 스키마

### Repository 레이어 (7)
- `backend/app/repositories/base.py` — 기본 Repository
- `backend/app/repositories/store_repository.py`
- `backend/app/repositories/table_repository.py`
- `backend/app/repositories/session_repository.py`
- `backend/app/repositories/menu_repository.py`
- `backend/app/repositories/order_repository.py`
- `backend/app/repositories/order_history_repository.py`

### Service 레이어 (8)
- `backend/app/services/auth_service.py`
- `backend/app/services/store_service.py`
- `backend/app/services/table_service.py`
- `backend/app/services/menu_service.py`
- `backend/app/services/order_service.py`
- `backend/app/services/order_history_service.py`
- `backend/app/services/sse_service.py`
- `backend/app/services/image_storage_service.py`

### API 라우터 (8)
- `backend/app/routers/customer_auth.py`
- `backend/app/routers/customer_menu.py`
- `backend/app/routers/customer_order.py`
- `backend/app/routers/admin_auth.py`
- `backend/app/routers/admin_order.py`
- `backend/app/routers/admin_table.py`
- `backend/app/routers/admin_menu.py`
- `backend/app/routers/sse.py`

### 앱 엔트리포인트 (1)
- `backend/app/main.py`

### 테스트 (9)
- `backend/tests/conftest.py`
- `backend/tests/test_repositories/test_store_repository.py`
- `backend/tests/test_repositories/test_menu_repository.py`
- `backend/tests/test_repositories/test_order_repository.py`
- `backend/tests/test_repositories/test_session_repository.py`
- `backend/tests/test_services/test_auth_service.py`
- `backend/tests/test_services/test_order_service.py`
- `backend/tests/test_services/test_menu_service.py`
- `backend/tests/test_services/test_table_service.py`

### 기타 (2)
- `backend/seed_data.py` — 시드 데이터
- `backend/README.md` — 프로젝트 가이드

**총 파일 수**: ~60개 (패키지 __init__.py 포함)

## 스토리 커버리지: 27/27 (100%)
