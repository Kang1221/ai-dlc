# Application Design Plan — 빵집 테이블오더 서비스

## 실행 계획

### Phase 1: 컴포넌트 식별 및 정의
- [x] 백엔드 컴포넌트 식별 (FastAPI)
  - [x] API 라우터 컴포넌트 정의
  - [x] 서비스 레이어 컴포넌트 정의
  - [x] 데이터 액세스 레이어 컴포넌트 정의
  - [x] 인증/보안 컴포넌트 정의
  - [x] SSE 이벤트 컴포넌트 정의
  - [x] 이미지 스토리지 컴포넌트 정의
- [x] 프론트엔드 고객용 컴포넌트 식별 (Next.js)
- [x] 프론트엔드 관리자용 컴포넌트 식별 (Next.js)

### Phase 2: 컴포넌트 메서드 정의
- [x] 각 백엔드 컴포넌트의 메서드 시그니처 정의
- [x] 프론트엔드 주요 페이지/컴포넌트 정의

### Phase 3: 서비스 레이어 설계
- [x] 서비스 정의 및 오케스트레이션 패턴
- [x] 서비스 간 상호작용 정의

### Phase 4: 컴포넌트 의존성 매핑
- [x] 의존성 관계 매트릭스 생성
- [x] 통신 패턴 정의
- [x] 데이터 흐름 다이어그램

### Phase 5: 문서 생성
- [x] components.md 생성
- [x] component-methods.md 생성
- [x] services.md 생성
- [x] component-dependency.md 생성
- [x] application-design.md (통합 문서) 생성

---

## 명확화 질문

### Question 1: 백엔드 API 구조
FastAPI 백엔드의 API 라우터를 어떻게 구성하시겠습니까?

A) 도메인별 라우터 분리 (stores, tables, menus, orders, auth 각각 별도 라우터)
B) 사용자 유형별 라우터 분리 (customer API, admin API로 분리)
C) 도메인별 라우터 + 사용자 유형별 prefix 조합 (예: /api/customer/menus, /api/admin/orders)
X) Other (please describe after [Answer]: tag below)

[Answer]: C

### Question 2: 프론트엔드 상태 관리
Next.js 프론트엔드에서 상태 관리를 어떻게 하시겠습니까?

A) React Context API + useReducer (별도 라이브러리 없이)
B) Zustand (경량 상태 관리 라이브러리)
C) Redux Toolkit
X) Other (please describe after [Answer]: tag below)

[Answer]: A

### Question 3: 백엔드 ORM/데이터 액세스
SQLite 데이터베이스 접근을 어떻게 하시겠습니까?

A) SQLAlchemy (ORM, 풀 기능)
B) SQLModel (SQLAlchemy + Pydantic 통합, FastAPI 친화적)
C) 직접 SQL 쿼리 (aiosqlite 등 비동기 드라이버)
X) Other (please describe after [Answer]: tag below)

[Answer]: C
