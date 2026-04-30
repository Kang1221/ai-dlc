# Unit of Work 정의 — 빵집 테이블오더 서비스

> **분리 기준**: 4명 완전 병렬 작업 (Day 1부터 독립 시작)
> **아키텍처**: 모노레포 내 4개 독립 프로젝트
> **통합/테스트/문서화**: 유닛 범위 외 — 파일 통합 후 공동 작업

---

## Unit 1: Backend API (FastAPI 백엔드 전체)

**담당자**: 개발자 1
**범위**: FastAPI 백엔드 전체 — DB, 모든 API, 인증, SSE, 이미지

### 책임
- FastAPI 프로젝트 초기 셋업 (pyproject.toml, 디렉토리 구조, config)
- SQLite 데이터베이스 스키마 생성 (전체 테이블)
- 전체 데이터 액세스 레이어 (모든 Repository)
- 전체 서비스 레이어 (Auth, Store, Table, Menu, Order, OrderHistory, SSE, ImageStorage)
- 전체 API 라우터 (Customer API + Admin API + SSE)
- 인증/보안 (JWT, bcrypt, CORS, Security Headers, Rate Limiter)
- 글로벌 에러 핸들러, 로깅, 입력 검증
- 시드 데이터 스크립트
- 단위 테스트

### 산출물
```
backend/
+-- pyproject.toml
+-- app/
|   +-- main.py
|   +-- config.py
|   +-- database.py
|   +-- models/
|   +-- schemas/
|   +-- repositories/
|   +-- services/
|   +-- routers/
|   +-- middleware/
|   +-- utils/
+-- tests/
+-- seed_data.py
```

### 선행 조건
- 없음 (완전 독립)

---

## Unit 2: Frontend Customer (고객용 프론트엔드)

**담당자**: 개발자 2
**범위**: Next.js 고객용 앱 전체 + 자체 목업 API

### 책임
- Next.js 프로젝트 초기 셋업
- 자체 목업 데이터/API 핸들러 (Next.js API Routes 또는 JSON 파일)
- 테이블 초기 설정 페이지 (SetupPage)
- 메뉴 조회 페이지 (MenuPage) + CategoryNav, MenuCard
- 장바구니 페이지 (CartPage) + CartItem, CartSummary
- 주문 성공 페이지 (OrderSuccessPage)
- 주문 내역 페이지 (OrderHistoryPage) + OrderCard, StatusBadge
- AuthContext (테이블 인증, 자동 로그인)
- CartContext (장바구니 상태, 로컬 스토리지)
- API 클라이언트 (백엔드 URL 환경변수로 전환 가능)
- TypeScript 타입 정의 (API 요청/응답)
- 단위 테스트

### 산출물
```
frontend-customer/
+-- package.json
+-- src/
|   +-- app/
|   +-- components/
|   +-- contexts/
|   +-- lib/
|   |   +-- api-client.ts
|   |   +-- mock-data.ts
|   +-- types/
+-- tests/
```

### 선행 조건
- 없음 (완전 독립 — 목업 데이터로 개발, 통합 시 API URL만 전환)

---

## Unit 3: Frontend Admin (관리자용 프론트엔드)

**담당자**: 개발자 3
**범위**: Next.js 관리자용 앱 전체 + 자체 목업 API/SSE

### 책임
- Next.js 프로젝트 초기 셋업
- 자체 목업 데이터/API 핸들러 + 목업 SSE 이벤트
- 로그인 페이지 (LoginPage)
- 대시보드 페이지 (DashboardPage) + TableCard, ConnectionStatus
- 테이블 상세 페이지 (TableDetailPage) + OrderStatusButton, ConfirmDialog
- 메뉴 관리 페이지 (MenuManagementPage) + MenuForm, MenuListItem, ImageUploader
- 과거 내역 페이지 (OrderHistoryPage) + DateFilter
- OrderDetailModal
- AdminAuthContext (관리자 인증, JWT)
- OrderContext (실시간 주문, SSE 구독)
- API 클라이언트 (백엔드 URL 환경변수로 전환 가능)
- TypeScript 타입 정의 (API 요청/응답)
- 단위 테스트

