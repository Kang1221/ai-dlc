# NFR Design Patterns — Unit 3: Frontend Admin

---

## 1. 실시간 통신 패턴 (SSE)

### 1.1 SSE 연결 관리 패턴
```
OrderContext (Provider)
  |
  +-- useEffect: SSE 연결 초기화
  |     |
  |     +-- EventSource 생성 (/api/admin/sse/orders)
  |     +-- onmessage: 이벤트 수신 → state 업데이트
  |     +-- onerror: 에러 감지 → 재연결 로직 실행
  |     +-- cleanup: 컴포넌트 언마운트 시 연결 해제
  |
  +-- 재연결 로직
        |
        +-- 5초 간격 자동 재연결
        +-- 최대 5회 시도
        +-- 5회 초과: 재연결 중단 + 새로고침 안내
        +-- 재연결 성공: 전체 주문 목록 재조회 (GET /api/admin/orders)
```

### 1.2 SSE 이벤트 처리 패턴
```typescript
// 이벤트 타입별 처리
switch (event.type) {
  case 'order_created':
    // orders 배열에 추가, 테이블 totalAmount 재계산
  case 'order_status_changed':
    // 해당 주문 상태 업데이트
  case 'order_deleted':
    // orders 배열에서 제거, 테이블 totalAmount 재계산
}
```

### 1.3 연결 상태 표시 패턴
- `isConnected: boolean` 상태를 ConnectionStatus 컴포넌트에 전달
- 연결됨: 초록색 표시
- 연결 끊김: 빨간색 표시 + 재연결 시도 횟수 표시
- 재연결 포기: 빨간색 + "페이지를 새로고침해 주세요" 메시지

---

## 2. 인증 패턴

### 2.1 JWT 토큰 관리 패턴
```
AdminAuthContext (Provider)
  |
  +-- 초기화: localStorage에서 토큰 복원
  |     +-- 토큰 존재: JWT 디코딩 → 만료 확인
  |     +-- 만료됨: 토큰 삭제 → 로그인 페이지 리다이렉트
  |     +-- 유효함: isAuthenticated = true
  |
  +-- login(token): 토큰 저장 + state 업데이트
  +-- logout(): 토큰 삭제 + state 초기화 + 리다이렉트
  +-- getToken(): 현재 토큰 반환 (API 요청용)
```

### 2.2 인증 가드 패턴
```
// 보호된 페이지 레이아웃
AuthGuard 컴포넌트
  +-- isAuthenticated 확인
  +-- false: /login으로 리다이렉트
  +-- true: children 렌더링
```

### 2.3 세션 만료 처리 패턴
- API 응답 401 감지 → 자동 로그아웃 + 만료 안내 메시지
- 토큰 만료 시간 주기적 확인 (선택적)

---

## 3. API 통신 패턴

### 3.1 API 클라이언트 구조
```
lib/api-client.ts
  |
  +-- apiClient 객체
  |     +-- baseUrl: NEXT_PUBLIC_API_URL || null
  |     +-- get(path, options): GET 요청
  |     +-- post(path, body, options): POST 요청
  |     +-- put(path, body, options): PUT 요청
  |     +-- delete(path, options): DELETE 요청
  |
  +-- 공통 처리
        +-- Authorization 헤더 자동 추가
        +-- 응답 상태 코드 확인
        +-- 401: 자동 로그아웃 트리거
        +-- 에러 응답: 사용자 친화적 메시지 변환
```

### 3.2 목업/실제 API 전환 패턴
```
환경변수 기반 분기:

NEXT_PUBLIC_API_URL 설정됨 → 실제 백엔드 API 호출
NEXT_PUBLIC_API_URL 미설정 → mock-data.ts에서 목업 데이터 반환

lib/api-client.ts 내부:
  if (!baseUrl) {
    return mockDataHandler(path, method, body);
  }
  return fetch(baseUrl + path, options);
```

### 3.3 목업 SSE 패턴
```
lib/mock-sse.ts:
  +-- MockSSEGenerator 클래스
  |     +-- setInterval로 주기적 이벤트 생성
  |     +-- order_created, order_status_changed, order_deleted 랜덤 발생
  |     +-- 콜백 함수로 이벤트 전달
  |
  +-- OrderContext에서 분기:
        if (!apiUrl) {
          // MockSSEGenerator 사용
        } else {
          // 실제 EventSource 사용
        }
```

---

## 4. 에러 처리 패턴

### 4.1 글로벌 에러 바운더리
```
앱 전체를 감싸는 단일 ErrorBoundary:

ErrorBoundary (class component)
  +-- componentDidCatch: 에러 로깅 (console.error)
  +-- fallback UI: "문제가 발생했습니다" + 새로고침 버튼
  +-- 에러 정보: timestamp, component stack (개발 환경만)
```

### 4.2 API 에러 처리 패턴
```
API 호출 실패 시:
  +-- 네트워크 에러: "서버에 연결할 수 없습니다"
  +-- 401 Unauthorized: 자동 로그아웃
  +-- 403 Forbidden: "접근 권한이 없습니다"
  +-- 404 Not Found: "요청한 데이터를 찾을 수 없습니다"
  +-- 500 Server Error: "서버 오류가 발생했습니다"
  +-- 기타: "알 수 없는 오류가 발생했습니다"

내부 시스템 정보 노출 금지 (stack trace, 서버 경로 등)
```

