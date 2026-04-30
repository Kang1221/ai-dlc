# NFR Requirements — Unit 3: Frontend Admin

---

## 1. 성능 요구사항

### NFR-PERF-01: 실시간 업데이트 반영 속도
- SSE 이벤트 수신 후 **2초 이내** UI 반영
- 대시보드 테이블 카드, 주문 상태 변경이 실시간으로 갱신

### NFR-PERF-02: 페이지 초기 로딩
- 첫 페이지 로딩 (LCP): **3초 이내**
- 페이지 간 전환 (SPA 라우팅): **500ms 이내**
- JavaScript 번들 크기 최적화 (코드 스플리팅 적용)

### NFR-PERF-03: 렌더링 성능
- 대시보드 테이블 카드 최대 30개 동시 렌더링 시 프레임 드롭 없음
- 주문 목록 스크롤 시 부드러운 렌더링 (60fps 유지)
- 불필요한 리렌더링 방지 (React.memo, useMemo, useCallback 활용)

---

## 2. 가용성/안정성 요구사항

### NFR-AVAIL-01: SSE 재연결 전략
- 연결 끊김 시 **5초 간격** 자동 재연결
- 최대 **5회** 재연결 시도
- 5회 초과 시 **페이지 새로고침 안내** 메시지 표시
- 연결 상태를 ConnectionStatus 컴포넌트로 시각적 표시

### NFR-AVAIL-02: 오프라인 대응
- SSE 연결 끊김 시에도 기존 로드된 데이터는 유지
- 네트워크 복구 후 최신 데이터 자동 동기화 (전체 주문 재조회)

### NFR-AVAIL-03: 에러 복원력
- 글로벌 에러 바운더리로 앱 크래시 방지
- API 호출 실패 시 사용자 친화적 에러 메시지 표시
- 에러 발생 시에도 다른 기능은 정상 동작 유지

---

## 3. 호환성 요구사항

### NFR-COMPAT-01: 브라우저 지원
- **Chrome**: 최신 2개 버전
- **Safari**: 최신 2개 버전
- **Firefox**: 최신 2개 버전

### NFR-COMPAT-02: 반응형 디자인
- **데스크톱**: 1024px 이상 (카운터 PC)
- **태블릿**: 768px ~ 1023px (태블릿 디바이스)
- 모바일 레이아웃은 지원 범위 외

### NFR-COMPAT-03: 디바이스 입력
- 마우스/키보드 (데스크톱)
- 터치 (태블릿) — 최소 터치 타겟 44x44px

---

## 4. 보안 요구사항

### NFR-SEC-01: 인증 토큰 관리
- JWT 토큰은 localStorage에 저장
- 모든 API 요청에 Authorization 헤더 포함
- 토큰 만료 시 자동 로그아웃 및 로그인 페이지 리다이렉트

### NFR-SEC-02: XSS 방지
- 사용자 입력 데이터 렌더링 시 React의 기본 이스케이핑 활용
- dangerouslySetInnerHTML 사용 금지
- CSP 호환 코드 작성 (인라인 스크립트 미사용)

### NFR-SEC-03: CORS 정책
- API 클라이언트에서 credentials 포함 요청 시 명시적 origin 설정
- 환경변수 기반 API URL 관리

### NFR-SEC-04: 민감 데이터 보호
- 비밀번호 필드는 type="password" 사용
- 에러 메시지에 내부 시스템 정보 노출 금지
- 콘솔 로그에 토큰, 비밀번호 등 민감 정보 출력 금지

---

## 5. 접근성 요구사항

### NFR-A11Y-01: 기본 접근성
- 시맨틱 HTML 태그 사용 (header, nav, main, section, button 등)
- 기본 키보드 네비게이션 지원 (Tab, Enter, Escape)
- 폼 요소에 label 연결
- 이미지에 alt 속성 제공
- 충분한 색상 대비 (MUI 기본 테마 활용)

---

## 6. 국제화 요구사항

### NFR-I18N-01: 다국어 지원
- **한국어** (기본 언어) + **영어** 지원
- next-intl 또는 react-i18next 기반 국제화 프레임워크 적용
- 번역 키 기반 텍스트 관리 (하드코딩 금지)
- 날짜/시간 포맷 로케일 대응 (한국: YYYY년 MM월 DD일, 영어: MMM DD, YYYY)
- 통화 포맷 로케일 대응 (한국: ₩1,000, 영어: ₩1,000)

---

## 7. 유지보수성 요구사항

### NFR-MAINT-01: 코드 품질
- TypeScript strict 모드 사용
- ESLint + Prettier 코드 포맷팅
- 컴포넌트별 단위 테스트 (Jest + React Testing Library)

### NFR-MAINT-02: 프로젝트 구조
- 기능별 디렉토리 구조 (pages, components, contexts, lib, types)
- 공통 컴포넌트와 페이지별 컴포넌트 분리
- API 클라이언트 모듈화 (목업/실제 전환 가능)

### NFR-MAINT-03: 에러 모니터링
- 콘솔 로깅 (개발 환경)
- 글로벌 에러 바운더리 (프로덕션 환경)
- 구조화된 에러 로깅 (timestamp, component, error message)

---

## 8. 테스트 요구사항

### NFR-TEST-01: 단위 테스트
- 모든 컴포넌트에 대한 단위 테스트 작성
- 모든 Context에 대한 단위 테스트 작성
- 모든 유틸리티 함수에 대한 단위 테스트 작성
- Jest + React Testing Library 사용

### NFR-TEST-02: 목업 데이터 테스트
- 목업 데이터로 독립 실행 가능
- 목업 SSE 이벤트로 실시간 기능 테스트 가능
- 환경변수 전환으로 목업/실제 API 전환

---

## NFR 요약 매트릭스

| 카테고리 | ID | 핵심 지표 |
|---|---|---|
| 성능 | NFR-PERF-01 | SSE 이벤트 2초 이내 반영 |
| 성능 | NFR-PERF-02 | LCP 3초 이내, 라우팅 500ms 이내 |
| 가용성 | NFR-AVAIL-01 | SSE 5초 간격 재연결, 최대 5회 |
| 호환성 | NFR-COMPAT-01 | Chrome/Safari/Firefox 최신 2버전 |
| 호환성 | NFR-COMPAT-02 | 데스크톱 + 태블릿 반응형 |
| 보안 | NFR-SEC-01~04 | JWT 관리, XSS 방지, CORS |
| 접근성 | NFR-A11Y-01 | 기본 접근성 (시맨틱 HTML, 키보드) |
| 국제화 | NFR-I18N-01 | 한국어 + 영어 |
| 테스트 | NFR-TEST-01 | Jest + RTL 단위 테스트 |
