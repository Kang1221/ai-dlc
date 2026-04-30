# Tech Stack Decisions — bakery-table-order (Unit 1: Backend API)

---

## 1. 핵심 프레임워크

| 구성 요소 | 선택 | 버전 | 근거 |
|---|---|---|---|
| **런타임** | Python | 3.12+ | 최신 안정 버전, 타입 힌트 개선 |
| **웹 프레임워크** | FastAPI | 0.115+ | 비동기 지원, SSE 네이티브, Pydantic 통합 |
| **ASGI 서버** | Uvicorn | 0.32+ | FastAPI 공식 권장, 비동기 성능 |
| **패키지 관리** | Poetry | 1.8+ | pyproject.toml 기반, lock 파일 지원 |

---

## 2. 데이터베이스

| 구성 요소 | 선택 | 버전 | 근거 |
|---|---|---|---|
| **데이터베이스** | SQLite | 3.40+ | 경량, 소규모 매장, 파일 기반 |
| **비동기 드라이버** | aiosqlite | 0.20+ | FastAPI 비동기 호환, SQLite 래퍼 |
| **WAL 모드** | 활성화 | — | 동시 읽기/쓰기, 비정상 종료 복구 |

### 인덱스 전략
```sql
-- 매장 격리 + 조회 성능
CREATE INDEX idx_table_store ON tables(store_id);
CREATE INDEX idx_menu_store_category ON menus(store_id, category);
CREATE INDEX idx_order_store_table ON orders(store_id, table_id);
CREATE INDEX idx_order_session ON orders(session_id);
CREATE INDEX idx_session_table_active ON sessions(table_id, is_active);
CREATE INDEX idx_order_history_table_date ON order_history(table_id, ordered_at);
CREATE INDEX idx_admin_store_username ON admins(store_id, username);
```

---

## 3. 인증/보안

| 구성 요소 | 선택 | 버전 | 근거 |
|---|---|---|---|
| **JWT** | PyJWT | 2.9+ | 경량, FastAPI 호환 |
| **비밀번호 해싱** | passlib[bcrypt] | 1.7+ | bcrypt adaptive hashing |
| **CORS** | FastAPI CORSMiddleware | 내장 | 환경 변수 기반 origin 관리 |
| **Rate Limiting** | slowapi | 0.1+ | FastAPI 호환, IP 기반 제한 |

### JWT 설정
```python
# 토큰 설정
JWT_SECRET_KEY = "환경변수로 관리"
JWT_ALGORITHM = "HS256"
TABLE_TOKEN_EXPIRE_HOURS = 16
ADMIN_TOKEN_EXPIRE_HOURS = 16
```

### Rate Limiting 설정
```python
# 기본 Rate Limit
DEFAULT_RATE_LIMIT = "60/minute"  # 일반 API
LOGIN_RATE_LIMIT = "10/minute"    # 로그인 엔드포인트
```

---

## 4. 입력 검증

| 구성 요소 | 선택 | 버전 | 근거 |
|---|---|---|---|
| **스키마 검증** | Pydantic | v2 (FastAPI 내장) | 타입 안전, 자동 문서화 |
| **요청 크기 제한** | FastAPI 미들웨어 | — | JSON 1MB, 이미지 포함 10MB |

---

## 5. 이미지 처리

| 구성 요소 | 선택 | 버전 | 근거 |
|---|---|---|---|
| **이미지 처리** | Pillow | 10.4+ | 리사이징, 재인코딩, 매직 바이트 검증 |
| **로컬 스토리지** | 파일 시스템 | — | 개발 환경 (uploads/ 디렉토리) |
| **프로덕션 스토리지** | boto3 (S3) | 1.35+ | AWS S3 업로드 |
| **스토리지 추상화** | Strategy 패턴 | — | 환경 설정에 따라 구현체 전환 |

### 이미지 검증 파이프라인
```
1. 파일 확장자 검증 (JPEG, PNG, WebP)
2. MIME 타입 검증 (Content-Type 헤더)
3. 매직 바이트 검증 (파일 헤더 바이너리)
4. Pillow로 이미지 열기 (손상 파일 감지)
5. 리사이징 (최대 1024x1024)
6. 재인코딩 (원본 형식으로 재저장 → 악성 코드 제거)
```

---

## 6. 테스트

| 구성 요소 | 선택 | 버전 | 근거 |
|---|---|---|---|
| **테스트 프레임워크** | pytest | 8.3+ | Python 표준 테스트 |
| **비동기 테스트** | pytest-asyncio | 0.24+ | FastAPI 비동기 테스트 |
| **HTTP 테스트** | httpx | 0.27+ | FastAPI TestClient 대체 (비동기) |
| **커버리지** | pytest-cov | 6.0+ | 커버리지 측정 (~75% 목표) |

### 테스트 전략
```
테스트 범위:
  - 서비스 레이어: 비즈니스 로직 단위 테스트 (필수)
  - 리포지토리 레이어: DB 접근 통합 테스트 (필수)
  - 라우터 레이어: API 엔드포인트 테스트 (선택)

테스트 DB:
  - 인메모리 SQLite (":memory:")
  - 테스트별 독립 DB 인스턴스
```

---

## 7. 로깅

| 구성 요소 | 선택 | 버전 | 근거 |
|---|---|---|---|
| **로깅** | Python logging (표준 라이브러리) | 내장 | 콘솔 출력, 추가 의존성 없음 |
| **포맷** | 구조화된 텍스트 | — | timestamp, request_id, level, message |

