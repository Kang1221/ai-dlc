# NFR Design Patterns — bakery-table-order (Unit 1: Backend API)

---

## 1. 인증/인가 패턴

### 1.1 JWT 인증 Depends 패턴
- **방식**: FastAPI `Depends()` 함수로 각 라우터에서 명시적 선언
- **구현**: `get_current_table_user()`, `get_current_admin_user()` 두 개의 Depends 함수

```
라우터 호출 흐름:

CustomerMenuRouter.get_menus()
  --> Depends(get_current_table_user)
      --> Authorization 헤더에서 Bearer 토큰 추출
      --> JWTHandler.verify_token(token)
      --> 토큰 페이로드에서 store_id, table_id, role 추출
      --> role == "table" 검증
      --> TokenPayload 반환
  --> MenuService.get_menus(store_id)

AdminOrderRouter.update_status()
  --> Depends(get_current_admin_user)
      --> Authorization 헤더에서 Bearer 토큰 추출
      --> JWTHandler.verify_token(token)
      --> 토큰 페이로드에서 store_id, admin_id, role 추출
      --> role == "admin" 검증
      --> TokenPayload 반환
  --> OrderService.update_order_status(store_id, order_id, status)
```

### 1.2 매장 격리 패턴 (Store Scoping)
- **방식**: 모든 서비스/리포지토리 메서드에 `store_id` 파라미터 필수
- **적용 지점**: 인증 Depends에서 추출한 `store_id`를 서비스 레이어로 전달
- **DB 쿼리**: 모든 SELECT/UPDATE/DELETE에 `WHERE store_id = ?` 조건 포함

```
매장 격리 흐름:

1. 클라이언트 요청 → JWT 토큰 포함
2. Depends(get_current_table_user) → store_id 추출
3. 라우터 → service.method(store_id=token.store_id, ...)
4. 서비스 → repository.method(store_id=store_id, ...)
5. 리포지토리 → SQL: WHERE store_id = ? AND ...
```

### 1.3 로그인 시도 제한 패턴
- **방식**: 인메모리 딕셔너리 기반 (소규모 서비스)
- **키**: `{store_id}:{username}` (관리자)
- **값**: `{attempts: int, locked_until: datetime | None}`
- **규칙**: 5회 연속 실패 → 30분 잠금, 성공 시 리셋

```
로그인 시도 제한 흐름:

1. 로그인 요청 수신
2. check_login_attempts(identifier) 호출
   - locked_until > 현재 시각 → 거부 (423 Locked)
   - locked_until 만료 → 시도 횟수 리셋
3. 비밀번호 검증
4. 실패 시: record_login_attempt(identifier, success=False)
   - attempts += 1
   - attempts >= 5 → locked_until = 현재 + 30분
5. 성공 시: record_login_attempt(identifier, success=True)
   - attempts = 0, locked_until = None
```

---

## 2. Rate Limiting 패턴

### 2.1 IP 기반 Rate Limiting
- **라이브러리**: slowapi (Starlette 기반)
- **전략**: 모든 공개 API에 기본 Rate Limit 적용
- **차등 적용**: 로그인 엔드포인트는 강화된 제한

```
Rate Limiting 설정:

기본 API:     60 requests/minute (IP 기반)
로그인 API:   10 requests/minute (IP 기반)

초과 시 응답: 429 Too Many Requests
  {"detail": "Rate limit exceeded. Try again later."}
```

### 2.2 적용 방식
- **slowapi Limiter**: 앱 레벨에서 초기화
- **데코레이터**: 각 라우터 함수에 `@limiter.limit()` 적용
- **로그인 라우터**: 별도 강화 제한 적용

---

## 3. 입력 검증 패턴

### 3.1 Pydantic v2 스키마 계층
- **요청 스키마**: `*Create`, `*Update` 접미사 (예: `MenuCreate`, `MenuUpdate`)
- **응답 스키마**: `*Response` 접미사 (예: `MenuResponse`, `OrderResponse`)
- **내부 모델**: 서비스 레이어 간 데이터 전달용

