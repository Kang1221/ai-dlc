# 도메인 엔티티 — 빵집 테이블오더 서비스

---

## 1. 엔티티 관계 다이어그램

```
+----------+       +----------+       +----------+
|  Store   |1----N |  Table   |1----N |  Session |
+----------+       +----------+       +----------+
|1                                    |1
|                                     |
|N                                    |N
+----------+       +----------+       +----------+
|  Admin   |       |  Menu    |       |  Order   |
+----------+       +----------+       +----------+
                                      |1
                                      |
                                      |N
                                      +----------+
                                      | OrderItem|
                                      +----------+

+----------+       +--------------+
|  Order   |------>| OrderHistory |  (이용 완료 시 아카이브)
+----------+       +--------------+
                   |1
                   |
                   |N
                   +--------------------+
                   | OrderHistoryItem   |
                   +--------------------+
```

---

## 2. 엔티티 정의

### Store (매장)

| 필드 | 타입 | 제약조건 | 설명 |
|---|---|---|---|
| id | INTEGER | PK, AUTO_INCREMENT | 매장 고유 ID |
| store_identifier | TEXT | UNIQUE, NOT NULL | 매장 식별자 (로그인용) |
| name | TEXT | NOT NULL | 매장명 |
| created_at | TEXT | NOT NULL | 생성 시각 (ISO 8601) |
| updated_at | TEXT | NOT NULL | 수정 시각 (ISO 8601) |

### Admin (관리자)

| 필드 | 타입 | 제약조건 | 설명 |
|---|---|---|---|
| id | INTEGER | PK, AUTO_INCREMENT | 관리자 고유 ID |
| store_id | INTEGER | FK(Store.id), NOT NULL | 소속 매장 |
| username | TEXT | NOT NULL | 사용자명 |
| password_hash | TEXT | NOT NULL | bcrypt 해시된 비밀번호 |
| login_attempts | INTEGER | DEFAULT 0 | 연속 로그인 실패 횟수 |
| locked_until | TEXT | NULLABLE | 잠금 해제 시각 |
| created_at | TEXT | NOT NULL | 생성 시각 |
| updated_at | TEXT | NOT NULL | 수정 시각 |

**UNIQUE**: (store_id, username)

### Table (테이블)

| 필드 | 타입 | 제약조건 | 설명 |
|---|---|---|---|
| id | INTEGER | PK, AUTO_INCREMENT | 테이블 고유 ID |
| store_id | INTEGER | FK(Store.id), NOT NULL | 소속 매장 |
| table_number | INTEGER | NOT NULL | 테이블 번호 |
| password_hash | TEXT | NOT NULL | bcrypt 해시된 비밀번호 |
| created_at | TEXT | NOT NULL | 생성 시각 |
| updated_at | TEXT | NOT NULL | 수정 시각 |

**UNIQUE**: (store_id, table_number)

### Session (테이블 세션)

| 필드 | 타입 | 제약조건 | 설명 |
|---|---|---|---|
| id | TEXT | PK | 세션 UUID |
| store_id | INTEGER | FK(Store.id), NOT NULL | 소속 매장 |
| table_id | INTEGER | FK(Table.id), NOT NULL | 테이블 |
| started_at | TEXT | NOT NULL | 세션 시작 시각 |
| ended_at | TEXT | NULLABLE | 세션 종료 시각 (이용 완료) |
| is_active | INTEGER | DEFAULT 1 | 활성 여부 (1=활성, 0=종료) |

### Menu (메뉴)

| 필드 | 타입 | 제약조건 | 설명 |
|---|---|---|---|
| id | INTEGER | PK, AUTO_INCREMENT | 메뉴 고유 ID |
| store_id | INTEGER | FK(Store.id), NOT NULL | 소속 매장 |
| name | TEXT | NOT NULL | 메뉴명 |
| price | INTEGER | NOT NULL, CHECK(price > 0) | 가격 (원) |
| description | TEXT | NULLABLE | 메뉴 설명 |
| category | TEXT | NOT NULL | 카테고리 (BREAD/CAKE/SANDWICH/BEVERAGE/DESSERT) |
| image_url | TEXT | NULLABLE | 이미지 URL |
| display_order | INTEGER | DEFAULT 0 | 노출 순서 |
| created_at | TEXT | NOT NULL | 생성 시각 |
| updated_at | TEXT | NOT NULL | 수정 시각 |

