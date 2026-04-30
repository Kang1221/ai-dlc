# Logical Components — bakery-table-order (Unit 1: Backend API)

---

## 1. 컴포넌트 아키텍처 개요

```
+----------------------------------------------------------+
|                    FastAPI Application                    |
+----------------------------------------------------------+
|                   Middleware Stack                        |
|  +----------------------------------------------------+  |
|  | SecurityHeaders | CORS | RateLimit | ErrorHandler  |  |
|  +----------------------------------------------------+  |
+----------------------------------------------------------+
|                    Router Layer                           |
|  +----------------------------------------------------+  |
|  | CustomerAuth | CustomerMenu | CustomerOrder        |  |
|  | AdminAuth | AdminOrder | AdminTable | AdminMenu    |  |
|  | SSE                                                |  |
|  +----------------------------------------------------+  |
|  | Depends: get_current_table_user                    |  |
|  | Depends: get_current_admin_user                    |  |
|  +----------------------------------------------------+  |
+----------------------------------------------------------+
|                   Service Layer                           |
|  +----------------------------------------------------+  |
|  | AuthService | StoreService | TableService          |  |
|  | MenuService | OrderService | OrderHistoryService   |  |
|  | SSEService | ImageStorageService                   |  |
|  +----------------------------------------------------+  |
+----------------------------------------------------------+
|                 Repository Layer                          |
|  +----------------------------------------------------+  |
|  | StoreRepo | TableRepo | MenuRepo | OrderRepo      |  |
|  | OrderHistoryRepo | SessionRepo                     |  |
|  +----------------------------------------------------+  |
+----------------------------------------------------------+
|                Infrastructure Layer                       |
|  +----------------------------------------------------+  |
|  | DatabaseManager | JWTHandler | PasswordHasher      |  |
|  | RateLimiter | Logger | Config                      |  |
|  +----------------------------------------------------+  |
+----------------------------------------------------------+
|                    Data Store                             |
|  +----------------------------------------------------+  |
|  | SQLite (WAL mode) | Local FS / S3 (Images)         |  |
|  +----------------------------------------------------+  |
+----------------------------------------------------------+
```

---

## 2. 인프라 컴포넌트 상세

### 2.1 DatabaseManager
- **책임**: aiosqlite 커넥션 생성/해제, 스키마 초기화, WAL 모드 설정
- **패턴**: 요청별 커넥션 (각 요청마다 새 커넥션 생성/해제)
- **초기화**: 앱 시작 시 스키마 생성 (CREATE TABLE IF NOT EXISTS)

```
DatabaseManager 인터페이스:

class DatabaseManager:
    db_path: str

    async def initialize():
        # 스키마 생성, WAL 모드 활성화, 인덱스 생성

    async def get_connection() -> aiosqlite.Connection:
        # 새 커넥션 생성, row_factory 설정
        # 호출자가 사용 후 close() 책임

    async def close():
        # 앱 종료 시 정리
```

### 2.2 JWTHandler
- **책임**: JWT 토큰 생성/검증
- **알고리즘**: HS256
- **설정**: JWT_SECRET_KEY (환경변수), 만료 시간 16시간

```
JWTHandler 인터페이스:

class JWTHandler:
    secret_key: str
    algorithm: str = "HS256"

    def create_token(payload: dict, expires_hours: int = 16) -> str
    def verify_token(token: str) -> dict
        # 서명 검증, 만료 확인
        # 실패 시 UnauthorizedException 발생
```

### 2.3 PasswordHasher
- **책임**: bcrypt 해싱/검증
- **라이브러리**: passlib[bcrypt]

```
PasswordHasher 인터페이스:

class PasswordHasher:
    def hash(password: str) -> str
    def verify(password: str, hashed: str) -> bool
```

### 2.4 Config (pydantic-settings)
- **책임**: 환경 변수 기반 설정 관리
- **소스**: .env 파일 + 환경 변수

```
Config 인터페이스:

class Settings(BaseSettings):
    # Database
    database_url: str = "sqlite+aiosqlite:///./data/bakery.db"

    # JWT
    jwt_secret_key: str
    jwt_algorithm: str = "HS256"
    table_token_expire_hours: int = 16
    admin_token_expire_hours: int = 16

    # CORS
    allowed_origins: list[str] = ["http://localhost:3000", "http://localhost:3001"]

    # Image Storage
    image_storage_type: str = "local"  # local | s3
    image_upload_dir: str = "./uploads"
    image_max_size_bytes: int = 5_242_880  # 5MB
    image_max_dimension: int = 1920

    # AWS (optional)
    aws_s3_bucket: str = ""
    aws_region: str = "ap-northeast-2"

    # Rate Limiting
    rate_limit_default: str = "60/minute"
    rate_limit_login: str = "10/minute"

    # Logging
    log_level: str = "INFO"

    model_config = SettingsConfigDict(env_file=".env")
```

### 2.5 Logger
- **책임**: 구조화된 콘솔 로깅
- **방식**: Python 표준 logging 모듈
- **포맷**: `timestamp | level | logger_name | message`

```
Logger 설정:

def setup_logging(log_level: str = "INFO"):
    logging.basicConfig(
        level=log_level,
        format="%(asctime)s | %(levelname)s | %(name)s | %(message)s",
        datefmt="%Y-%m-%d %H:%M:%S"
    )
```

---

## 3. 미들웨어 컴포넌트 상세

### 3.1 SecurityHeadersMiddleware
- **책임**: 모든 응답에 보안 헤더 추가
- **적용**: Starlette BaseHTTPMiddleware