### 4.3 폼 검증 에러 패턴
```
MUI 폼 컴포넌트 활용:
  +-- TextField error + helperText props
  +-- 클라이언트 측 검증 (필수 필드, 가격 범위, 파일 크기)
  +-- 서버 측 검증 에러 매핑
```

---

## 5. 국제화 패턴

### 5.1 next-intl 구조
```
messages/
  +-- ko.json    # 한국어 (기본)
  +-- en.json    # 영어

페이지별 네임스페이스:
  {
    "login": {
      "title": "관리자 로그인",
      "storeId": "매장 식별자",
      "username": "사용자명",
      "password": "비밀번호",
      "submit": "로그인",
      "error": "로그인에 실패했습니다"
    },
    "dashboard": {
      "title": "주문 대시보드",
      "tableCard": { ... },
      "connectionStatus": { ... }
    },
    "menu": { ... },
    "order": { ... },
    "history": { ... },
    "common": {
      "confirm": "확인",
      "cancel": "취소",
      "delete": "삭제",
      "save": "저장",
      "loading": "로딩 중...",
      "error": "오류가 발생했습니다"
    }
  }
```

### 5.2 날짜/시간 포맷
```
한국어: 2026년 4월 30일 14:30
영어: Apr 30, 2026 2:30 PM

Intl.DateTimeFormat 또는 next-intl의 useFormatter 활용
```

### 5.3 통화 포맷
```
한국어: ₩12,000
영어: ₩12,000 (원화 표기 동일)

Intl.NumberFormat 활용
```

---

## 6. 성능 최적화 패턴

### 6.1 렌더링 최적화
```
+-- React.memo: TableCard, OrderCard 등 리스트 아이템 컴포넌트
+-- useMemo: 테이블별 주문 필터링, 총액 계산
+-- useCallback: 이벤트 핸들러 (상태 변경, 삭제 등)
+-- key prop: 안정적인 key 사용 (order.id, table.id)
```

### 6.2 코드 스플리팅
```
Next.js App Router 기본 제공:
+-- 페이지별 자동 코드 스플리팅
+-- dynamic import: 모달, 이미지 업로더 등 지연 로딩
```

### 6.3 이미지 최적화
```
Next.js Image 컴포넌트:
+-- 자동 크기 최적화
+-- lazy loading 기본 적용
+-- 메뉴 이미지 썸네일 표시
```

---

## 7. 반응형 디자인 패턴

### 7.1 MUI 브레이크포인트 활용
```
데스크톱 (lg, xl): 1024px 이상
  +-- 대시보드: 4열 그리드
  +-- 사이드바 네비게이션 표시

태블릿 (md): 768px ~ 1023px
  +-- 대시보드: 2열 그리드
  +-- 햄버거 메뉴 네비게이션
```

### 7.2 터치 친화적 UI
```
+-- 최소 터치 타겟: 44x44px
+-- 버튼 간 충분한 간격
+-- 스와이프 제스처 미사용 (단순 탭 기반)
```

---

## 8. 테스트 패턴

### 8.1 컴포넌트 테스트 패턴
```
Jest + React Testing Library:
+-- render: 컴포넌트 렌더링
+-- screen.getByRole / getByTestId: 요소 조회
+-- userEvent: 사용자 상호작용 시뮬레이션
+-- waitFor: 비동기 상태 변경 대기
```

### 8.2 Context 테스트 패턴
```
커스텀 래퍼로 Context Provider 감싸기:
+-- AdminAuthContext: 인증 상태 변경 테스트
+-- OrderContext: SSE 이벤트 처리 테스트 (목업 이벤트)
```

### 8.3 API 클라이언트 테스트 패턴
```
fetch 모킹:
+-- jest.fn()으로 global.fetch 모킹
+-- 성공/실패 응답 시뮬레이션
+-- 인증 헤더 포함 확인
```

---

## 디자인 패턴 요약

| 영역 | 패턴 | 구현 방식 |
|---|---|---|
| 실시간 통신 | SSE + 재연결 | EventSource + 5초/5회 재연결 + 전체 재조회 |
| 인증 | JWT + 가드 | AdminAuthContext + AuthGuard + 자동 로그아웃 |
| API 통신 | 환경변수 분기 | fetch API + NEXT_PUBLIC_API_URL 분기 |
| 에러 처리 | 단일 에러 바운더리 | 글로벌 ErrorBoundary + API 에러 매핑 |
| 국제화 | 페이지별 네임스페이스 | next-intl + ko/en JSON |
| 성능 | 메모이제이션 + 코드 스플리팅 | React.memo + Next.js 자동 스플리팅 |
| 반응형 | MUI 브레이크포인트 | 데스크톱 4열 / 태블릿 2열 그리드 |
| 테스트 | RTL + fetch 모킹 | Jest + React Testing Library |
