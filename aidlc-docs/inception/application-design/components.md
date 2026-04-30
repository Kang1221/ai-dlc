# 컴포넌트 정의 — 빵집 테이블오더 서비스

---

## 1. 백엔드 컴포넌트 (FastAPI)

### 1.1 API 라우터 레이어

| 컴포넌트 | 책임 | Prefix |
|---|---|---|
| **CustomerAuthRouter** | 테이블 태블릿 인증 (초기 설정, 자동 로그인) | `/api/customer/auth` |
| **CustomerMenuRouter** | 고객용 메뉴 조회 | `/api/customer/menus` |
| **CustomerOrderRouter** | 고객용 주문 생성, 주문 내역 조회 | `/api/customer/orders` |
| **AdminAuthRouter** | 관리자 로그인/로그아웃 | `/api/admin/auth` |
| **AdminOrderRouter** | 관리자 주문 모니터링, 상태 변경, 삭제 | `/api/admin/orders` |
| **AdminTableRouter** | 테이블 관리 (설정, 세션, 과거 내역) | `/api/admin/tables` |
| **AdminMenuRouter** | 메뉴 CRUD, 순서 조정, 이미지 업로드 | `/api/admin/menus` |
| **SSERouter** | SSE 이벤트 스트림 엔드포인트 | `/api/admin/sse` |

### 1.2 서비스 레이어

| 컴포넌트 | 책임 |
|---|---|
| **AuthService** | 인증 로직 (JWT 발급/검증, 비밀번호 해싱, 로그인 시도 제한) |
| **StoreService** | 매장 정보 관리 |
| **TableService** | 테이블 설정, 세션 관리, 이용 완료 처리 |
| **MenuService** | 메뉴 CRUD, 카테고리 관리, 순서 조정 |
| **OrderService** | 주문 생성, 상태 변경, 삭제, 내역 조회 |
| **OrderHistoryService** | 과거 주문 이력 관리, 날짜 필터링 |
| **SSEService** | SSE 이벤트 발행 및 구독 관리 |
| **ImageStorageService** | 이미지 업로드/조회 (S3/로컬 추상화) |

### 1.3 데이터 액세스 레이어

| 컴포넌트 | 책임 |
|---|---|
| **DatabaseManager** | SQLite 연결 관리, 마이그레이션, 트랜잭션 |
| **StoreRepository** | 매장 데이터 CRUD |
| **TableRepository** | 테이블 데이터 CRUD |
| **MenuRepository** | 메뉴 데이터 CRUD |
| **OrderRepository** | 주문 데이터 CRUD |
| **OrderHistoryRepository** | 주문 이력 데이터 CRUD |
| **SessionRepository** | 테이블 세션 데이터 CRUD |

### 1.4 인프라/공통 컴포넌트

| 컴포넌트 | 책임 |
|---|---|
| **JWTHandler** | JWT 토큰 생성/검증/갱신 |
| **PasswordHasher** | bcrypt 해싱/검증 |
| **SecurityMiddleware** | 보안 헤더, CORS, 인증 미들웨어 |
| **ErrorHandler** | 글로벌 에러 핸들러, 안전한 에러 응답 |
| **Logger** | 구조화된 로깅 (timestamp, request ID, level) |
| **InputValidator** | 입력 검증 (Pydantic 스키마) |
| **RateLimiter** | 로그인 시도 제한, API 레이트 리미팅 |

---

## 2. 프론트엔드 고객용 컴포넌트 (frontend-customer)

### 2.1 페이지

| 페이지 | 경로 | 책임 |
|---|---|---|
| **SetupPage** | `/setup` | 테이블 초기 설정 (매장ID, 테이블번호, 비밀번호) |
| **MenuPage** | `/` (기본) | 카테고리별 메뉴 조회, 장바구니 추가 |
| **CartPage** | `/cart` | 장바구니 관리, 주문 확인 |
| **OrderSuccessPage** | `/order-success` | 주문 성공 표시, 5초 후 리다이렉트 |
| **OrderHistoryPage** | `/orders` | 현재 세션 주문 내역 조회 |

### 2.2 UI 컴포넌트

| 컴포넌트 | 책임 |
|---|---|
| **CategoryNav** | 카테고리 탭/네비게이션 |
| **MenuCard** | 메뉴 카드 (이미지, 이름, 가격, 추가 버튼) |
| **CartItem** | 장바구니 항목 (수량 조절, 삭제) |
| **CartSummary** | 장바구니 요약 (총 금액, 주문 버튼) |
| **OrderCard** | 주문 내역 카드 (번호, 시각, 상태) |
| **StatusBadge** | 주문 상태 배지 (대기중/접수/준비중/완료) |

### 2.3 상태 관리 (Context)

| Context | 책임 |
|---|---|
| **AuthContext** | 테이블 인증 상태, 자동 로그인 |
| **CartContext** | 장바구니 상태, 로컬 스토리지 동기화 |

---

## 3. 프론트엔드 관리자용 컴포넌트 (frontend-admin)

### 3.1 페이지

| 페이지 | 경로 | 책임 |
|---|---|---|
| **LoginPage** | `/login` | 관리자 로그인 |
| **DashboardPage** | `/` (기본) | 테이블별 주문 모니터링 대시보드 |
| **TableDetailPage** | `/tables/:id` | 테이블 상세 (주문 목록, 세션 관리) |
| **MenuManagementPage** | `/menus` | 메뉴 CRUD 관리 |
| **OrderHistoryPage** | `/history` | 과거 주문 내역 조회 |

### 3.2 UI 컴포넌트

| 컴포넌트 | 책임 |
|---|---|
| **TableCard** | 테이블 카드 (총 주문액, 최신 주문 미리보기) |
| **OrderDetailModal** | 주문 상세 모달 (전체 메뉴 목록) |
| **OrderStatusButton** | 주문 상태 변경 버튼 |
| **MenuForm** | 메뉴 등록/수정 폼 |
| **MenuListItem** | 메뉴 목록 항목 (수정/삭제 버튼) |
| **ImageUploader** | 이미지 업로드 컴포넌트 |
| **ConfirmDialog** | 확인 팝업 (삭제, 이용 완료 등) |
| **DateFilter** | 날짜 필터링 컴포넌트 |
| **ConnectionStatus** | SSE 연결 상태 표시 |

### 3.3 상태 관리 (Context)

| Context | 책임 |
|---|---|
| **AdminAuthContext** | 관리자 인증 상태, JWT 관리 |
| **OrderContext** | 실시간 주문 상태, SSE 구독 |