### Order (주문)

| 필드 | 타입 | 제약조건 | 설명 |
|---|---|---|---|
| id | INTEGER | PK, AUTO_INCREMENT | 주문 고유 ID |
| store_id | INTEGER | FK(Store.id), NOT NULL | 소속 매장 |
| table_id | INTEGER | FK(Table.id), NOT NULL | 테이블 |
| session_id | TEXT | FK(Session.id), NOT NULL | 세션 |
| order_number | TEXT | NOT NULL | 주문 번호 (표시용) |
| status | TEXT | NOT NULL, DEFAULT 'PENDING' | 주문 상태 |
| total_amount | INTEGER | NOT NULL | 총 주문 금액 |
| created_at | TEXT | NOT NULL | 주문 시각 |
| updated_at | TEXT | NOT NULL | 수정 시각 |

**status 허용값**: PENDING, ACCEPTED, PREPARING, COMPLETED

### OrderItem (주문 항목)

| 필드 | 타입 | 제약조건 | 설명 |
|---|---|---|---|
| id | INTEGER | PK, AUTO_INCREMENT | 항목 고유 ID |
| order_id | INTEGER | FK(Order.id), NOT NULL | 소속 주문 |
| menu_id | INTEGER | FK(Menu.id), NOT NULL | 메뉴 |
| menu_name | TEXT | NOT NULL | 주문 시점 메뉴명 (스냅샷) |
| quantity | INTEGER | NOT NULL, CHECK(quantity > 0) | 수량 |
| unit_price | INTEGER | NOT NULL | 주문 시점 단가 (스냅샷) |
| subtotal | INTEGER | NOT NULL | 소계 (unit_price * quantity) |

### OrderHistory (과거 주문 이력)

| 필드 | 타입 | 제약조건 | 설명 |
|---|---|---|---|
| id | INTEGER | PK, AUTO_INCREMENT | 이력 고유 ID |
| store_id | INTEGER | NOT NULL | 매장 |
| table_id | INTEGER | NOT NULL | 테이블 |
| session_id | TEXT | NOT NULL | 세션 |
| order_number | TEXT | NOT NULL | 주문 번호 |
| status | TEXT | NOT NULL | 최종 주문 상태 |
| total_amount | INTEGER | NOT NULL | 총 금액 |
| ordered_at | TEXT | NOT NULL | 원래 주문 시각 |
| completed_at | TEXT | NOT NULL | 이용 완료 시각 |

### OrderHistoryItem (과거 주문 항목)

| 필드 | 타입 | 제약조건 | 설명 |
|---|---|---|---|
| id | INTEGER | PK, AUTO_INCREMENT | 항목 고유 ID |
| order_history_id | INTEGER | FK(OrderHistory.id), NOT NULL | 소속 이력 |
| menu_name | TEXT | NOT NULL | 메뉴명 |
| quantity | INTEGER | NOT NULL | 수량 |
| unit_price | INTEGER | NOT NULL | 단가 |
| subtotal | INTEGER | NOT NULL | 소계 |

---

## 3. 고정 카테고리 정의

| 코드 | 한글명 | 영문명 |
|---|---|---|
| BREAD | 빵 | Bread |
| CAKE | 케이크 | Cake |
| SANDWICH | 샌드위치 | Sandwich |
| BEVERAGE | 음료 | Beverage |
| DESSERT | 디저트 | Dessert |

---

## 4. 주문 상태 정의

| 코드 | 한글명 | 설명 |
|---|---|---|
| PENDING | 대기중 | 고객이 주문 생성 직후 |
| ACCEPTED | 접수 | 관리자가 주문 확인/접수 |
| PREPARING | 준비중 | 빵/음료 준비 시작 |
| COMPLETED | 완료 | 준비 완료, 서빙 |
