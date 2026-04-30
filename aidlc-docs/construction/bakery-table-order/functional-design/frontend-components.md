# 프론트엔드 컴포넌트 설계 — 빵집 테이블오더 서비스

---

## 1. 고객용 앱 (frontend-customer)

### 1.1 페이지 구조

#### SetupPage (`/setup`)
- **목적**: 테이블 초기 설정
- **State**: storeId, tableNumber, password, error, isLoading
- **API**: POST `/api/customer/auth/setup`
- **동작**: 설정 성공 시 토큰 로컬 저장 → MenuPage로 이동

#### MenuPage (`/` 기본 페이지)
- **목적**: 카테고리별 메뉴 조회, 장바구니 추가
- **State**: menus, selectedCategory, isLoading
- **API**: GET `/api/customer/menus?category={category}`
- **하위 컴포넌트**: CategoryNav, MenuCard

#### CartPage (`/cart`)
- **목적**: 장바구니 관리, 주문 확인/확정
- **State**: CartContext에서 가져옴
- **API**: POST `/api/customer/orders` (주문 확정 시)
- **하위 컴포넌트**: CartItem, CartSummary

#### OrderSuccessPage (`/order-success`)
- **목적**: 주문 성공 표시
- **State**: orderNumber (쿼리 파라미터)
- **동작**: 5초 후 MenuPage로 자동 리다이렉트

#### OrderHistoryPage (`/orders`)
- **목적**: 현재 세션 주문 내역 조회
- **State**: orders, isLoading
- **API**: GET `/api/customer/orders`
- **하위 컴포넌트**: OrderCard, StatusBadge

### 1.2 UI 컴포넌트 상세

#### CategoryNav
- **Props**: categories: string[], selectedCategory: string, onSelect: (category) => void
- **동작**: 카테고리 탭 클릭 시 onSelect 호출

#### MenuCard
- **Props**: menu: {id, name, price, description, image_url, category}, onAddToCart: (menu) => void
- **동작**: 추가 버튼 클릭 시 onAddToCart 호출
- **UI**: 이미지 상단, 메뉴명/가격 하단, 추가 버튼

#### CartItem
- **Props**: item: {menuId, name, price, quantity}, onIncrease: () => void, onDecrease: () => void, onRemove: () => void
- **동작**: 수량 조절 버튼, 삭제 버튼

#### CartSummary
- **Props**: totalAmount: number, itemCount: number, onOrder: () => void, onClear: () => void
- **동작**: 주문하기 버튼, 비우기 버튼

#### OrderCard
- **Props**: order: {orderNumber, createdAt, items, totalAmount, status}
- **하위**: StatusBadge

#### StatusBadge
- **Props**: status: 'PENDING' | 'ACCEPTED' | 'PREPARING' | 'COMPLETED'
- **UI**: 상태별 색상 (PENDING: 회색, ACCEPTED: 파랑, PREPARING: 주황, COMPLETED: 초록)

### 1.3 Context 상세

#### AuthContext
- **State**: token, storeId, tableId, tableNumber, isAuthenticated
- **Actions**: login(token), logout(), getToken()
- **저장소**: localStorage (토큰, 로그인 정보)
- **초기화**: 앱 로드 시 localStorage에서 토큰 복원 → 유효성 검증

#### CartContext
- **State**: items: CartItem[], totalAmount: number
- **Actions**: addItem(menu), removeItem(menuId), updateQuantity(menuId, qty), clearCart()
- **저장소**: localStorage (장바구니 데이터)
- **계산**: totalAmount = sum(item.price * item.quantity)
- **초기화**: 앱 로드 시 localStorage에서 장바구니 복원

---

## 2. 관리자용 앱 (frontend-admin)

### 2.1 페이지 구조

#### LoginPage (`/login`)
- **목적**: 관리자 로그인
- **State**: storeId, username, password, error, isLoading
- **API**: POST `/api/admin/auth/login`
- **동작**: 로그인 성공 시 토큰 저장 → DashboardPage로 이동

