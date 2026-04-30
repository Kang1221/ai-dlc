# Application Design 통합 문서 — 빵집 테이블오더 서비스

---

## 1. 설계 결정사항

| 항목 | 결정 | 근거 |
|---|---|---|
| API 구조 | 도메인별 라우터 + 사용자 유형별 prefix | 명확한 API 분리, 인증 미들웨어 적용 용이 |
| 상태 관리 | React Context API + useReducer | 별도 라이브러리 없이 경량 구현 |
| 데이터 액세스 | aiosqlite (직접 SQL) | FastAPI 비동기 호환, 경량 |
| 실시간 통신 | SSE (asyncio.Queue 기반 Pub/Sub) | 단방향 실시간 업데이트에 적합 |
| 이미지 스토리지 | Strategy 패턴 (S3/로컬 추상화) | 환경별 유연한 전환 |

---

## 2. 시스템 아키텍처

```
+------------------+     +------------------+
| frontend-customer|     | frontend-admin   |
| (Next.js)        |     | (Next.js)        |
| Port: 3000       |     | Port: 3001       |
+--------+---------+     +--------+---------+
         |  REST API              |  REST API + SSE
         v                        v
+------------------------------------------------+
|              FastAPI Backend (Port: 8000)       |
|  +------------------------------------------+  |
|  |  Router: /api/customer/* | /api/admin/*   |  |
|  +------------------------------------------+  |
|  |  Middleware: Auth | Security | RateLimit   |  |
|  +------------------------------------------+  |
|  |  Service: Auth|Order|Menu|Table|SSE|Image |  |
|  +------------------------------------------+  |
|  |  Repository: Store|Table|Menu|Order|...   |  |
|  +------------------------------------------+  |
|  |  Database: SQLite (aiosqlite)             |  |
|  +------------------------------------------+  |
+------------------------------------------------+
         |
         v
+------------------+
| AWS S3 / Local   |
| (이미지 스토리지)  |
+------------------+
```

---

## 3. 컴포넌트 요약

### 백엔드 (FastAPI)
- **API 라우터**: 8개 (Customer 3 + Admin 4 + SSE 1)
- **서비스**: 8개 (Auth, Store, Table, Menu, Order, OrderHistory, SSE, ImageStorage)
- **Repository**: 7개 (Store, Table, Menu, Order, OrderHistory, Session, DatabaseManager)
- **인프라/공통**: 7개 (JWT, PasswordHasher, SecurityMiddleware, ErrorHandler, Logger, InputValidator, RateLimiter)

### 프론트엔드 고객용 (Next.js)
- **페이지**: 5개 (Setup, Menu, Cart, OrderSuccess, OrderHistory)
- **UI 컴포넌트**: 6개 (CategoryNav, MenuCard, CartItem, CartSummary, OrderCard, StatusBadge)
- **Context**: 2개 (AuthContext, CartContext)

### 프론트엔드 관리자용 (Next.js)
- **페이지**: 5개 (Login, Dashboard, TableDetail, MenuManagement, OrderHistory)
- **UI 컴포넌트**: 9개 (TableCard, OrderDetailModal, OrderStatusButton, MenuForm, MenuListItem, ImageUploader, ConfirmDialog, DateFilter, ConnectionStatus)
- **Context**: 2개 (AdminAuthContext, OrderContext)

---

## 4. API 엔드포인트 요약

### Customer API (`/api/customer`)
| Method | Endpoint | 설명 |
|---|---|---|
| POST | `/auth/setup` | 테이블 초기 설정 |
| POST | `/auth/login` | 테이블 자동 로그인 |
| GET | `/menus` | 메뉴 목록 조회 |
| GET | `/menus/:id` | 메뉴 상세 조회 |
| POST | `/orders` | 주문 생성 |
| GET | `/orders` | 현재 세션 주문 내역 조회 |

### Admin API (`/api/admin`)
| Method | Endpoint | 설명 |
|---|---|---|
| POST | `/auth/login` | 관리자 로그인 |
| POST | `/auth/logout` | 관리자 로그아웃 |
| GET | `/orders` | 매장 전체 주문 조회 |
| PATCH | `/orders/:id/status` | 주문 상태 변경 |
| DELETE | `/orders/:id` | 주문 삭제 |
| GET | `/tables` | 테이블 목록 조회 |
| POST | `/tables` | 테이블 설정 |
| POST | `/tables/:id/complete` | 테이블 이용 완료 |
| GET | `/tables/:id/history` | 과거 주문 내역 조회 |
| GET | `/menus` | 메뉴 목록 조회 |
| POST | `/menus` | 메뉴 등록 |
| PUT | `/menus/:id` | 메뉴 수정 |
| DELETE | `/menus/:id` | 메뉴 삭제 |
| PATCH | `/menus/order` | 메뉴 순서 변경 |
| POST | `/menus/upload-image` | 이미지 업로드 |
| GET | `/sse/orders` | SSE 주문 이벤트 스트림 |

---

## 5. 상세 문서 참조

- **컴포넌트 정의**: `components.md`
- **컴포넌트 메서드**: `component-methods.md`
- **서비스 레이어**: `services.md`
- **컴포넌트 의존성**: `component-dependency.md`

---

## 6. Security Compliance

| Rule | Status | 비고 |
|---|---|---|
| SECURITY-01 (Encryption) | N/A | SQLite 로컬 파일, S3는 기본 암호화. 상세는 NFR Design에서 |
| SECURITY-02 (Access Logging) | N/A | 인프라 레벨, Infrastructure Design 스킵됨 |
| SECURITY-03 (App Logging) | Compliant | Logger 컴포넌트 정의됨 |
| SECURITY-04 (HTTP Headers) | Compliant | SecurityMiddleware 컴포넌트 정의됨 |
| SECURITY-05 (Input Validation) | Compliant | InputValidator, Pydantic 스키마 정의됨 |
| SECURITY-06 (Least Privilege) | N/A | 인프라 레벨 |
| SECURITY-07 (Network Config) | N/A | 인프라 레벨 |
| SECURITY-08 (Access Control) | Compliant | AuthService, SecurityMiddleware로 인증/인가 설계됨 |
| SECURITY-09 (Hardening) | Compliant | ErrorHandler (안전한 에러 응답) 정의됨 |
| SECURITY-10 (Supply Chain) | N/A | 코드 생성 단계에서 적용 |
| SECURITY-11 (Secure Design) | Compliant | 보안 로직 분리 (AuthService, SecurityMiddleware), RateLimiter 정의됨 |
| SECURITY-12 (Auth/Credential) | Compliant | PasswordHasher(bcrypt), JWTHandler, RateLimiter 정의됨 |
| SECURITY-13 (Integrity) | N/A | 코드 생성/빌드 단계에서 적용 |
| SECURITY-14 (Alerting) | N/A | 인프라 레벨 |
| SECURITY-15 (Exception Handling) | Compliant | ErrorHandler (글로벌 에러 핸들러) 정의됨 |