```
SecurityHeadersMiddleware:

응답 헤더 추가:
  Content-Security-Policy: default-src 'self'
  Strict-Transport-Security: max-age=31536000; includeSubDomains
  X-Content-Type-Options: nosniff
  X-Frame-Options: DENY
  Referrer-Policy: strict-origin-when-cross-origin
```

### 3.2 CORSMiddleware
- **책임**: CORS 처리
- **설정**: 환경 변수 `ALLOWED_ORIGINS`에서 origin 목록 로드

```
CORSMiddleware 설정:

allow_origins: Settings.allowed_origins
allow_credentials: True
allow_methods: ["GET", "POST", "PUT", "DELETE"]
allow_headers: ["Authorization", "Content-Type"]
```

### 3.3 GlobalErrorHandler
- **책임**: 미처리 예외 캐치, 안전한 에러 응답 반환
- **원칙**: Fail-closed (에러 시 접근 거부)

```
GlobalErrorHandler:

AppException → 해당 HTTP 상태 코드 + {"detail": message}
ValidationError → 422 + FastAPI 기본 처리
Exception → 500 + {"detail": "서버 내부 오류가 발생했습니다"}
  + 로그에 상세 스택 트레이스 기록
```

---

## 4. 인증 Depends 컴포넌트

### 4.1 get_current_table_user
```
async def get_current_table_user(
    authorization: str = Header(...)
) -> TokenPayload:
    token = extract_bearer_token(authorization)
    payload = jwt_handler.verify_token(token)
    if payload["role"] != "table":
        raise ForbiddenException("테이블 인증이 필요합니다")
    return TokenPayload(**payload)
```

### 4.2 get_current_admin_user
```
async def get_current_admin_user(
    authorization: str = Header(...)
) -> TokenPayload:
    token = extract_bearer_token(authorization)
    payload = jwt_handler.verify_token(token)
    if payload["role"] != "admin":
        raise ForbiddenException("관리자 인증이 필요합니다")
    return TokenPayload(**payload)
```

---

## 5. 서비스 인스턴스 관리

### 5.1 직접 인스턴스화 패턴
- **방식**: 서비스/리포지토리는 모듈 레벨에서 인스턴스 생성
- **의존성**: 서비스가 필요한 리포지토리를 직접 import하여 사용
- **설정**: Config 싱글톤에서 설정값 참조

```
인스턴스 관리 구조:

# config.py
settings = Settings()  # 싱글톤

# database.py
db_manager = DatabaseManager(settings.database_url)

# repositories/ (각 리포지토리 모듈)
store_repo = StoreRepository()
table_repo = TableRepository()
menu_repo = MenuRepository()
order_repo = OrderRepository()
order_history_repo = OrderHistoryRepository()
session_repo = SessionRepository()

# services/ (각 서비스 모듈)
password_hasher = PasswordHasher()
jwt_handler = JWTHandler(settings.jwt_secret_key)
auth_service = AuthService(store_repo, table_repo, password_hasher, jwt_handler)
store_service = StoreService(store_repo)
table_service = TableService(table_repo, session_repo, order_history_service)
menu_service = MenuService(menu_repo, image_storage_service)
order_service = OrderService(order_repo, table_service, menu_service, sse_service)
order_history_service = OrderHistoryService(order_history_repo, order_repo)
sse_service = SSEService()
image_storage_service = ImageStorageService(settings)
```

---

## 6. 데이터 스토어 컴포넌트

### 6.1 SQLite (WAL 모드)
- **파일 경로**: `./data/bakery.db`
- **WAL 모드**: 동시 읽기/쓰기 지원, 비정상 종료 복구
- **초기화**: 앱 시작 시 `PRAGMA journal_mode=WAL` 실행

### 6.2 이미지 스토리지
- **로컬**: `./uploads/{store_id}/{uuid}.{ext}`
- **S3**: `s3://{bucket}/{store_id}/{uuid}.{ext}`
- **전환**: `IMAGE_STORAGE_TYPE` 환경 변수로 선택

---

## 7. 앱 라이프사이클

```
앱 시작 (lifespan):
  1. Settings 로드 (.env)
  2. 로깅 초기화
  3. DatabaseManager 초기화 (스키마 생성, WAL 모드, 인덱스)
  4. 서비스/리포지토리 인스턴스 생성
  5. 미들웨어 등록 (SecurityHeaders, CORS, RateLimit, ErrorHandler)
  6. 라우터 등록 (Customer, Admin, SSE)
  7. Uvicorn 서버 시작

앱 종료 (lifespan):
  1. SSE 구독자 정리
  2. DatabaseManager 종료
  3. 임시 파일 정리
```

---

## 8. 컴포넌트 의존성 매트릭스

| 컴포넌트 | 의존 대상 |
|---|---|
| CustomerAuthRouter | AuthService, get_current_table_user |
| CustomerMenuRouter | MenuService, get_current_table_user |
| CustomerOrderRouter | OrderService, get_current_table_user |
| AdminAuthRouter | AuthService |
| AdminOrderRouter | OrderService, get_current_admin_user |
| AdminTableRouter | TableService, get_current_admin_user |
| AdminMenuRouter | MenuService, ImageStorageService, get_current_admin_user |
| SSERouter | SSEService, get_current_admin_user |
| AuthService | StoreRepository, TableRepository, PasswordHasher, JWTHandler |
| StoreService | StoreRepository |
| TableService | TableRepository, SessionRepository, OrderHistoryService |
| MenuService | MenuRepository, ImageStorageService |
| OrderService | OrderRepository, TableService, MenuService, SSEService |
| OrderHistoryService | OrderHistoryRepository, OrderRepository |
| SSEService | (없음 — 인메모리) |
| ImageStorageService | Settings (스토리지 타입 결정) |
| DatabaseManager | Settings (DB 경로) |
