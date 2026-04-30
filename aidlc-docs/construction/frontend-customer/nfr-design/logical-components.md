# Logical Components — Unit 2: Frontend Customer (고객용 프론트엔드)

---

## 1. 컴포넌트 아키텍처 개요

```
+-------------------------------------------------------+
|                    Next.js App                         |
|  +--------------------------------------------------+ |
|  |              Middleware Layer                      | |
|  |  [Security Headers] [Auth Redirect]               | |
|  +--------------------------------------------------+ |
|  |              Provider Layer                        | |
|  |  [AuthProvider] [CartProvider] [OnlineStatus]      | |
|  +--------------------------------------------------+ |
|  |              Page Layer                            | |
|  |  [SetupPage] [MenuPage] [CartPage]                | |
|  |  [OrderSuccessPage] [OrderHistoryPage]            | |
|  +--------------------------------------------------+ |
|  |              Component Layer                       | |
|  |  [CategoryNav] [MenuCard] [CartItem]              | |
|  |  [CartSummary] [OrderCard] [StatusBadge]          | |
|  +--------------------------------------------------+ |
|  |              Infrastructure Layer                  | |
|  |  [api-client] [storage-utils] [validators]        | |
|  |  [mock-data] [hooks]                              | |
|  +--------------------------------------------------+ |
+-------------------------------------------------------+
```

---

## 2. Infrastructure Layer 상세

### 2.1 API Client (`lib/api-client.ts`)

**책임**: 백엔드 API 통신, 목업 데이터 전환, 에러 핸들링, 재시도

```
ApiClient
  +-- baseUrl: string (NEXT_PUBLIC_API_URL 또는 '')
  +-- useMock: boolean (baseUrl 미설정 시 true)
  +--
  +-- 메서드:
  |   +-- setupTable(data): Promise<AuthResponse>
  |   +-- loginTable(data): Promise<AuthResponse>
  |   +-- getMenus(category?): Promise<Menu[]>
  |   +-- createOrder(data): Promise<Order>
  |   +-- getOrders(): Promise<Order[]>
  |
  +-- 내부 메서드:
  |   +-- request(method, path, options): Promise<T>
  |   +-- fetchWithRetry(url, options, retries): Promise<Response>
  |   +-- handleError(response): never (에러 throw)
  |
  +-- 인터셉터:
      +-- 요청: Authorization Bearer 토큰 자동 주입
      +-- 응답: 401 시 자동 로그인 재시도
      +-- 에러: 상태 코드별 사용자 메시지 매핑
```

**목업 전환 로직**:
```
request(method, path, options):
  if (useMock):
    return mockDataHandler(method, path, options)
  else:
    return fetchWithRetry(baseUrl + path, options)
```

### 2.2 Storage Utils (`lib/storage-utils.ts`)

**책임**: localStorage 안전 접근, JSON 직렬화/역직렬화

```
StorageUtils
  +-- safeGetItem<T>(key, defaultValue): T
  |   +-- try: localStorage.getItem --> JSON.parse --> 스키마 검증
  |   +-- catch: defaultValue 반환
  |
  +-- safeSetItem(key, value): boolean
  |   +-- try: JSON.stringify --> localStorage.setItem --> true
  |   +-- catch (QuotaExceeded): 오래된 데이터 정리 시도 --> false
  |
  +-- safeRemoveItem(key): void
  |   +-- try: localStorage.removeItem
  |   +-- catch: 무시 (graceful)
  |
  +-- 상수:
      +-- STORAGE_KEYS.AUTH_TOKEN = 'bakery_auth_token'
      +-- STORAGE_KEYS.AUTH_INFO = 'bakery_auth_info'
      +-- STORAGE_KEYS.CART_ITEMS = 'bakery_cart_items'
```

### 2.3 Validators (`lib/validators.ts`)

**책임**: 클라이언트 측 입력 검증 (UX 목적)

```
Validators
  +-- validateStoreId(value): ValidationResult
  |   +-- 필수, 1~50자, /^[a-zA-Z0-9-]+$/
  |
  +-- validateTableNumber(value): ValidationResult
  |   +-- 필수, 정수, 1~999
  |
  +-- validatePassword(value): ValidationResult
  |   +-- 필수, 8~128자
  |
  +-- validateQuantity(value): ValidationResult
      +-- 정수, 1~99

ValidationResult = { valid: boolean, error?: string }
```

### 2.4 Mock Data (`lib/mock-data.ts`)

**책임**: 개발 모드용 목업 데이터 제공

```
MockData
  +-- mockMenus: Menu[]
  |   +-- 카테고리별 샘플 메뉴 (빵, 케이크, 샌드위치, 음료, 디저트)
  |   +-- 각 카테고리 3~5개 메뉴
  |
  +-- mockOrders: Order[]
  |   +-- 다양한 상태의 샘플 주문 (PENDING, ACCEPTED, PREPARING, COMPLETED)
  |
  +-- mockAuthResponse: AuthResponse
  |   +-- 테스트용 JWT 토큰 (실제 서명 없음)
  |
  +-- mockDataHandler(method, path, options): Promise<any>
      +-- 경로별 목업 응답 매핑
      +-- 100~300ms 인위적 지연 (실제 API 시뮬레이션)
```

