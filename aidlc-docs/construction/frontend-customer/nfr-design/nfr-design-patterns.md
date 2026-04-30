# NFR Design Patterns — Unit 2: Frontend Customer (고객용 프론트엔드)

---

## 1. 성능 패턴

### 1.1 이미지 최적화 패턴
```
MenuCard 컴포넌트
  +-- next/image 컴포넌트
      +-- sizes 속성: 뷰포트 기반 반응형 크기
      +-- placeholder="blur": 로딩 중 블러 이미지
      +-- priority: 첫 화면 이미지만 true
      +-- loading="lazy": 나머지 이미지 지연 로딩
```

**적용 위치**: `MenuCard` 컴포넌트
**효과**: CLS 방지, 초기 로딩 속도 개선, 대역폭 절약

### 1.2 코드 스플리팅 패턴
```
App Router 자동 스플리팅
  +-- /setup     --> SetupPage 청크
  +-- /          --> MenuPage 청크 (기본)
  +-- /cart      --> CartPage 청크
  +-- /order-success --> OrderSuccessPage 청크
  +-- /orders    --> OrderHistoryPage 청크

동적 임포트 (next/dynamic)
  +-- CartSummary: 장바구니 비어있을 때 로딩 안 함
  +-- OrderCard: 주문 내역 페이지 진입 시에만 로딩
```

**적용 위치**: App Router 페이지 + 무거운 컴포넌트
**효과**: 초기 번들 크기 최소화

### 1.3 데이터 캐싱 패턴
```
메뉴 데이터 캐싱 전략:
  1. 첫 로딩: API 호출 --> 메모리 캐시 저장
  2. 카테고리 전환: 캐시 확인 --> 있으면 캐시 반환
  3. 캐시 만료: 5분 후 재요청 (stale-while-revalidate)
  4. 수동 갱신: 풀 투 리프레시 또는 페이지 재방문

구현: 커스텀 useMenus 훅 (useRef 기반 캐시)
```

**적용 위치**: `MenuPage` — 메뉴 목록 조회
**효과**: 카테고리 전환 시 즉각 응답, API 호출 감소

### 1.4 리렌더링 최적화 패턴
```
CartContext 최적화:
  +-- useReducer: 상태 업데이트 로직 중앙화
  +-- useMemo: totalAmount, itemCount 계산 메모이제이션
  +-- useCallback: addItem, removeItem 등 액션 함수 메모이제이션
  +-- React.memo: CartItem 컴포넌트 불필요한 리렌더링 방지

localStorage 동기화:
  +-- 디바운스 300ms: 빈번한 수량 변경 시 쓰기 최적화
  +-- useEffect: 상태 변경 시 비동기 저장
```

**적용 위치**: `CartContext`, `CartItem`
**효과**: 장바구니 조작 시 부드러운 UI 반응

---

## 2. 보안 패턴

### 2.1 Security Headers 미들웨어 패턴
```
Next.js middleware.ts (루트)
  +-- 모든 응답에 Security Headers 주입:
      +-- Content-Security-Policy
      +-- Strict-Transport-Security
      +-- X-Content-Type-Options
      +-- X-Frame-Options
      +-- Referrer-Policy
```

**적용 위치**: `src/middleware.ts`
**SECURITY 규칙**: SECURITY-04

### 2.2 인증 가드 패턴
```
AuthContext 기반 라우트 보호:
  1. 앱 로드 시 localStorage에서 토큰 복원
  2. 토큰 존재 + 유효 --> 인증 상태 설정
  3. 토큰 없음 또는 만료 --> SetupPage로 리다이렉트
  4. API 401 응답 --> 자동 로그인 재시도 --> 실패 시 SetupPage

라우트 보호 흐름:
  [페이지 접근] --> [AuthContext 확인]
    --> 인증됨: 페이지 렌더링
    --> 미인증: /setup으로 리다이렉트
```

**적용 위치**: `AuthContext`, 루트 레이아웃
**SECURITY 규칙**: SECURITY-08

### 2.3 입력 검증 패턴
```
클라이언트 측 검증 (UX 목적):
  validators.ts
    +-- validateStoreId(value): 1~50자, 영문/숫자/하이픈
    +-- validateTableNumber(value): 1~999 정수
    +-- validatePassword(value): 8~128자
    +-- validateQuantity(value): 1~99 정수

적용 시점:
  +-- SetupPage: 폼 제출 전 검증
  +-- CartPage: 수량 변경 시 검증

서버 측 검증이 최종 방어선 (백엔드 담당)
```

**적용 위치**: `lib/validators.ts`, `SetupPage`, `CartContext`
**SECURITY 규칙**: SECURITY-05

### 2.4 안전한 에러 응답 패턴
```
API 에러 처리:
  1. API 응답 에러 --> 상태 코드별 분기
     +-- 400: "입력 정보를 확인해주세요"
     +-- 401: 자동 로그인 재시도
     +-- 404: "요청한 정보를 찾을 수 없습니다"
     +-- 500: "서버 오류가 발생했습니다. 잠시 후 다시 시도해주세요"
  2. 내부 에러 상세는 콘솔에만 기록 (개발 모드)
  3. 사용자에게는 일반적 메시지만 표시
```

**적용 위치**: `lib/api-client.ts`
**SECURITY 규칙**: SECURITY-09, SECURITY-15

---

## 3. 신뢰성 패턴

### 3.1 API 재시도 패턴 (지수 백오프)
```
재시도 전략:
  +-- 대상: GET 요청만 (POST/PUT/DELETE 제외 -- 멱등성)
  +-- 최대 재시도: 3회
  +-- 백오프: 1초, 2초, 4초 (지수 증가)
  +-- 재시도 조건: 네트워크 에러, 5xx 서버 에러
  +-- 비재시도: 4xx 클라이언트 에러

구현:
  api-client.ts의 fetchWithRetry() 함수
```

