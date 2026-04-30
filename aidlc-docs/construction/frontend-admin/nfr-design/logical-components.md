# Logical Components — Unit 3: Frontend Admin

---

## 1. 컴포넌트 아키텍처 개요

```
+--------------------------------------------------+
|              Frontend Admin (Next.js)             |
+--------------------------------------------------+
|  +--------------------------------------------+  |
|  |           App Shell (Layout)                |  |
|  |  ErrorBoundary + IntlProvider + AuthGuard   |  |
|  +--------------------------------------------+  |
|  |           Context Layer                     |  |
|  |  AdminAuthContext | OrderContext             |  |
|  +--------------------------------------------+  |
|  |           Page Layer                        |  |
|  |  Login | Dashboard | TableDetail            |  |
|  |  MenuManagement | OrderHistory              |  |
|  +--------------------------------------------+  |
|  |           Component Layer                   |  |
|  |  TableCard | OrderDetailModal | MenuForm    |  |
|  |  OrderStatusButton | ConfirmDialog          |  |
|  |  ImageUploader | DateFilter | ConnectionSt  |  |
|  +--------------------------------------------+  |
|  |           Infrastructure Layer              |  |
|  |  api-client | mock-data | mock-sse          |  |
|  |  i18n config | theme config                 |  |
|  +--------------------------------------------+  |
+--------------------------------------------------+
```

---

## 2. App Shell 컴포넌트

### 2.1 RootLayout
- **역할**: 앱 전체 레이아웃, Provider 래핑
- **구성**:
  - `ErrorBoundary` — 글로벌 에러 캐치
  - `NextIntlClientProvider` — 국제화 Provider
  - `ThemeProvider` — MUI 테마 Provider
  - `AdminAuthProvider` — 인증 Context Provider
  - `CssBaseline` — MUI 글로벌 스타일 리셋

### 2.2 AuthGuard
- **역할**: 인증되지 않은 사용자 접근 차단
- **동작**: isAuthenticated === false → /login 리다이렉트
- **적용**: 로그인 페이지 제외 모든 페이지

### 2.3 AppNavigation
- **역할**: 사이드바/상단 네비게이션
- **메뉴 항목**: 대시보드, 메뉴 관리, 주문 내역
- **반응형**: 데스크톱(사이드바) / 태블릿(햄버거 메뉴)

### 2.4 ErrorBoundary
- **역할**: 렌더링 에러 캐치, fallback UI 표시
- **fallback**: "문제가 발생했습니다" + 새로고침 버튼
- **로깅**: console.error (에러 정보 + component stack)

---

## 3. Context 컴포넌트

### 3.1 AdminAuthContext
- **State**: token, storeId, adminId, username, isAuthenticated
- **Actions**: login(token), logout(), getToken()
- **저장소**: localStorage
- **초기화**: 토큰 복원 → 만료 확인 → 상태 설정
- **보안**: 401 응답 시 자동 로그아웃

### 3.2 OrderContext
- **State**: orders, tables (테이블별 요약), isConnected, reconnectCount
- **Actions**: updateOrderStatus(orderId, status), deleteOrder(orderId)
- **SSE 관리**:
  - 연결: EventSource 또는 MockSSEGenerator
  - 이벤트 처리: order_created / order_status_changed / order_deleted
  - 재연결: 5초 간격, 최대 5회
  - 동기화: 재연결 성공 시 전체 주문 재조회
- **의존성**: AdminAuthContext (토큰, storeId)

---

## 4. 페이지 컴포넌트

### 4.1 LoginPage (`/login`)
- **MUI 컴포넌트**: TextField, Button, Alert, Card
- **검증**: 필수 필드 (storeId, username, password)
- **에러 표시**: 로그인 실패 메시지, 잠금 안내
- **i18n**: login 네임스페이스

### 4.2 DashboardPage (`/`)
- **MUI 컴포넌트**: Grid, Card, Typography, Badge
- **하위 컴포넌트**: TableCard, OrderDetailModal, ConnectionStatus
- **데이터**: OrderContext에서 tables, orders 구독
- **반응형**: 데스크톱 4열 / 태블릿 2열 그리드
- **i18n**: dashboard 네임스페이스

### 4.3 TableDetailPage (`/tables/[id]`)
- **MUI 컴포넌트**: List, ListItem, Button, Chip, Dialog
- **하위 컴포넌트**: OrderStatusButton, ConfirmDialog
- **기능**: 주문 목록, 상태 변경, 주문 삭제, 이용 완료
- **i18n**: table 네임스페이스

### 4.4 MenuManagementPage (`/menus`)
- **MUI 컴포넌트**: Table, TableRow, Button, Select, Dialog
- **하위 컴포넌트**: MenuForm, MenuListItem, ImageUploader
- **기능**: 메뉴 CRUD, 카테고리 필터, 이미지 업로드
- **i18n**: menu 네임스페이스

### 4.5 OrderHistoryPage (`/history`)
- **MUI 컴포넌트**: Table, TableRow, TextField (date), Select
- **하위 컴포넌트**: DateFilter
- **기능**: 과거 주문 내역 조회, 날짜 필터링
- **i18n**: history 네임스페이스

---

## 5. UI 컴포넌트

### 5.1 TableCard
- **MUI 기반**: Card, CardContent, Typography, Badge
- **Props**: table (id, tableNumber, totalAmount, recentOrders, hasNewOrder)
- **최적화**: React.memo 적용
- **data-testid**: `table-card-{tableNumber}`

### 5.2 OrderDetailModal
- **MUI 기반**: Dialog, DialogTitle, DialogContent, List
- **Props**: order, onClose, onStatusChange
- **data-testid**: `order-detail-modal`