**데이터 구조**: Functional Design의 도메인 엔티티와 1:1 매핑

### 2.5 Custom Hooks (`lib/hooks/`)

```
useOnlineStatus()
  +-- 반환: { isOnline: boolean }
  +-- navigator.onLine + online/offline 이벤트 리스닝

useMenus(category?: string)
  +-- 반환: { menus: Menu[], isLoading: boolean, error: string | null, refetch: () => void }
  +-- 메모리 캐시 (5분 TTL)
  +-- 카테고리 변경 시 캐시 확인 후 API 호출

useOrders()
  +-- 반환: { orders: Order[], isLoading: boolean, error: string | null }
  +-- 현재 세션 주문 조회
```

---

## 3. Middleware Layer 상세

### 3.1 Next.js Middleware (`src/middleware.ts`)

```
middleware(request):
  1. Security Headers 주입:
     +-- Content-Security-Policy: default-src 'self'; img-src 'self' data: https:; style-src 'self' 'unsafe-inline'
     +-- Strict-Transport-Security: max-age=31536000; includeSubDomains
     +-- X-Content-Type-Options: nosniff
     +-- X-Frame-Options: DENY
     +-- Referrer-Policy: strict-origin-when-cross-origin

  2. 인증 리다이렉트 (선택적):
     +-- /setup 이외 경로 접근 시 토큰 쿠키 확인
     +-- 토큰 없으면 /setup으로 리다이렉트
     (참고: 클라이언트 측 AuthContext가 주요 인증 가드)

matcher: ['/((?!_next/static|_next/image|favicon.ico).*)']
```

---

## 4. Provider Layer 상세

### 4.1 루트 레이아웃 Provider 구조

```
app/layout.tsx:
  <html>
    <body>
      <AuthProvider>
        <CartProvider>
          <OnlineStatusBanner />
          <Navigation />
          <main>{children}</main>
        </CartProvider>
      </AuthProvider>
    </body>
  </html>
```

**Provider 순서 이유**:
1. `AuthProvider`: 최상위 — 모든 하위 컴포넌트에서 인증 상태 접근
2. `CartProvider`: AuthProvider 하위 — 인증된 상태에서만 장바구니 의미 있음
3. `OnlineStatusBanner`: 네트워크 상태 표시 (Provider 아님, UI 컴포넌트)

---

## 5. 파일 구조 최종

```
frontend-customer/
+-- package.json
+-- pnpm-lock.yaml
+-- next.config.js
+-- tailwind.config.ts
+-- tsconfig.json
+-- vitest.config.ts
+-- .env.example
+-- src/
|   +-- middleware.ts              # Security Headers + 인증 리다이렉트
|   +-- app/
|   |   +-- layout.tsx             # 루트 레이아웃 (Providers)
|   |   +-- error.tsx              # 루트 Error Boundary
|   |   +-- page.tsx               # MenuPage (기본)
|   |   +-- setup/
|   |   |   +-- page.tsx           # SetupPage
|   |   +-- cart/
|   |   |   +-- page.tsx           # CartPage
|   |   +-- order-success/
|   |   |   +-- page.tsx           # OrderSuccessPage
|   |   +-- orders/
|   |       +-- page.tsx           # OrderHistoryPage
|   +-- components/
|   |   +-- ui/                    # shadcn/ui 기본 컴포넌트
|   |   |   +-- button.tsx
|   |   |   +-- card.tsx
|   |   |   +-- input.tsx
|   |   |   +-- badge.tsx
|   |   |   +-- dialog.tsx
|   |   +-- CategoryNav.tsx
|   |   +-- MenuCard.tsx
|   |   +-- CartItem.tsx
|   |   +-- CartSummary.tsx
|   |   +-- OrderCard.tsx
|   |   +-- StatusBadge.tsx
|   |   +-- OnlineStatusBanner.tsx
|   |   +-- Navigation.tsx
|   +-- contexts/
|   |   +-- AuthContext.tsx
|   |   +-- CartContext.tsx
|   +-- lib/
|   |   +-- api-client.ts
|   |   +-- mock-data.ts
|   |   +-- storage-utils.ts
|   |   +-- validators.ts
|   |   +-- utils.ts               # cn() 등 공통 유틸
|   |   +-- hooks/
|   |       +-- useOnlineStatus.ts
|   |       +-- useMenus.ts
|   |       +-- useOrders.ts
|   +-- types/
|       +-- api.ts                 # API 요청/응답 타입
|       +-- models.ts              # 도메인 모델 타입
|       +-- enums.ts               # OrderStatus, Category 열거형
+-- tests/
    +-- components/
    |   +-- CategoryNav.test.tsx
    |   +-- MenuCard.test.tsx
    |   +-- CartItem.test.tsx
    |   +-- CartSummary.test.tsx
    |   +-- OrderCard.test.tsx
    |   +-- StatusBadge.test.tsx
    +-- contexts/
    |   +-- AuthContext.test.tsx
    |   +-- CartContext.test.tsx
    +-- lib/
        +-- api-client.test.ts
        +-- storage-utils.test.ts
        +-- validators.test.ts
        +-- hooks/
            +-- useOnlineStatus.test.ts
            +-- useMenus.test.ts
            +-- useOrders.test.ts
```