### 로깅 설정
```python
# 로그 포맷
LOG_FORMAT = "%(asctime)s | %(levelname)s | %(name)s | %(message)s"
LOG_LEVEL = "INFO"  # 환경변수로 조정 가능
```

---

## 8. 실시간 통신

| 구성 요소 | 선택 | 버전 | 근거 |
|---|---|---|---|
| **SSE** | sse-starlette | 2.1+ | FastAPI/Starlette SSE 지원 |
| **이벤트 큐** | asyncio.Queue | 내장 | 인메모리 Pub/Sub, 매장별 채널 |

---

## 9. 설정 관리

| 구성 요소 | 선택 | 버전 | 근거 |
|---|---|---|---|
| **설정** | pydantic-settings | 2.6+ | 환경 변수 기반, 타입 안전 |
| **환경 파일** | .env | — | python-dotenv 통합 |

### 환경 변수 목록
```
# 필수
DATABASE_URL=sqlite+aiosqlite:///./data/bakery.db
JWT_SECRET_KEY=<랜덤 시크릿>

# CORS
ALLOWED_ORIGINS=http://localhost:3000,http://localhost:3001

# 이미지 스토리지
IMAGE_STORAGE_TYPE=local  # local | s3
IMAGE_UPLOAD_DIR=./uploads
AWS_S3_BUCKET=<버킷명>
AWS_REGION=ap-northeast-2

# 로깅
LOG_LEVEL=INFO

# Rate Limiting
RATE_LIMIT_DEFAULT=60/minute
RATE_LIMIT_LOGIN=10/minute
```

---

## 10. 전체 의존성 요약

### 프로덕션 의존성
```toml
[tool.poetry.dependencies]
python = "^3.12"
fastapi = "^0.115.0"
uvicorn = {extras = ["standard"], version = "^0.32.0"}
aiosqlite = "^0.20.0"
pyjwt = "^2.9.0"
passlib = {extras = ["bcrypt"], version = "^1.7.4"}
slowapi = "^0.1.9"
sse-starlette = "^2.1.0"
pydantic-settings = "^2.6.0"
pillow = "^10.4.0"
python-multipart = "^0.0.12"
boto3 = "^1.35.0"
```

### 개발 의존성
```toml
[tool.poetry.group.dev.dependencies]
pytest = "^8.3.0"
pytest-asyncio = "^0.24.0"
httpx = "^0.27.0"
pytest-cov = "^6.0.0"
```

---

## 11. 프로젝트 구조 (확정)

```
backend/
+-- pyproject.toml
+-- poetry.lock
+-- .env
+-- .env.example
+-- app/
|   +-- __init__.py
|   +-- main.py              # FastAPI 앱 엔트리포인트
|   +-- config.py             # pydantic-settings 설정
|   +-- database.py           # DatabaseManager (aiosqlite)
|   +-- models/               # DB 테이블 정의 (SQL)
|   |   +-- __init__.py
|   |   +-- schema.sql        # DDL 스크립트
|   +-- schemas/              # Pydantic 요청/응답 스키마
|   |   +-- __init__.py
|   |   +-- auth.py
|   |   +-- menu.py
|   |   +-- order.py
|   |   +-- table.py
|   |   +-- common.py
|   +-- repositories/         # 데이터 액세스 레이어
|   |   +-- __init__.py
|   |   +-- base.py
|   |   +-- store_repository.py
|   |   +-- table_repository.py
|   |   +-- menu_repository.py
|   |   +-- order_repository.py
|   |   +-- order_history_repository.py
|   |   +-- session_repository.py
|   +-- services/             # 비즈니스 로직 레이어
|   |   +-- __init__.py
|   |   +-- auth_service.py
|   |   +-- store_service.py
|   |   +-- table_service.py
|   |   +-- menu_service.py
|   |   +-- order_service.py
|   |   +-- order_history_service.py
|   |   +-- sse_service.py
|   |   +-- image_storage_service.py
|   +-- routers/              # API 라우터
|   |   +-- __init__.py
|   |   +-- customer_auth.py
|   |   +-- customer_menu.py
|   |   +-- customer_order.py
|   |   +-- admin_auth.py
|   |   +-- admin_order.py
|   |   +-- admin_table.py
|   |   +-- admin_menu.py
|   |   +-- sse.py
|   +-- middleware/            # 미들웨어
|   |   +-- __init__.py
|   |   +-- security.py       # 보안 헤더, CORS
|   |   +-- auth.py           # 인증 미들웨어
|   |   +-- error_handler.py  # 글로벌 에러 핸들러
|   +-- utils/                # 유틸리티
|   |   +-- __init__.py
|   |   +-- jwt_handler.py
|   |   +-- password_hasher.py
|   |   +-- rate_limiter.py
|   |   +-- logger.py
+-- tests/
|   +-- __init__.py
|   +-- conftest.py           # 테스트 픽스처 (인메모리 DB 등)
|   +-- test_services/
|   |   +-- __init__.py
|   |   +-- test_auth_service.py
|   |   +-- test_order_service.py
|   |   +-- test_menu_service.py
|   |   +-- test_table_service.py
|   +-- test_repositories/
|   |   +-- __init__.py
|   |   +-- test_order_repository.py
|   |   +-- test_menu_repository.py
|   |   +-- test_session_repository.py
+-- seed_data.py              # 시드 데이터 스크립트
```
