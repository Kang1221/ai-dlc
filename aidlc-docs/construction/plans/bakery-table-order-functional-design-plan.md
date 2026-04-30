# Functional Design Plan — bakery-table-order

## 실행 계획

### Phase 1: 도메인 엔티티 설계
- [x] 핵심 엔티티 정의 (Store, Table, Menu, Order, OrderItem, Session, OrderHistory, Admin)
- [x] 엔티티 관계 다이어그램
- [x] 데이터베이스 스키마 (SQLite 테이블 정의)

### Phase 2: 비즈니스 로직 모델
- [x] 인증 흐름 (테이블 로그인, 관리자 로그인)
- [x] 주문 생성 흐름
- [x] 주문 상태 전이 로직 (PENDING → ACCEPTED → PREPARING → COMPLETED)
- [x] 테이블 세션 라이프사이클
- [x] SSE 이벤트 발행 로직
- [x] 이미지 업로드 흐름

### Phase 3: 비즈니스 규칙
- [x] 입력 검증 규칙 (메뉴, 주문, 인증)
- [x] 주문 상태 전이 규칙
- [x] 세션 관리 규칙
- [x] 인증/보안 규칙

### Phase 4: 프론트엔드 컴포넌트 설계
- [x] 고객용 컴포넌트 상세 (Props, State, API 연동)
- [x] 관리자용 컴포넌트 상세 (Props, State, API 연동)

### Phase 5: 문서 생성
- [x] domain-entities.md 생성
- [x] business-logic-model.md 생성
- [x] business-rules.md 생성
- [x] frontend-components.md 생성

---

## 명확화 질문

### Question 1: 주문 상태 역전이 허용 여부
주문 상태를 이전 단계로 되돌릴 수 있어야 하나요? (예: 준비중 → 접수로 되돌리기)

A) 불가 — 상태는 항상 순방향으로만 전이 (PENDING → ACCEPTED → PREPARING → COMPLETED)
B) 허용 — 관리자가 이전 단계로 되돌릴 수 있음
X) Other (please describe after [Answer]: tag below)

[Answer]: B

### Question 2: 테이블 세션 자동 시작 방식
테이블 세션은 언제 시작되나요?

A) 첫 주문 생성 시 자동으로 세션 시작 (요구사항 문서 기준)
B) 관리자가 수동으로 세션 시작
X) Other (please describe after [Answer]: tag below)

[Answer]: A

### Question 3: 메뉴 카테고리 관리
메뉴 카테고리는 어떻게 관리하시겠습니까?

A) 고정 카테고리 — 코드에 미리 정의된 카테고리만 사용 (빵, 케이크, 샌드위치, 음료, 디저트)
B) 동적 카테고리 — 관리자가 카테고리를 추가/수정/삭제 가능
X) Other (please describe after [Answer]: tag below)

[Answer]: A

### Question 4: 주문 금액 계산 방식
주문 금액은 어떻게 계산하나요?

A) 주문 생성 시점의 메뉴 가격으로 고정 (이후 메뉴 가격 변경에 영향 없음)
B) 항상 현재 메뉴 가격 기준으로 계산
X) Other (please describe after [Answer]: tag below)

[Answer]: A
