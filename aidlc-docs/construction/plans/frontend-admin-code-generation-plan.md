# Code Generation Plan — Unit 3: Frontend Admin

---

## Plan Overview
- **Unit**: Unit 3 - Frontend Admin (관리자용 프론트엔드)
- **Tech Stack**: Next.js 14 (App Router) + TypeScript + MUI 5 + next-intl
- **Code Location**: `frontend-admin/` (워크스페이스 루트)
- **Stories**: 18개 (US-A01~A15, US-E02, US-E04, US-E05)
- **총 Steps**: 20개

---

## Step 1: 프로젝트 구조 셋업
- [x] Next.js 프로젝트 초기화 (package.json, tsconfig.json, next.config.js)
- [x] 디렉토리 구조 생성
- [x] ESLint + Prettier 설정
- [x] Jest 설정 (jest.config.js, jest.setup.ts)
- [x] 환경변수 예시 파일 (.env.local.example)
- **Stories**: N/A (인프라)

## Step 2: TypeScript 타입 정의
- [x] types/index.ts — 모든 도메인 타입 (Store, Admin, Table, Session, Menu, Order, OrderItem, OrderHistory, OrderHistoryItem, OrderStatus, Category, SSEEvent, API 요청/응답 타입)
- **Stories**: 전체 (공통 타입)

## Step 3: MUI 테마 설정
- [x] lib/theme.ts — MUI 기본 테마 설정 (CssBaseline 포함)
- **Stories**: N/A (인프라)

## Step 4: 국제화 설정
- [x] i18n.ts — next-intl 설정
- [x] messages/ko.json — 한국어 번역
- [x] messages/en.json — 영어 번역
- [x] middleware.ts — 로케일 미들웨어
- **Stories**: N/A (인프라, NFR-I18N-01)

## Step 5: API 클라이언트 구현
- [x] lib/api-client.ts — fetch 래퍼 (인증 헤더, 에러 핸들링, 목업 분기)
- **Stories**: 전체 (공통 인프라)

## Step 6: 목업 데이터 구현
- [x] lib/mock-data.ts — 목업 데이터 (매장, 테이블, 메뉴, 주문, 관리자)
- [x] lib/mock-data.ts — 목업 API 핸들러 (경로별 응답 매핑)
- **Stories**: 전체 (독립 개발용)

## Step 7: 목업 SSE 구현
- [x] lib/mock-sse.ts — MockSSEGenerator 클래스 (주기적 이벤트 생성)
- **Stories**: US-A04, US-E04

## Step 8: AdminAuthContext 구현
- [x] contexts/AdminAuthContext.tsx — 인증 상태 관리 (login, logout, getToken, 토큰 복원, 만료 처리)
- **Stories**: US-A01, US-A02, US-E02, US-E05

## Step 9: AdminAuthContext 단위 테스트
- [x] tests/contexts/AdminAuthContext.test.tsx
- **커버리지**: login, logout, 토큰 복원, 만료 처리, getToken

## Step 10: OrderContext 구현
- [x] contexts/OrderContext.tsx — 주문 상태 관리 (SSE 연결, 이벤트 처리, 재연결, 목업 분기)
- **Stories**: US-A03, US-A04, US-A06, US-A08, US-E04

## Step 11: OrderContext 단위 테스트
- [x] tests/contexts/OrderContext.test.tsx
- **커버리지**: SSE 이벤트 처리, 재연결 로직, 주문 상태 업데이트, 삭제

## Step 12: 공통 컴포넌트 구현
- [x] components/ErrorBoundary.tsx — 글로벌 에러 바운더리
- [x] components/AuthGuard.tsx — 인증 가드
- [x] components/AppNavigation.tsx — 사이드바/햄버거 네비게이션
- [x] components/ConfirmDialog.tsx — 확인 팝업
- [x] components/ConnectionStatus.tsx — SSE 연결 상태 표시
- **Stories**: US-A08, US-A09, US-E04, US-E05

## Step 13: 공통 컴포넌트 단위 테스트
- [x] tests/components/ErrorBoundary.test.tsx
- [x] tests/components/AuthGuard.test.tsx
- [x] tests/components/ConfirmDialog.test.tsx
- [x] tests/components/ConnectionStatus.test.tsx

## Step 14: LoginPage + 관련 컴포넌트 구현
- [x] app/login/page.tsx — 관리자 로그인 페이지
- **Stories**: US-A01, US-E02

## Step 15: LoginPage 단위 테스트
- [x] tests/pages/LoginPage.test.tsx
- **커버리지**: 로그인 성공, 실패, 잠금 안내, 필수 필드 검증

## Step 16: DashboardPage + 관련 컴포넌트 구현
- [x] app/page.tsx — 대시보드 페이지
- [x] components/TableCard.tsx — 테이블 카드
- [x] components/OrderDetailModal.tsx — 주문 상세 모달
- [x] components/OrderStatusButton.tsx — 주문 상태 변경 버튼
- **Stories**: US-A03, US-A04, US-A05, US-A06

## Step 17: DashboardPage + 관련 컴포넌트 단위 테스트
- [x] tests/pages/DashboardPage.test.tsx
- [x] tests/components/TableCard.test.tsx
- [x] tests/components/OrderDetailModal.test.tsx
- [x] tests/components/OrderStatusButton.test.tsx

## Step 18: TableDetailPage + MenuManagementPage + OrderHistoryPage 구현
- [x] app/tables/[id]/page.tsx — 테이블 상세 페이지
- [x] app/menus/page.tsx — 메뉴 관리 페이지
- [x] app/history/page.tsx — 과거 주문 내역 페이지
- [x] components/MenuForm.tsx — 메뉴 등록/수정 폼
- [x] components/MenuListItem.tsx — 메뉴 목록 항목
- [x] components/ImageUploader.tsx — 이미지 업로드
- [x] components/DateFilter.tsx — 날짜 필터
- **Stories**: US-A07, US-A08, US-A09, US-A10, US-A11, US-A12, US-A13, US-A14, US-A15

## Step 19: TableDetailPage + MenuManagementPage + OrderHistoryPage 단위 테스트
- [x] tests/pages/TableDetailPage.test.tsx
- [x] tests/pages/MenuManagementPage.test.tsx
- [x] tests/pages/OrderHistoryPage.test.tsx
- [x] tests/components/MenuForm.test.tsx
- [x] tests/components/MenuListItem.test.tsx
- [x] tests/components/ImageUploader.test.tsx
- [x] tests/components/DateFilter.test.tsx

## Step 20: RootLayout + 앱 통합 + 문서 요약
- [x] app/layout.tsx — RootLayout (Provider 래핑, ErrorBoundary, IntlProvider, ThemeProvider, AuthProvider)
- [x] aidlc-docs/construction/frontend-admin/code/code-summary.md — 코드 생성 요약 문서
- **Stories**: 전체 (통합)

---

## Story 매핑

| Story ID | 구현 Step |
|---|---|
| US-A01 | Step 8, 14 |
| US-A02 | Step 8 |
| US-A03 | Step 10, 16 |
| US-A04 | Step 7, 10, 16 |
| US-A05 | Step 16 |
| US-A06 | Step 10, 16 |
| US-A07 | Step 18 |
| US-A08 | Step 12, 18 |
| US-A09 | Step 12, 18 |
| US-A10 | Step 18 |
| US-A11 | Step 18 |
| US-A12 | Step 18 |
| US-A13 | Step 18 |
| US-A14 | Step 12, 18 |
| US-A15 | Step 18 |
| US-E02 | Step 8, 14 |
| US-E04 | Step 7, 10, 12 |
| US-E05 | Step 8, 12 |
