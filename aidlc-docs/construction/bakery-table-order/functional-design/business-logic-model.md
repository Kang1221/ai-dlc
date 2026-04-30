# 비즈니스 로직 모델 — 빵집 테이블오더 서비스

---

## 1. 인증 흐름

### 1.1 테이블 초기 설정 (관리자 1회 수행)
```
입력: store_identifier, table_number, password
  1. 매장 존재 여부 확인 (store_identifier → Store)
  2. 해당 매장에 동일 테이블 번호 중복 확인
  3. 비밀번호 bcrypt 해싱
  4. Table 레코드 생성
  5. JWT 테이블 토큰 발급 (payload: store_id, table_id, table_number)
     - 만료: 16시간
  6. 토큰 반환 → 클라이언트 로컬 저장
```

### 1.2 테이블 자동 로그인
```
입력: store_identifier, table_number, password (로컬 저장된 정보)
  1. 매장 존재 여부 확인
  2. 테이블 존재 여부 확인
  3. 비밀번호 검증 (bcrypt verify)
  4. 성공 시: JWT 테이블 토큰 발급 (16시간)
  5. 실패 시: 초기 설정 화면으로 이동
```

### 1.3 관리자 로그인
```
입력: store_identifier, username, password
  1. 매장 존재 여부 확인
  2. 관리자 계정 조회 (store_id + username)
  3. 계정 잠금 상태 확인 (locked_until > 현재 시각이면 거부)
  4. 로그인 시도 횟수 확인 (5회 초과 시 30분 잠금)
  5. 비밀번호 검증 (bcrypt verify)
  6. 실패 시: login_attempts 증가, 5회 초과 시 locked_until 설정
  7. 성공 시: login_attempts 리셋, JWT 관리자 토큰 발급
     - payload: store_id, admin_id, username, role="admin"
     - 만료: 16시간
```

---

## 2. 주문 생성 흐름

```
입력: store_id, table_id, session_id, items[{menu_id, quantity}]
  1. 테이블 존재 여부 확인
  2. 활성 세션 확인
     - 활성 세션 없으면: 새 세션 자동 생성 (첫 주문)
     - 활성 세션 있으면: 기존 세션 사용
  3. 각 메뉴 항목 검증:
     a. menu_id로 메뉴 조회 (해당 매장 소속 확인)
     b. 메뉴 존재 여부 확인
     c. 주문 시점 가격 스냅샷 저장 (unit_price = menu.price)
     d. subtotal = unit_price * quantity
  4. 총 금액 계산: total_amount = sum(subtotal)
  5. 주문 번호 생성 (형식: ORD-YYYYMMDD-XXXX, 일련번호)
  6. Order 레코드 생성 (status = PENDING)
  7. OrderItem 레코드들 생성
  8. SSE 이벤트 발행: order_created
  9. 주문 정보 반환 (order_number, total_amount)
```

---

## 3. 주문 상태 전이 로직

### 3.1 허용된 상태 전이 (양방향)
```
순방향:
  PENDING --> ACCEPTED --> PREPARING --> COMPLETED

역방향 (관리자 직권):
  COMPLETED --> PREPARING
  PREPARING --> ACCEPTED
  ACCEPTED --> PENDING
```

### 3.2 상태 변경 흐름
```
입력: store_id, order_id, new_status
  1. 주문 조회 (해당 매장 소속 확인)
  2. 현재 상태 확인
  3. 상태 전이 유효성 검증:
     - 순방향: PENDING→ACCEPTED, ACCEPTED→PREPARING, PREPARING→COMPLETED
     - 역방향: COMPLETED→PREPARING, PREPARING→ACCEPTED, ACCEPTED→PENDING
     - 그 외 전이는 거부 (예: PENDING→COMPLETED 직접 전이 불가)
  4. 상태 업데이트
  5. SSE 이벤트 발행: order_status_changed
  6. 업데이트된 주문 반환
```

---

## 4. 테이블 세션 라이프사이클

### 4.1 세션 시작 (자동)
```
트리거: 첫 주문 생성 시 (활성 세션이 없는 경우)
  1. 새 Session 레코드 생성
     - id: UUID 생성
     - is_active: 1
     - started_at: 현재 시각
  2. 주문에 session_id 연결
```

### 4.2 세션 종료 (이용 완료)
```
입력: store_id, table_id
  1. 활성 세션 조회
  2. 활성 세션 없으면 에러 반환
  3. 해당 세션의 모든 주문 조회
  4. 각 주문을 OrderHistory로 아카이브:
     a. OrderHistory 레코드 생성 (completed_at = 현재 시각)
     b. OrderHistoryItem 레코드들 생성 (OrderItem 복사)
  5. 원본 Order, OrderItem 레코드 삭제
  6. 세션 종료 처리:
     - is_active: 0
     - ended_at: 현재 시각
  7. 성공 응답 반환
```

---

## 5. 주문 삭제 흐름 (관리자 직권)

```
입력: store_id, order_id
  1. 주문 조회 (해당 매장 소속 확인)
  2. 주문 존재 여부 확인
  3. OrderItem 레코드들 삭제
  4. Order 레코드 삭제
  5. SSE 이벤트 발행: order_deleted
  6. 성공 응답 반환
```

---

## 6. SSE 이벤트 발행 로직

### 6.1 이벤트 유형
| 이벤트 | 트리거 | 데이터 |
|---|---|---|
| order_created | 새 주문 생성 | 주문 전체 정보 (테이블, 메뉴, 금액) |
| order_status_changed | 주문 상태 변경 | 주문 ID, 이전 상태, 새 상태 |
| order_deleted | 주문 삭제 | 주문 ID, 테이블 ID |

### 6.2 구독/발행 패턴
```
구독:
  1. 관리자가 SSE 엔드포인트 연결 (store_id 기반)
  2. asyncio.Queue 생성하여 매장별 구독자 목록에 추가
  3. 연결 유지하며 이벤트 대기

발행:
  1. 이벤트 발생 시 해당 매장의 모든 구독자 Queue에 이벤트 push
  2. 각 구독자의 SSE 스트림으로 이벤트 전달

연결 해제:
  1. 클라이언트 연결 끊김 감지
  2. 구독자 목록에서 제거
  3. Queue 정리
```

---

## 7. 이미지 업로드 흐름

```
입력: store_id, image_file
  1. 파일 유효성 검증:
     - 허용 형식: JPEG, PNG, WebP
     - 최대 크기: 5MB
  2. 파일명 생성: {store_id}/{uuid}.{extension}
  3. 환경별 업로드:
     - 프로덕션: S3 버킷에 업로드
     - 개발: 로컬 파일 시스템 (uploads/ 디렉토리)
  4. 이미지 URL 반환
```

---

## 8. 메뉴 관리 흐름

### 8.1 메뉴 등록
```
입력: store_id, name, price, description, category, image_url, display_order
  1. 필수 필드 검증 (name, price, category)
  2. 카테고리 유효성 검증 (BREAD/CAKE/SANDWICH/BEVERAGE/DESSERT)
  3. 가격 범위 검증 (0 < price <= 1,000,000)
  4. display_order 미지정 시 해당 카테고리 최대값 + 1
  5. Menu 레코드 생성
  6. 생성된 메뉴 반환
```

### 8.2 메뉴 노출 순서 변경
```
입력: store_id, menu_orders[{menu_id, display_order}]
  1. 각 메뉴가 해당 매장 소속인지 확인
  2. display_order 일괄 업데이트
  3. 성공 응답 반환
```