### 5.3 OrderStatusButton
- **MUI 기반**: ButtonGroup, Button
- **Props**: currentStatus, onStatusChange
- **동작**: 순방향 버튼 (primary) + 역방향 버튼 (secondary)
- **data-testid**: `order-status-button-{direction}`

### 5.4 MenuForm
- **MUI 기반**: TextField, Select, Button
- **Props**: menu? (수정 시), onSubmit, onCancel
- **검증**: 필수 필드, 가격 범위 (1~1,000,000), 카테고리
- **data-testid**: `menu-form`

### 5.5 MenuListItem
- **MUI 기반**: ListItem, ListItemText, IconButton
- **Props**: menu, onEdit, onDelete
- **data-testid**: `menu-list-item-{menuId}`

### 5.6 ImageUploader
- **MUI 기반**: Button, Avatar, CircularProgress
- **Props**: currentUrl?, onUpload
- **검증**: 파일 형식 (JPEG/PNG/WebP), 크기 (5MB)
- **data-testid**: `image-uploader`

### 5.7 ConfirmDialog
- **MUI 기반**: Dialog, DialogTitle, DialogActions, Button
- **Props**: title, message, onConfirm, onCancel
- **data-testid**: `confirm-dialog`

### 5.8 DateFilter
- **MUI 기반**: TextField (type="date")
- **Props**: dateFrom, dateTo, onChange
- **data-testid**: `date-filter`

### 5.9 ConnectionStatus
- **MUI 기반**: Chip, Tooltip
- **Props**: isConnected, reconnectCount?
- **UI**: 초록(연결) / 빨강(끊김) + 재연결 횟수
- **data-testid**: `connection-status`

---

## 6. Infrastructure 컴포넌트

### 6.1 api-client.ts
- **역할**: HTTP 요청 래퍼
- **기능**: Authorization 헤더, 에러 핸들링, 목업 분기
- **환경변수**: `NEXT_PUBLIC_API_URL`

### 6.2 mock-data.ts
- **역할**: 목업 데이터 제공
- **데이터**: 매장, 테이블, 메뉴, 주문, 관리자 계정
- **핸들러**: 경로별 목업 응답 매핑

### 6.3 mock-sse.ts
- **역할**: 목업 SSE 이벤트 생성
- **동작**: setInterval로 주기적 이벤트 발생
- **이벤트**: order_created, order_status_changed, order_deleted

### 6.4 i18n 설정
- **역할**: next-intl 설정
- **파일**: i18n.ts, messages/ko.json, messages/en.json
- **미들웨어**: 로케일 감지 및 라우팅

### 6.5 theme 설정
- **역할**: MUI 테마 설정
- **파일**: theme.ts
- **내용**: MUI 기본 테마 (최소 커스터마이징)

---

## 7. 디렉토리 구조

```
frontend-admin/
+-- package.json
+-- next.config.js
+-- tsconfig.json
+-- jest.config.js
+-- .env.local.example
+-- messages/
|   +-- ko.json
|   +-- en.json
+-- src/
|   +-- app/
|   |   +-- layout.tsx          # RootLayout (Providers)
|   |   +-- page.tsx            # DashboardPage
|   |   +-- login/
|   |   |   +-- page.tsx        # LoginPage
|   |   +-- tables/
|   |   |   +-- [id]/
|   |   |       +-- page.tsx    # TableDetailPage
|   |   +-- menus/
|   |   |   +-- page.tsx        # MenuManagementPage
|   |   +-- history/
|   |       +-- page.tsx        # OrderHistoryPage
|   +-- components/
|   |   +-- AppNavigation.tsx
|   |   +-- AuthGuard.tsx
|   |   +-- ErrorBoundary.tsx
|   |   +-- TableCard.tsx
|   |   +-- OrderDetailModal.tsx
|   |   +-- OrderStatusButton.tsx
|   |   +-- MenuForm.tsx
|   |   +-- MenuListItem.tsx
|   |   +-- ImageUploader.tsx
|   |   +-- ConfirmDialog.tsx
|   |   +-- DateFilter.tsx
|   |   +-- ConnectionStatus.tsx
|   +-- contexts/
|   |   +-- AdminAuthContext.tsx
|   |   +-- OrderContext.tsx
|   +-- lib/
|   |   +-- api-client.ts
|   |   +-- mock-data.ts
|   |   +-- mock-sse.ts
|   |   +-- theme.ts
|   +-- types/
|   |   +-- index.ts            # 모든 타입 정의
|   +-- i18n.ts                 # next-intl 설정
+-- tests/
    +-- components/
    +-- contexts/
    +-- lib/
    +-- pages/
```

---

## 8. 컴포넌트 의존성 매트릭스

| 컴포넌트 | 의존하는 Context | 의존하는 lib |
|---|---|---|
| LoginPage | AdminAuthContext | api-client |
| DashboardPage | OrderContext | — |
| TableDetailPage | OrderContext, AdminAuthContext | api-client |
| MenuManagementPage | AdminAuthContext | api-client |
| OrderHistoryPage | AdminAuthContext | api-client |
| TableCard | — | — |
| OrderDetailModal | — | — |
| OrderStatusButton | — | — |
| MenuForm | — | — |
| ImageUploader | AdminAuthContext | api-client |
| ConfirmDialog | — | — |
| ConnectionStatus | — | — |
| DateFilter | — | — |
| AuthGuard | AdminAuthContext | — |
| ErrorBoundary | — | — |
| AppNavigation | AdminAuthContext | — |
