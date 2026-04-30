# 비즈니스 규칙 — 빵집 테이블오더 서비스

---

## 1. 인증/보안 규칙

### BR-AUTH-01: 비밀번호 해싱
- 모든 비밀번호는 bcrypt로 해싱하여 저장
- 평문 비밀번호는 절대 저장하지 않음

### BR-AUTH-02: JWT 토큰 만료
- 테이블 토큰: 16시간 만료
- 관리자 토큰: 16시간 만료
- 만료된 토큰은 거부

### BR-AUTH-03: 로그인 시도 제한
- 관리자 로그인: 연속 5회 실패 시 30분 잠금
- 잠금 해제 후 시도 횟수 리셋
- 성공 시 시도 횟수 리셋

### BR-AUTH-04: 토큰 페이로드
- 테이블 토큰: store_id, table_id, table_number, role="table"
- 관리자 토큰: store_id, admin_id, username, role="admin"

### BR-AUTH-05: 매장 격리
- 모든 API 요청은 토큰의 store_id로 데이터 접근 범위 제한
- 다른 매장의 데이터에 접근 불가

---

## 2. 주문 규칙

### BR-ORDER-01: 주문 상태 전이
- 순방향: PENDING → ACCEPTED → PREPARING → COMPLETED
- 역방향: COMPLETED → PREPARING → ACCEPTED → PENDING
- 건너뛰기 불가 (예: PENDING → COMPLETED 직접 전이 불가)

### BR-ORDER-02: 주문 금액 스냅샷
- 주문 생성 시점의 메뉴 가격을 OrderItem.unit_price에 저장
- 이후 메뉴 가격 변경은 기존 주문에 영향 없음
- subtotal = unit_price * quantity
- total_amount = sum(all subtotals)

### BR-ORDER-03: 주문 번호 형식
- 형식: ORD-YYYYMMDD-XXXX (예: ORD-20260430-0001)
- 매장별, 일별 일련번호 (0001부터 시작)

### BR-ORDER-04: 주문 최소 항목
- 주문에는 최소 1개 이상의 메뉴 항목이 필요
- 빈 주문은 거부

### BR-ORDER-05: 수량 제한
- 각 메뉴 항목의 수량: 1 이상 99 이하

---

## 3. 세션 규칙

### BR-SESSION-01: 자동 세션 시작
- 테이블에 활성 세션이 없는 상태에서 첫 주문 생성 시 자동으로 세션 시작
- 세션 ID는 UUID v4

### BR-SESSION-02: 세션 유일성
- 하나의 테이블에 동시에 활성 세션은 최대 1개
- 이전 세션이 종료되어야 새 세션 시작 가능

### BR-SESSION-03: 이용 완료 처리
- 이용 완료 시 해당 세션의 모든 주문을 OrderHistory로 아카이브
- 원본 Order, OrderItem 레코드 삭제
- 세션 is_active = 0, ended_at 기록

### BR-SESSION-04: 고객 주문 조회 범위
- 고객은 현재 활성 세션의 주문만 조회 가능
- 이전 세션(종료된) 주문은 고객에게 표시되지 않음

---

## 4. 메뉴 규칙

### BR-MENU-01: 필수 필드
- 메뉴명 (name): 필수, 1~100자
- 가격 (price): 필수, 1 이상 1,000,000 이하 (원)
- 카테고리 (category): 필수, 허용값만 가능

### BR-MENU-02: 고정 카테고리
- 허용 카테고리: BREAD, CAKE, SANDWICH, BEVERAGE, DESSERT
- 그 외 카테고리는 거부

### BR-MENU-03: 이미지 업로드
- 허용 형식: JPEG, PNG, WebP
- 최대 크기: 5MB
- 이미지는 선택사항 (없어도 메뉴 등록 가능)

### BR-MENU-04: 노출 순서
- display_order 값이 작을수록 상단에 표시
- 같은 카테고리 내에서 display_order 기준 정렬
- 미지정 시 해당 카테고리 최대값 + 1

---

## 5. 테이블 규칙

### BR-TABLE-01: 테이블 번호 유일성
- 동일 매장 내 테이블 번호는 중복 불가

### BR-TABLE-02: 테이블 비밀번호
- 테이블 비밀번호는 bcrypt로 해싱 저장
- 초기 설정 시 관리자가 지정

---

## 6. 입력 검증 규칙

### BR-VALID-01: 문자열 길이 제한
| 필드 | 최소 | 최대 |
|---|---|---|
| store_identifier | 1 | 50 |
| username | 1 | 50 |
| password | 8 | 128 |
| menu name | 1 | 100 |
| menu description | 0 | 500 |
| image_url | 0 | 2048 |

### BR-VALID-02: 숫자 범위 제한
| 필드 | 최소 | 최대 |
|---|---|---|
| price | 1 | 1,000,000 |
| quantity | 1 | 99 |
| table_number | 1 | 999 |
| display_order | 0 | 9999 |

### BR-VALID-03: 요청 본문 크기
- API 요청 본문 최대 크기: 10MB (이미지 업로드 포함)
- JSON 요청 본문 최대 크기: 1MB

---

## 7. 데이터 관리 규칙

### BR-DATA-01: 매장 격리
- 모든 데이터는 store_id로 격리
- 크로스 매장 데이터 접근 불가

### BR-DATA-02: 과거 이력 보존
- 이용 완료 시 주문 데이터는 삭제되지 않고 OrderHistory로 이동
- OrderHistory는 영구 보존

### BR-DATA-03: 타임스탬프
- 모든 시각은 ISO 8601 형식 (UTC)
- created_at, updated_at 자동 관리