**적용 위치**: `lib/api-client.ts`
**효과**: 일시적 네트워크/서버 장애 시 자동 복구

### 3.2 오프라인 감지 패턴
```
오프라인 감지 흐름:
  1. navigator.onLine + online/offline 이벤트 리스닝
  2. 오프라인 감지 시:
     +-- 화면 상단에 "네트워크 연결이 끊어졌습니다" 배너 표시
     +-- API 호출 일시 중단
  3. 온라인 복구 시:
     +-- 배너 제거
     +-- 보류 중인 데이터 자동 갱신

구현: 커스텀 useOnlineStatus 훅
```

**적용 위치**: 루트 레이아웃, `lib/hooks/useOnlineStatus.ts`
**효과**: 네트워크 상태 시각적 피드백

### 3.3 Error Boundary 패턴
```
에러 격리 계층:
  +-- 루트 Error Boundary (app/error.tsx)
  |   +-- 전체 앱 크래시 방지
  |   +-- "문제가 발생했습니다. 새로고침해주세요" 표시
  |
  +-- 페이지별 Error Boundary (각 page의 error.tsx)
  |   +-- 개별 페이지 에러 격리
  |   +-- 다른 페이지 네비게이션 가능
  |
  +-- 글로벌 에러 핸들러
      +-- window.addEventListener('unhandledrejection')
      +-- 콘솔 로깅 (개발 모드)
```

**적용 위치**: `app/error.tsx`, 각 라우트 `error.tsx`
**SECURITY 규칙**: SECURITY-15

### 3.4 localStorage 안전 접근 패턴
```
안전한 스토리지 접근:
  storage-utils.ts
    +-- safeGetItem(key): try/catch 래핑, 실패 시 null 반환
    +-- safeSetItem(key, value): try/catch 래핑, 용량 초과 처리
    +-- safeRemoveItem(key): try/catch 래핑

JSON 파싱 안전성:
  +-- JSON.parse 실패 시 기본값 반환
  +-- 스키마 검증 (기대하는 구조인지 확인)

Fallback:
  +-- localStorage 사용 불가 시 인메모리 Map으로 대체
```

**적용 위치**: `lib/storage-utils.ts`, `AuthContext`, `CartContext`
**효과**: 프라이빗 브라우징, 스토리지 비활성화 환경 대응

---

## 4. 상태 관리 패턴

### 4.1 AuthContext 패턴
```
상태:
  +-- token: string | null
  +-- storeId: string | null
  +-- tableId: number | null
  +-- tableNumber: number | null
  +-- isAuthenticated: boolean
  +-- isLoading: boolean (초기 토큰 복원 중)

액션:
  +-- login(credentials) --> API 호출 --> 토큰 저장 --> 상태 업데이트
  +-- setup(credentials) --> API 호출 --> 토큰 저장 --> 상태 업데이트
  +-- logout() --> 토큰 삭제 --> 상태 초기화
  +-- restoreSession() --> localStorage에서 토큰 복원 --> 유효성 확인

초기화 흐름:
  앱 로드 --> restoreSession()
    --> 토큰 있음 + 유효: isAuthenticated = true
    --> 토큰 없음 또는 만료: /setup으로 리다이렉트
```

### 4.2 CartContext 패턴
```
상태 (useReducer):
  +-- items: Array<{menuId, name, price, quantity, imageUrl}>
  +-- totalAmount: number (computed)
  +-- itemCount: number (computed)

액션:
  +-- ADD_ITEM: 메뉴 추가 (이미 있으면 수량 +1)
  +-- REMOVE_ITEM: 메뉴 제거
  +-- UPDATE_QUANTITY: 수량 변경 (0이면 자동 제거)
  +-- CLEAR_CART: 장바구니 비우기
  +-- RESTORE_CART: localStorage에서 복원

localStorage 동기화:
  +-- useEffect로 items 변경 감지
  +-- 디바운스 300ms 후 localStorage에 저장
  +-- 앱 로드 시 RESTORE_CART 디스패치
```

---

## 5. Security Compliance Summary

| Rule | Status | 비고 |
|---|---|---|
| SECURITY-01 | N/A | 프론트엔드 — 데이터 저장소 없음 |
| SECURITY-02 | N/A | 프론트엔드 — 네트워크 중간자 없음 |
| SECURITY-03 | N/A | 프론트엔드 — 서버 로깅은 백엔드 담당 |
| SECURITY-04 | Compliant | Security Headers 미들웨어 패턴 (2.1) |
| SECURITY-05 | Compliant | 입력 검증 패턴 (2.3) |
| SECURITY-06 | N/A | 프론트엔드 — IAM 정책 없음 |
| SECURITY-07 | N/A | 프론트엔드 — 네트워크 구성 없음 |
| SECURITY-08 | Compliant | 인증 가드 패턴 (2.2) |
| SECURITY-09 | Compliant | 안전한 에러 응답 패턴 (2.4) |
| SECURITY-10 | Compliant | pnpm-lock.yaml, 정확한 버전 고정 |
| SECURITY-11 | Compliant | 보안 로직 격리 (AuthContext), 입력 검증 모듈화 |
| SECURITY-12 | Compliant | 토큰 관리, 세션 만료 처리 (2.2) |
| SECURITY-13 | N/A | 외부 CDN 리소스 미사용 |
| SECURITY-14 | N/A | 서버 모니터링은 백엔드 담당 |
| SECURITY-15 | Compliant | Error Boundary 패턴 (3.3), 글로벌 에러 핸들러 |
