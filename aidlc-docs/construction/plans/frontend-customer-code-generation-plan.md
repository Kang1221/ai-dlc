# Code Generation Plan — Unit 2: Frontend Customer (고객용 프론트엔드)

## 유닛 컨텍스트
- **유닛**: Unit 2 — Frontend Customer (고객용 프론트엔드)
- **프로젝트 타입**: Greenfield, Multi-unit (모노레포)
- **코드 위치**: `frontend-customer/` (워크스페이스 루트)
- **기술 스택**: Next.js 14 (App Router), React 18, TypeScript 5, shadcn/ui, Tailwind CSS 3, Vitest
- **관련 스토리**: US-C01~C14, US-E01, US-E03

---

## 실행 계획

### Step 1: 프로젝트 초기 셋업
- [x] Next.js 14 프로젝트 생성 (package.json, tsconfig.json)
- [x] Tailwind CSS + shadcn/ui 설정 (tailwind.config.ts, postcss.config.js)
- [x] Vitest 설정 (vitest.config.ts)
- [x] ESLint + Prettier 설정
- [x] next.config.js 설정 (이미지 도메인, 보안 헤더)
- [x] 환경변수 템플릿 (.env.example)
- [x] 디렉토리 구조 생성

### Step 2: TypeScript 타입 정의
- [x] types/enums.ts — OrderStatus, Category 열거형
- [x] types/models.ts — Menu, Order, OrderItem, CartItem, Session 등 도메인 모델
- [x] types/api.ts — API 요청/응답 타입 (SetupRequest, LoginRequest, OrderCreateRequest 등)

### Step 3: Infrastructure Layer — 유틸리티
- [x] lib/utils.ts — cn() 클래스 결합 유틸리티
- [x] lib/storage-utils.ts — localStorage 안전 접근 (safeGetItem, safeSetItem, safeRemoveItem)
- [x] lib/validators.ts — 입력 검증 함수 (validateStoreId, validateTableNumber, validatePassword, validateQuantity)

### Step 4: Infrastructure Layer — 유틸리티 단위 테스트
- [x] tests/lib/storage-utils.test.ts
- [x] tests/lib/validators.test.ts

### Step 5: Infrastructure Layer — Mock Data & API Client
- [x] lib/mock-data.ts — 목업 데이터 (메뉴, 주문, 인증 응답)
- [x] lib/api-client.ts — API 클라이언트 (목업/실제 전환, 재시도, 인터셉터)

### Step 6: Infrastructure Layer — API Client 단위 테스트
- [x] tests/lib/api-client.test.ts

### Step 7: Infrastructure Layer — Custom Hooks
- [x] lib/hooks/useOnlineStatus.ts — 오프라인 감지 훅
- [x] lib/hooks/useMenus.ts — 메뉴 데이터 조회 훅 (캐싱)
- [x] lib/hooks/useOrders.ts — 주문 내역 조회 훅

### Step 8: Infrastructure Layer — Custom Hooks 단위 테스트
- [x] tests/lib/hooks/useOnlineStatus.test.ts
- [x] tests/lib/hooks/useMenus.test.ts
- [x] tests/lib/hooks/useOrders.test.ts

### Step 9: Context Layer — AuthContext
- [x] contexts/AuthContext.tsx — 인증 상태 관리 (토큰 저장/복원, 자동 로그인, 로그아웃)

### Step 10: Context Layer — CartContext
- [x] contexts/CartContext.tsx — 장바구니 상태 관리 (useReducer, localStorage 동기화)

### Step 11: Context Layer — 단위 테스트
- [x] tests/contexts/AuthContext.test.tsx
- [x] tests/contexts/CartContext.test.tsx

### Step 12: shadcn/ui 기본 컴포넌트
- [x] components/ui/button.tsx
- [x] components/ui/card.tsx
- [x] components/ui/input.tsx
- [x] components/ui/badge.tsx
- [x] components/ui/dialog.tsx

### Step 13: UI 컴포넌트 — CategoryNav, MenuCard
- [x] components/CategoryNav.tsx — 카테고리 탭 네비게이션 (US-C03)
- [x] components/MenuCard.tsx — 메뉴 카드 (이미지, 이름, 가격, 추가 버튼) (US-C04, US-C05)