#### DashboardPage (`/` 기본 페이지)
- **목적**: 테이블별 주문 모니터링 대시보드
- **State**: OrderContext에서 가져옴 (tables, orders)
- **API**: GET `/api/admin/orders`, GET `/api/admin/sse/orders` (SSE)
- **하위 컴포넌트**: TableCard, OrderDetailModal, ConnectionStatus

#### TableDetailPage (`/tables/:id`)
- **목적**: 테이블 상세 (주문 목록, 세션 관리)
- **State**: table, orders, isLoading
- **API**: GET `/api/admin/orders?table_id={id}`, POST `/api/admin/tables/:id/complete`
- **하위 컴포넌트**: OrderStatusButton, ConfirmDialog

#### MenuManagementPage (`/menus`)
- **목적**: 메뉴 CRUD 관리
- **State**: menus, selectedCategory, editingMenu, isLoading
- **API**: GET/POST/PUT/DELETE `/api/admin/menus`, POST `/api/admin/menus/upload-image`
- **하위 컴포넌트**: MenuForm, MenuListItem, ImageUploader

#### OrderHistoryPage (`/history`)
- **목적**: 과거 주문 내역 조회
- **State**: history, dateFrom, dateTo, selectedTable, isLoading
- **API**: GET `/api/admin/tables/:id/history?from={date}&to={date}`
- **하위 컴포넌트**: DateFilter

### 2.2 UI 컴포넌트 상세

#### TableCard
- **Props**: table: {id, tableNumber, totalAmount, recentOrders, hasNewOrder}
- **동작**: 클릭 시 TableDetailPage로 이동 또는 OrderDetailModal 표시
- **UI**: 신규 주문 시 강조 애니메이션

#### OrderDetailModal
- **Props**: order: Order, onClose: () => void, onStatusChange: (status) => void
- **동작**: 주문 상세 표시, 상태 변경 버튼

#### OrderStatusButton
- **Props**: currentStatus: OrderStatus, onStatusChange: (newStatus) => void
- **동작**: 다음/이전 상태로 변경 버튼 표시
- **UI**: 순방향 버튼 (기본), 역방향 버튼 (보조)

#### MenuForm
- **Props**: menu?: Menu (수정 시), onSubmit: (data) => void, onCancel: () => void
- **필드**: name, price, description, category (select), image (upload)
- **검증**: 필수 필드, 가격 범위 (1~1,000,000), 카테고리 유효성

#### MenuListItem
- **Props**: menu: Menu, onEdit: () => void, onDelete: () => void
- **동작**: 수정/삭제 버튼

#### ImageUploader
- **Props**: currentUrl?: string, onUpload: (url) => void
- **검증**: 파일 형식 (JPEG/PNG/WebP), 크기 (5MB)
- **API**: POST `/api/admin/menus/upload-image`

#### ConfirmDialog
- **Props**: title: string, message: string, onConfirm: () => void, onCancel: () => void
- **용도**: 주문 삭제, 이용 완료 확인

#### DateFilter
- **Props**: dateFrom: string, dateTo: string, onChange: (from, to) => void
- **동작**: 날짜 범위 선택

#### ConnectionStatus
- **Props**: isConnected: boolean
- **UI**: 연결됨(초록) / 연결 끊김(빨강) 표시

### 2.3 Context 상세

#### AdminAuthContext
- **State**: token, storeId, adminId, username, isAuthenticated
- **Actions**: login(token), logout(), getToken()
- **저장소**: localStorage
- **초기화**: 앱 로드 시 토큰 복원 → 만료 확인 → 만료 시 로그아웃

#### OrderContext
- **State**: orders: Order[], tables: TableSummary[], isConnected: boolean
- **Actions**: updateOrderStatus(orderId, status), deleteOrder(orderId)
- **SSE 연동**: EventSource로 `/api/admin/sse/orders` 구독
- **이벤트 처리**:
  - order_created: orders 배열에 추가, 해당 테이블 totalAmount 재계산
  - order_status_changed: 해당 주문 상태 업데이트
  - order_deleted: orders 배열에서 제거, 해당 테이블 totalAmount 재계산
- **재연결**: 연결 끊김 시 3초 후 자동 재연결 시도