```
스키마 계층:

schemas/
  auth.py:
    - TableSetupRequest(store_identifier, table_number, password)
    - TableLoginRequest(store_identifier, table_number, password)
    - AdminLoginRequest(store_identifier, username, password)
    - TokenResponse(access_token, token_type)
    - TokenPayload(store_id, table_id?, admin_id?, role)

  menu.py:
    - MenuCreate(name, price, description?, category, image_url?, display_order?)
    - MenuUpdate(name?, price?, description?, category?, image_url?, display_order?)
    - MenuResponse(id, name, price, description, category, image_url, display_order)
    - MenuOrderUpdate(menu_id, display_order)

  order.py:
    - OrderItemCreate(menu_id, quantity)
    - OrderCreate(items: list[OrderItemCreate])
    - OrderResponse(id, order_number, status, total_amount, items, created_at)
    - OrderStatusUpdate(status)

  table.py:
    - TableResponse(id, table_number)
    - SessionResponse(id, started_at, ended_at?, is_active)
    - OrderHistoryResponse(id, order_number, status, total_amount, ordered_at, completed_at, items)

  common.py:
    - PaginatedResponse(items, total, page, size)
```

### 3.2 검증 규칙 적용
- **Field 제약**: `Field(min_length=1, max_length=100)` 등 Pydantic Field 활용
- **Enum 검증**: `category: CategoryEnum`, `status: OrderStatusEnum`
- **커스텀 검증**: `@field_validator` 데코레이터로 복잡한 규칙 적용

---

## 4. 에러 처리 패턴

### 4.1 글로벌 에러 핸들러 (Fail-Closed)
- **방식**: FastAPI `@app.exception_handler()` 등록
- **원칙**: 미처리 예외 시 접근 거부 (500 Internal Server Error, 안전한 메시지)
- **스택 트레이스**: 프로덕션에서 절대 노출 금지

```
에러 핸들러 계층:

1. 비즈니스 예외 (커스텀):
   - NotFoundException → 404 {"detail": "리소스를 찾을 수 없습니다"}
   - UnauthorizedException → 401 {"detail": "인증이 필요합니다"}
   - ForbiddenException → 403 {"detail": "접근 권한이 없습니다"}
   - ConflictException → 409 {"detail": "충돌이 발생했습니다"}
   - ValidationException → 422 {"detail": "입력값이 올바르지 않습니다"}
   - RateLimitException → 429 {"detail": "요청 제한을 초과했습니다"}

2. Pydantic ValidationError → 422 (FastAPI 기본 처리)

3. 미처리 예외 (Exception) → 500 {"detail": "서버 내부 오류가 발생했습니다"}
   - 로그에 상세 정보 기록 (스택 트레이스 포함)
   - 클라이언트에는 일반 메시지만 반환
```

### 4.2 커스텀 예외 클래스
```
예외 클래스 구조:

AppException (base)
  +-- NotFoundException (404)
  +-- UnauthorizedException (401)
  +-- ForbiddenException (403)
  +-- ConflictException (409)
  +-- ValidationException (422)
  +-- RateLimitException (429)
```

---

## 5. 트랜잭션 관리 패턴

### 5.1 요청별 커넥션 + 트랜잭션
- **방식**: 각 API 요청마다 새 aiosqlite 커넥션 생성/해제
- **트랜잭션**: 서비스 레이어에서 명시적 트랜잭션 관리
- **정리**: try/finally로 커넥션 반드시 해제

```
트랜잭션 흐름:

async def create_order(...):
    conn = await get_connection()
    try:
        await conn.execute("BEGIN")
        order = await order_repo.create(conn, order_data)
        for item in items:
            await order_repo.create_item(conn, order.id, item)
        await conn.execute("COMMIT")
        return order
    except Exception:
        await conn.execute("ROLLBACK")
        raise
    finally:
        await conn.close()
```

### 5.2 원자적 연산이 필요한 흐름
| 흐름 | 원자적 범위 |
|---|---|
| 주문 생성 | Order + OrderItem 생성 |
| 이용 완료 | OrderHistory 아카이브 + Order/OrderItem 삭제 + Session 종료 |
| 주문 삭제 | OrderItem 삭제 + Order 삭제 |

---

## 6. SSE Pub/Sub 패턴

### 6.1 인메모리 이벤트 큐
- **방식**: 매장별 `asyncio.Queue` 리스트 관리
- **구독**: 관리자 SSE 연결 시 해당 매장 큐 리스트에 추가
- **발행**: 이벤트 발생 시 해당 매장의 모든 큐에 push
- **해제**: 연결 끊김 시 큐 리스트에서 제거

