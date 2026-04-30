# Unit of Work - Story Map — 빵집 테이블오더 서비스

---

## Unit 1: Backend API

| Story ID | Story 제목 | 비고 |
|---|---|---|
| US-C01 | 테이블 태블릿 초기 설정 | CustomerAuthRouter |
| US-C02 | 테이블 자동 로그인 | CustomerAuthRouter |
| US-C03 | 카테고리별 메뉴 목록 조회 | CustomerMenuRouter |
| US-C04 | 메뉴 상세 정보 확인 | CustomerMenuRouter |
| US-C12 | 주문 확정 및 성공 처리 | CustomerOrderRouter + SSE |
| US-C13 | 현재 세션 주문 내역 조회 | CustomerOrderRouter |
| US-C14 | 주문별 상세 정보 확인 | CustomerOrderRouter |
| US-A01 | 매장 관리자 로그인 | AdminAuthRouter |
| US-A02 | 관리자 세션 유지 | JWT 토큰 관리 |
| US-A03 | 테이블별 주문 대시보드 조회 | AdminOrderRouter |
| US-A04 | 실시간 주문 업데이트 수신 | SSERouter |
| US-A05 | 주문 상세 보기 | AdminOrderRouter |
| US-A06 | 주문 상태 변경 | AdminOrderRouter + SSE |
| US-A07 | 테이블 초기 설정 | AdminTableRouter |
| US-A08 | 주문 삭제 | AdminOrderRouter + SSE |
| US-A09 | 테이블 이용 완료 처리 | AdminTableRouter |
| US-A10 | 과거 주문 내역 조회 | AdminTableRouter |
| US-A11 | 메뉴 목록 조회 | AdminMenuRouter |
| US-A12 | 메뉴 등록 | AdminMenuRouter + ImageStorage |
| US-A13 | 메뉴 수정 | AdminMenuRouter |
| US-A14 | 메뉴 삭제 | AdminMenuRouter |
| US-A15 | 메뉴 노출 순서 조정 | AdminMenuRouter |
| US-E01 | 주문 생성 실패 처리 | 에러 핸들링 |
| US-E02 | 관리자 로그인 실패 처리 | 로그인 잠금 |
| US-E03 | 테이블 자동 로그인 실패 처리 | 에러 응답 |
| US-E04 | SSE 연결 끊김 처리 | SSE 서버 측 |
| US-E05 | 세션 만료 처리 | JWT 만료 |

**총 스토리**: 27개

---

## Unit 2: Frontend Customer

| Story ID | Story 제목 | 비고 |
|---|---|---|
| US-C01 | 테이블 태블릿 초기 설정 | SetupPage |
| US-C02 | 테이블 자동 로그인 | AuthContext |
| US-C03 | 카테고리별 메뉴 목록 조회 | MenuPage, CategoryNav |
| US-C04 | 메뉴 상세 정보 확인 | MenuCard |
| US-C05 | 메뉴를 장바구니에 추가 | CartContext |
| US-C06 | 장바구니 수량 조절 | CartItem |
| US-C07 | 장바구니 메뉴 삭제 | CartItem |
| US-C08 | 장바구니 비우기 | CartSummary |
| US-C09 | 장바구니 총 금액 확인 | CartSummary |
| US-C10 | 장바구니 로컬 저장 | CartContext + localStorage |
| US-C11 | 주문 내역 최종 확인 | CartPage |
| US-C12 | 주문 확정 및 성공 처리 | CartPage + OrderSuccessPage |
| US-C13 | 현재 세션 주문 내역 조회 | OrderHistoryPage |
| US-C14 | 주문별 상세 정보 확인 | OrderCard, StatusBadge |
| US-E01 | 주문 생성 실패 처리 | 에러 UI |
| US-E03 | 테이블 자동 로그인 실패 처리 | 에러 UI |

**총 스토리**: 16개

---

## Unit 3: Frontend Admin

| Story ID | Story 제목 | 비고 |
|---|---|---|
| US-A01 | 매장 관리자 로그인 | LoginPage |
| US-A02 | 관리자 세션 유지 | AdminAuthContext |
| US-A03 | 테이블별 주문 대시보드 조회 | DashboardPage, TableCard |
| US-A04 | 실시간 주문 업데이트 수신 | OrderContext + 목업 SSE |
| US-A05 | 주문 상세 보기 | OrderDetailModal |
| US-A06 | 주문 상태 변경 | OrderStatusButton |
| US-A07 | 테이블 초기 설정 | TableDetailPage |
| US-A08 | 주문 삭제 | ConfirmDialog |
| US-A09 | 테이블 이용 완료 처리 | ConfirmDialog |
| US-A10 | 과거 주문 내역 조회 | OrderHistoryPage, DateFilter |
| US-A11 | 메뉴 목록 조회 | MenuManagementPage |
| US-A12 | 메뉴 등록 | MenuForm, ImageUploader |
| US-A13 | 메뉴 수정 | MenuForm |
| US-A14 | 메뉴 삭제 | ConfirmDialog |
| US-A15 | 메뉴 노출 순서 조정 | MenuManagementPage |
| US-E02 | 관리자 로그인 실패 처리 | 에러 UI |
| US-E04 | SSE 연결 끊김 처리 | ConnectionStatus |
| US-E05 | 세션 만료 처리 | AdminAuthContext |

**총 스토리**: 18개

---

## Unit 4: Shared Contract

| Story ID | Story 제목 | 비고 |
|---|---|---|
| (전체) | 모든 스토리 | API 명세 관점에서 전체 엔드포인트 정의 |

**주요 산출물**:
- OpenAPI 명세 (전체 API 엔드포인트)
- 공유 TypeScript 타입 (요청/응답, 열거형, SSE 이벤트)
- 개발 환경 스크립트
- 프로젝트 README

---

## 스토리 커버리지 요약

| Unit | 스토리 수 | 복잡도 | 독립성 |
|---|---|---|---|
| Unit 1 (Backend API) | 27 | 높음 | 완전 독립 |
| Unit 2 (Customer FE) | 16 | 중간 | 완전 독립 (목업) |
| Unit 3 (Admin FE) | 18 | 중간~높음 | 완전 독립 (목업+SSE) |
| Unit 4 (Shared Contract) | 전체 | 중간 | 완전 독립 (명세 기반) |
