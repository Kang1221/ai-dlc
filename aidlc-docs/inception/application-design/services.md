# 서비스 레이어 설계 — 빵집 테이블오더 서비스

---

## 1. 서비스 아키텍처 개요

```
+------------------+     +------------------+
| frontend-customer|     | frontend-admin   |
| (Next.js)        |     | (Next.js)        |
+--------+---------+     +--------+---------+
         |                         |
         v                         v
+------------------------------------------------+
|              FastAPI Backend                    |
|  +------------------------------------------+  |
|  |          API Router Layer                 |  |
|  |  /api/customer/*    /api/admin/*          |  |
|  +------------------------------------------+  |
|  |          Middleware Layer                  |  |
|  |  Auth | Security Headers | Rate Limit     |  |
|  +------------------------------------------+  |
|  |          Service Layer                    |  |
|  |  AuthService | OrderService | MenuService |  |
|  |  TableService | SSEService | ImageService |  |
|  +------------------------------------------+  |
|  |          Data Access Layer                |  |
|  |  Repositories (aiosqlite)                 |  |
|  +------------------------------------------+  |
|  |          Database (SQLite)                |  |
|  +------------------------------------------+  |
+------------------------------------------------+
```

---

## 2. 서비스 정의

### 2.1 AuthService
- **책임**: 인증/인가 전체 관리
- **의존**: StoreRepository, PasswordHasher, JWTHandler, RateLimiter
- **오케스트레이션**:
  - 테이블 로그인: 매장 검증 → 테이블 검증 → 비밀번호 확인 → 토큰 발급
  - 관리자 로그인: 매장 검증 → 자격 증명 확인 → 시도 횟수 확인 → 토큰 발급

### 2.2 OrderService
- **책임**: 주문 생성, 상태 관리, 삭제
- **의존**: OrderRepository, TableService, SSEService
- **오케스트레이션**:
  - 주문 생성: 세션 확인 → 메뉴 유효성 검증 → 주문 저장 → SSE 이벤트 발행
  - 상태 변경: 주문 조회 → 상태 전이 검증 → 상태 업데이트 → SSE 이벤트 발행
  - 주문 삭제: 주문 조회 → 삭제 → 총액 재계산 → SSE 이벤트 발행

### 2.3 TableService
- **책임**: 테이블 설정, 세션 라이프사이클 관리
- **의존**: TableRepository, SessionRepository, OrderHistoryService
- **오케스트레이션**:
  - 이용 완료: 세션 조회 → 주문 이력 아카이브 → 세션 종료 → 테이블 리셋

### 2.4 MenuService
- **책임**: 메뉴 CRUD, 카테고리 관리
- **의존**: MenuRepository, ImageStorageService
- **오케스트레이션**:
  - 메뉴 등록: 입력 검증 → 이미지 업로드(선택) → 메뉴 저장
  - 메뉴 삭제: 메뉴 조회 → 이미지 삭제(선택) → 메뉴 삭제

### 2.5 SSEService
- **책임**: 실시간 이벤트 발행/구독
- **의존**: 없음 (인메모리 이벤트 큐)
- **패턴**: Pub/Sub — 매장별 이벤트 채널
- **이벤트 유형**:
  - `order_created`: 새 주문 생성
  - `order_status_changed`: 주문 상태 변경
  - `order_deleted`: 주문 삭제

### 2.6 ImageStorageService
- **책임**: 이미지 업로드/삭제 (환경별 추상화)
- **의존**: S3Client (프로덕션) 또는 LocalFileSystem (개발)
- **패턴**: Strategy 패턴 — 환경 설정에 따라 구현체 선택

### 2.7 OrderHistoryService
- **책임**: 과거 주문 이력 관리
- **의존**: OrderHistoryRepository, OrderRepository
- **오케스트레이션**:
  - 아카이브: 세션 주문 조회 → 이력 테이블로 복사 → 원본 주문 삭제

---

## 3. 서비스 간 상호작용

### 3.1 주문 생성 흐름
```
CustomerOrderRouter
    --> OrderService.create_order()
        --> TableService.get_current_session()  (세션 확인)
        --> MenuService.get_menu()              (메뉴 유효성)
        --> OrderRepository.create()            (주문 저장)
        --> SSEService.publish_order_event()     (실시간 알림)
```

### 3.2 테이블 이용 완료 흐름
```
AdminTableRouter
    --> TableService.end_session()
        --> SessionRepository.find_active()           (활성 세션 조회)
        --> OrderHistoryService.archive_session_orders() (이력 아카이브)
            --> OrderRepository.find_by_session()     (세션 주문 조회)
            --> OrderHistoryRepository.create()        (이력 저장)
            --> OrderRepository.delete()               (원본 삭제)
        --> SessionRepository.update()                 (세션 종료)
```

### 3.3 실시간 모니터링 흐름
```
AdminDashboard (frontend-admin)
    --> SSERouter (EventSource 연결)
        --> SSEService.subscribe(store_id)
            --> AsyncGenerator[SSEEvent] (이벤트 스트림)

OrderService (주문 변경 시)
    --> SSEService.publish_order_event()
        --> 구독 중인 모든 관리자 클라이언트에 이벤트 전달
```