```
SSE 구독/발행 구조:

_subscribers: dict[int, list[asyncio.Queue]]
  # key: store_id, value: 구독자 큐 리스트

subscribe(store_id):
  queue = asyncio.Queue()
  _subscribers[store_id].append(queue)
  try:
      while True:
          event = await queue.get()
          yield event  # SSE 스트림으로 전달
  finally:
      _subscribers[store_id].remove(queue)

publish(store_id, event_type, data):
  for queue in _subscribers.get(store_id, []):
      try:
          queue.put_nowait(SSEEvent(event_type, data))
      except asyncio.QueueFull:
          pass  # 개별 구독자 에러 격리
```

### 6.2 이벤트 형식
```json
{
  "event": "order_created",
  "data": {
    "order_id": 1,
    "table_id": 3,
    "table_number": 3,
    "order_number": "ORD-20260430-0001",
    "status": "PENDING",
    "total_amount": 15000,
    "items": [
      {"menu_name": "크루아상", "quantity": 2, "unit_price": 4500},
      {"menu_name": "아메리카노", "quantity": 1, "unit_price": 6000}
    ]
  }
}
```

---

## 7. 이미지 보안 파이프라인 패턴

### 7.1 검증 → 리사이징 → 재인코딩 파이프라인
```
이미지 업로드 파이프라인:

1. 파일 크기 검증 (최대 5MB)
2. 파일 확장자 검증 (jpeg, jpg, png, webp)
3. MIME 타입 검증 (Content-Type 헤더)
4. 매직 바이트 검증:
   - JPEG: FF D8 FF
   - PNG: 89 50 4E 47
   - WebP: 52 49 46 46 ... 57 45 42 50
5. Pillow로 이미지 열기 (손상 파일 감지)
6. 리사이징 (최대 1920x1920, 비율 유지)
7. 재인코딩 (원본 형식으로 재저장 → 악성 메타데이터/코드 제거)
8. 파일명 생성: {store_id}/{uuid}.{ext}
9. 스토리지 저장 (로컬 또는 S3)
```

### 7.2 스토리지 Strategy 패턴
```
ImageStorageService (인터페이스)
  +-- LocalImageStorage (개발: uploads/ 디렉토리)
  +-- S3ImageStorage (프로덕션: boto3 S3 업로드)

선택 기준: IMAGE_STORAGE_TYPE 환경 변수 (local | s3)
```

---

## 8. HTTP 보안 헤더 패턴

### 8.1 SecurityHeadersMiddleware
- **방식**: Starlette Middleware로 모든 응답에 보안 헤더 추가

```
보안 헤더 설정:

Content-Security-Policy: default-src 'self'
Strict-Transport-Security: max-age=31536000; includeSubDomains
X-Content-Type-Options: nosniff
X-Frame-Options: DENY
Referrer-Policy: strict-origin-when-cross-origin
```

---

## 9. 로깅 패턴

### 9.1 구조화된 콘솔 로깅
- **방식**: Python 표준 logging 모듈
- **포맷**: `timestamp | level | logger_name | message`
- **민감 데이터 제외**: 비밀번호, 토큰, PII 로그 출력 금지

```
로깅 설정:

LOG_FORMAT = "%(asctime)s | %(levelname)s | %(name)s | %(message)s"
LOG_LEVEL = INFO (환경변수로 조정)

로그 예시:
2026-04-30 10:15:30 | INFO | app.services.order | Order created: ORD-20260430-0001, table_id=3
2026-04-30 10:15:31 | INFO | app.services.sse | SSE event published: order_created, store_id=1
2026-04-30 10:16:00 | WARNING | app.services.auth | Login failed: store_id=1, username=admin
2026-04-30 10:16:05 | ERROR | app.middleware.error | Unhandled exception: ValueError(...)
```

---

## 10. 미들웨어 스택 순서

```
요청 흐름 (위에서 아래로):

1. SecurityHeadersMiddleware  — 보안 헤더 추가
2. CORSMiddleware             — CORS 처리
3. RateLimitMiddleware        — Rate Limiting (slowapi)
4. GlobalErrorHandler         — 미처리 예외 캐치
5. FastAPI Router             — 라우팅
6. Depends(auth)              — 인증 검증 (라우터별)
7. Service Layer              — 비즈니스 로직
8. Repository Layer           — DB 접근
```