### Step 14: UI 컴포넌트 — CategoryNav, MenuCard 단위 테스트
- [x] tests/components/CategoryNav.test.tsx
- [x] tests/components/MenuCard.test.tsx

### Step 15: UI 컴포넌트 — CartItem, CartSummary
- [x] components/CartItem.tsx — 장바구니 항목 (수량 조절, 삭제) (US-C06, US-C07)
- [x] components/CartSummary.tsx — 장바구니 요약 (총 금액, 주문/비우기 버튼) (US-C08, US-C09)

### Step 16: UI 컴포넌트 — CartItem, CartSummary 단위 테스트
- [x] tests/components/CartItem.test.tsx
- [x] tests/components/CartSummary.test.tsx

### Step 17: UI 컴포넌트 — OrderCard, StatusBadge
- [x] components/OrderCard.tsx — 주문 내역 카드 (US-C13, US-C14)
- [x] components/StatusBadge.tsx — 주문 상태 배지 (PENDING/ACCEPTED/PREPARING/COMPLETED)

### Step 18: UI 컴포넌트 — OrderCard, StatusBadge 단위 테스트
- [x] tests/components/OrderCard.test.tsx
- [x] tests/components/StatusBadge.test.tsx

### Step 19: 공통 UI 컴포넌트 — Navigation, OnlineStatusBanner
- [x] components/Navigation.tsx — 하단/상단 네비게이션 (메뉴, 장바구니, 주문내역)
- [x] components/OnlineStatusBanner.tsx — 오프라인 상태 배너

### Step 20: Middleware
- [x] middleware.ts — Security Headers 주입 (SECURITY-04)

### Step 21: 루트 레이아웃 & Error Boundary
- [x] app/layout.tsx — 루트 레이아웃 (AuthProvider, CartProvider, Navigation)
- [x] app/error.tsx — 루트 Error Boundary (SECURITY-15)
- [x] app/loading.tsx — 글로벌 로딩 UI
- [x] app/not-found.tsx — 404 페이지

### Step 22: SetupPage
- [x] app/setup/page.tsx — 테이블 초기 설정 페이지 (US-C01, US-E03)

### Step 23: MenuPage (기본 페이지)
- [x] app/page.tsx — 카테고리별 메뉴 조회 + 장바구니 추가 (US-C02, US-C03, US-C04, US-C05)

### Step 24: CartPage
- [x] app/cart/page.tsx — 장바구니 관리 + 주문 확정 (US-C06~C12, US-E01)

### Step 25: OrderSuccessPage
- [x] app/order-success/page.tsx — 주문 성공 표시, 5초 후 리다이렉트 (US-C12)

### Step 26: OrderHistoryPage
- [x] app/orders/page.tsx — 현재 세션 주문 내역 조회 (US-C13, US-C14)

### Step 27: 문서 생성
- [x] Code Generation Summary (aidlc-docs/construction/frontend-customer/code/code-summary.md)

---

## 스토리 매핑

| 스토리 | 구현 Step | 설명 |
|---|---|---|
| US-C01 | Step 22 | 테이블 초기 설정 |
| US-C02 | Step 9, 23 | 자동 로그인 |
| US-C03 | Step 13, 23 | 카테고리별 메뉴 조회 |
| US-C04 | Step 13, 23 | 메뉴 상세 정보 |
| US-C05 | Step 13, 23 | 장바구니 추가 |
| US-C06 | Step 15, 24 | 수량 조절 |
| US-C07 | Step 15, 24 | 메뉴 삭제 |
| US-C08 | Step 15, 24 | 장바구니 비우기 |
| US-C09 | Step 15, 24 | 총 금액 확인 |
| US-C10 | Step 10 | 로컬 저장 |
| US-C11 | Step 24 | 주문 최종 확인 |
| US-C12 | Step 24, 25 | 주문 확정 + 성공 |
| US-C13 | Step 17, 26 | 주문 내역 조회 |
| US-C14 | Step 17, 26 | 주문 상세 정보 |
| US-E01 | Step 24 | 주문 실패 처리 |
| US-E03 | Step 9, 22 | 자동 로그인 실패 |