### 산출물
```
frontend-admin/
+-- package.json
+-- src/
|   +-- app/
|   +-- components/
|   +-- contexts/
|   +-- lib/
|   |   +-- api-client.ts
|   |   +-- mock-data.ts
|   |   +-- mock-sse.ts
|   +-- types/
+-- tests/
```

### 선행 조건
- 없음 (완전 독립 — 목업 데이터/SSE로 개발, 통합 시 URL만 전환)

---

## Unit 4: Shared Contract (공유 타입 + API 명세 + 개발 환경)

**담당자**: 개발자 4
**범위**: API 명세 문서, 공유 TypeScript 타입 패키지, 개발 환경 스크립트

### 책임
- OpenAPI 명세 작성 (API 엔드포인트 전체 정의)
- 공유 TypeScript 타입 패키지 (API 요청/응답 타입, 열거형)
- SSE 이벤트 형식 명세
- 개발 환경 스크립트 (전체 프로젝트 한 번에 실행)
- Docker Compose 개발 환경 (선택)
- README.md (프로젝트 셋업 가이드)
- API 클라이언트 공통 유틸리티 (에러 핸들링, 인터셉터 패턴)
- 통합 시 타입 일관성 검증 도구

### 산출물
```
shared/
+-- package.json
+-- types/
|   +-- api.ts          (API 요청/응답 타입)
|   +-- models.ts       (도메인 모델 타입)
|   +-- enums.ts        (OrderStatus, Category 등)
|   +-- sse-events.ts   (SSE 이벤트 타입)
+-- openapi/
|   +-- openapi.yaml    (OpenAPI 3.0 명세)
+-- scripts/
|   +-- setup.sh
|   +-- run-all.sh
+-- README.md
```

### 선행 조건
- 없음 (완전 독립 — Functional Design 문서 기반으로 명세 작성)

---

## 병렬 작업 타임라인

```
Day 1~ (모든 유닛 동시 시작):
  Unit 1: FastAPI 셋업 + DB 스키마 + 인증 API 구현
  Unit 2: Next.js 셋업 + 목업 데이터 + 메뉴/장바구니 UI
  Unit 3: Next.js 셋업 + 목업 데이터/SSE + 대시보드/관리 UI
  Unit 4: OpenAPI 명세 + 공유 타입 + 개발 스크립트

통합 단계 (파일 합치기 후 전원 공동 작업):
  1. Unit 4의 공유 타입으로 Unit 2, 3의 목업 타입 교체
  2. Unit 2, 3의 API 클라이언트를 Unit 1 실제 백엔드로 연결
  3. 통합 테스트 + 환경 구성 + 문서화
```

### 완전 병렬화 핵심 전략
1. **각 유닛이 자체 목업 데이터를 포함** — 백엔드 없이 프론트엔드 독립 개발
2. **API 클라이언트에 환경변수 기반 URL 전환** — 목업 ↔ 실제 백엔드 전환
3. **Unit 4가 공유 타입/명세를 독립 작성** — 통합 시 타입 일관성 보장
4. **Functional Design 문서가 공통 계약 역할** — 모든 유닛이 같은 문서 참조

---

## 코드 조직 전략

```
workspace-root/
+-- backend/              # Unit 1: FastAPI 백엔드 전체
+-- frontend-customer/    # Unit 2: 고객용 Next.js (자체 목업 포함)
+-- frontend-admin/       # Unit 3: 관리자용 Next.js (자체 목업 포함)
+-- shared/               # Unit 4: 공유 타입 + API 명세 + 스크립트
+-- aidlc-docs/
+-- requirements/
```

---

## 유닛 작업량 균형

| Unit | 주요 파일 수 | 복잡도 | 독립성 |
|---|---|---|---|
| Unit 1 (Backend API) | ~25개 | 높음 | 완전 독립 |
| Unit 2 (Customer FE) | ~15개 | 중간 | 완전 독립 (목업) |
| Unit 3 (Admin FE) | ~18개 | 중간~높음 | 완전 독립 (목업+SSE) |
| Unit 4 (Shared Contract) | ~10개 | 중간 | 완전 독립 (명세 기반) |
