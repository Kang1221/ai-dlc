# 컴포넌트 메서드 정의 — 빵집 테이블오더 서비스

> **Note**: 상세 비즈니스 로직은 Functional Design 단계에서 정의됩니다.
> 여기서는 메서드 시그니처와 고수준 목적만 정의합니다.

---

## 1. 서비스 레이어 메서드

### AuthService

| 메서드 | Input | Output | 목적 |
|---|---|---|---|
| `register_table(store_id, table_number, password)` | str, int, str | TableToken | 테이블 초기 설정 및 토큰 발급 |
| `login_table(store_id, table_number, password)` | str, int, str | TableToken | 테이블 로그인 |
| `login_admin(store_id, username, password)` | str, str, str | AdminToken | 관리자 로그인 |
| `verify_token(token)` | str | TokenPayload | JWT 토큰 검증 |
| `check_login_attempts(identifier)` | str | bool | 로그인 시도 횟수 확인 |
| `record_login_attempt(identifier, success)` | str, bool | None | 로그인 시도 기록 |

### StoreService

| 메서드 | Input | Output | 목적 |
|---|---|---|---|
| `get_store(store_id)` | str | Store | 매장 정보 조회 |
| `validate_store(store_id)` | str | bool | 매장 존재 여부 확인 |

### TableService

| 메서드 | Input | Output | 목적 |
|---|---|---|---|
| `setup_table(store_id, table_number, password)` | str, int, str | Table | 테이블 초기 설정 |
| `get_table(store_id, table_id)` | str, int | Table | 테이블 정보 조회 |
| `get_tables(store_id)` | str | list[Table] | 매장 전체 테이블 조회 |
| `start_session(store_id, table_id)` | str, int | Session | 테이블 세션 시작 |
| `end_session(store_id, table_id)` | str, int | None | 테이블 이용 완료 처리 |
| `get_current_session(store_id, table_id)` | str, int | Session or None | 현재 활성 세션 조회 |

### MenuService

| 메서드 | Input | Output | 목적 |
|---|---|---|---|
| `get_menus(store_id, category)` | str, str or None | list[Menu] | 메뉴 목록 조회 (카테고리 필터) |
| `get_menu(store_id, menu_id)` | str, int | Menu | 메뉴 상세 조회 |
| `create_menu(store_id, menu_data)` | str, MenuCreate | Menu | 메뉴 등록 |
| `update_menu(store_id, menu_id, menu_data)` | str, int, MenuUpdate | Menu | 메뉴 수정 |
| `delete_menu(store_id, menu_id)` | str, int | None | 메뉴 삭제 |
| `update_menu_order(store_id, menu_orders)` | str, list[MenuOrder] | None | 메뉴 노출 순서 변경 |

### OrderService

| 메서드 | Input | Output | 목적 |
|---|---|---|---|
| `create_order(store_id, table_id, session_id, items)` | str, int, str, list[OrderItem] | Order | 주문 생성 |
| `get_orders(store_id, table_id, session_id)` | str, int, str | list[Order] | 현재 세션 주문 조회 |
| `get_all_orders(store_id)` | str | list[Order] | 매장 전체 주문 조회 (관리자) |
| `update_order_status(store_id, order_id, status)` | str, int, OrderStatus | Order | 주문 상태 변경 |
| `delete_order(store_id, order_id)` | str, int | None | 주문 삭제 |
| `get_table_total(store_id, table_id, session_id)` | str, int, str | int | 테이블 총 주문액 계산 |

### OrderHistoryService

| 메서드 | Input | Output | 목적 |
|---|---|---|---|
| `archive_session_orders(store_id, table_id, session_id)` | str, int, str | None | 세션 주문을 과거 이력으로 이동 |
| `get_history(store_id, table_id, date_from, date_to)` | str, int, date, date | list[OrderHistory] | 과거 주문 내역 조회 |

### SSEService

| 메서드 | Input | Output | 목적 |
|---|---|---|---|
| `subscribe(store_id)` | str | AsyncGenerator[SSEEvent] | SSE 이벤트 스트림 구독 |
| `publish_order_event(store_id, event_type, order)` | str, str, Order | None | 주문 이벤트 발행 |

### ImageStorageService

| 메서드 | Input | Output | 목적 |
|---|---|---|---|
| `upload_image(store_id, file)` | str, UploadFile | str (URL) | 이미지 업로드, URL 반환 |
| `delete_image(image_url)` | str | None | 이미지 삭제 |

---

## 2. 데이터 액세스 레이어 메서드

### Repository 공통 패턴

각 Repository는 다음 기본 메서드를 제공합니다:
- `find_by_id(id)` — ID로 단건 조회
- `find_all(filters)` — 조건부 목록 조회
- `create(data)` — 생성
- `update(id, data)` — 수정
- `delete(id)` — 삭제

### 특수 메서드

| Repository | 메서드 | 목적 |
|---|---|---|
| **OrderRepository** | `find_by_session(session_id)` | 세션별 주문 조회 |
| **OrderRepository** | `find_by_store(store_id)` | 매장별 전체 주문 조회 |
| **OrderRepository** | `calculate_total(table_id, session_id)` | 테이블 총 주문액 |
| **OrderHistoryRepository** | `find_by_date_range(table_id, from, to)` | 날짜 범위 이력 조회 |
| **SessionRepository** | `find_active(table_id)` | 활성 세션 조회 |
| **MenuRepository** | `find_by_category(store_id, category)` | 카테고리별 메뉴 조회 |
| **MenuRepository** | `update_display_order(store_id, orders)` | 노출 순서 업데이트 |
