# 컴포넌트 의존성 — 빵집 테이블오더 서비스

---

## 1. 의존성 매트릭스

### 서비스 → Repository 의존성

| Service | StoreRepo | TableRepo | MenuRepo | OrderRepo | OrderHistoryRepo | SessionRepo |
|---|---|---|---|---|---|---|
| AuthService | O | O | - | - | - | - |
| StoreService | O | - | - | - | - | - |
| TableService | - | O | - | - | - | O |
| MenuService | - | - | O | - | - | - |
| OrderService | - | - | O | O | - | - |
| OrderHistoryService | - | - | - | O | O | - |

### 서비스 → 서비스 의존성

| Service | AuthService | TableService | MenuService | OrderService | OrderHistoryService | SSEService | ImageStorageService |
|---|---|---|---|---|---|---|---|
| AuthService | - | - | - | - | - | - | - |
| TableService | - | - | - | - | O | - | - |
| MenuService | - | - | - | - | - | - | O |
| OrderService | - | O | O | - | - | O | - |
| OrderHistoryService | - | - | - | - | - | - | - |
| SSEService | - | - | - | - | - | - | - |
| ImageStorageService | - | - | - | - | - | - | - |

### 라우터 → 서비스 의존성

| Router | AuthService | StoreService | TableService | MenuService | OrderService | OrderHistoryService | SSEService | ImageStorageService |
|---|---|---|---|---|---|---|---|---|
| CustomerAuthRouter | O | O | O | - | - | - | - | - |
| CustomerMenuRouter | - | - | - | O | - | - | - | - |
| CustomerOrderRouter | - | - | O | - | O | - | - | - |
| AdminAuthRouter | O | O | - | - | - | - | - | - |
| AdminOrderRouter | - | - | - | - | O | - | - | - |
| AdminTableRouter | - | - | O | - | - | O | - | - |
| AdminMenuRouter | - | - | - | O | - | - | - | O |
| SSERouter | - | - | - | - | - | - | O | - |

---

## 2. 통신 패턴

### 2.1 프론트엔드 → 백엔드
- **프로토콜**: HTTP/HTTPS (REST API)
- **데이터 형식**: JSON
- **인증**: JWT Bearer Token (Authorization 헤더)
- **실시간**: SSE (EventSource API, 관리자 대시보드)

### 2.2 백엔드 내부
- **서비스 간**: 직접 메서드 호출 (동일 프로세스)
- **서비스 → Repository**: 직접 메서드 호출
- **SSE 이벤트**: 인메모리 Pub/Sub (asyncio.Queue)

### 2.3 백엔드 → 외부
- **이미지 스토리지**: AWS S3 SDK (프로덕션) / 로컬 파일 시스템 (개발)
- **데이터베이스**: aiosqlite (비동기 SQLite)

---

## 3. 데이터 흐름

### 3.1 고객 주문 흐름
```
[고객 태블릿]
    |
    | POST /api/customer/orders
    | (JWT: table token)
    v
[CustomerOrderRouter]
    |
    v
[OrderService]
    |-- TableService.get_current_session()
    |-- MenuService.get_menu() (가격 검증)
    |-- OrderRepository.create()
    |-- SSEService.publish_order_event()
    |
    v
[관리자 대시보드] <-- SSE stream
```

### 3.2 관리자 모니터링 흐름
```
[관리자 브라우저]
    |
    | GET /api/admin/sse/orders (EventSource)
    | (JWT: admin token)
    v
[SSERouter]
    |
    v
[SSEService.subscribe(store_id)]
    |
    | <-- 이벤트 발생 시 -->
    |
    v
[AsyncGenerator] --> SSE Event --> [관리자 브라우저]
```

### 3.3 테이블 이용 완료 흐름
```
[관리자 브라우저]
    |
    | POST /api/admin/tables/:id/complete
    | (JWT: admin token)
    v
[AdminTableRouter]
    |
    v
[TableService.end_session()]
    |-- OrderHistoryService.archive_session_orders()
    |   |-- OrderRepository.find_by_session()
    |   |-- OrderHistoryRepository.create() (이력 저장)
    |   |-- OrderRepository.delete() (원본 삭제)
    |-- SessionRepository.update() (세션 종료)
    |
    v
[응답: 성공/실패]
```
