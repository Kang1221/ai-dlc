# NFR Requirements — Unit 2: Frontend Customer (고객용 프론트엔드)

---

## 1. 성능 요구사항

### NFR-FC-PERF-01: 초기 로딩 성능
- First Contentful Paint (FCP): 1.5초 이내
- Largest Contentful Paint (LCP): 2.5초 이내
- Next.js App Router의 Server Components 활용으로 초기 HTML 빠른 전달
- 코드 스플리팅 및 동적 임포트로 초기 번들 크기 최소화

### NFR-FC-PERF-02: 이미지 로딩 최적화
- `next/image` 컴포넌트 사용으로 자동 이미지 최적화
- Lazy loading 기본 적용 (뷰포트 진입 시 로딩)
- WebP/AVIF 자동 변환
- 메뉴 이미지 placeholder (blur) 적용으로 CLS 방지

### NFR-FC-PERF-03: 번들 크기 최적화
- 페이지별 코드 스플리팅 (App Router 자동)
- 동적 임포트 (`next/dynamic`) 활용 — 모달, 무거운 컴포넌트
- 트리 쉐이킹으로 미사용 코드 제거
- shadcn/ui 컴포넌트 개별 임포트 (전체 번들 방지)

### NFR-FC-PERF-04: 클라이언트 상태 성능
- CartContext 업데이트 시 불필요한 리렌더링 방지 (useMemo, useCallback)
- localStorage 동기화는 디바운스 적용 (300ms)
- 메뉴 목록 API 응답 클라이언트 캐싱 (SWR 또는 React Query 패턴)

---

## 2. 보안 요구사항

### NFR-FC-SEC-01: XSS 방지 (SECURITY-05 관련)
- React의 기본 이스케이핑 활용 (JSX 자동 이스케이핑)
- `dangerouslySetInnerHTML` 사용 금지
- 사용자 입력값 (매장ID, 테이블번호, 비밀번호) 클라이언트 측 검증
- Content Security Policy 헤더 설정 (Next.js middleware)

### NFR-FC-SEC-02: 토큰 관리 (SECURITY-08, SECURITY-12 관련)
- JWT 토큰은 localStorage에 저장 (테이블 태블릿 환경 특성상)
- 토큰 만료 시 자동 로그인 재시도 → 실패 시 SetupPage로 이동
- API 요청 시 Authorization Bearer 헤더에 토큰 포함
- 토큰 페이로드에서 민감 정보 노출 금지 (클라이언트에서 디코딩하지 않음)

### NFR-FC-SEC-03: CORS 및 네트워크 보안 (SECURITY-04, SECURITY-07 관련)
- API 클라이언트에서 백엔드 URL만 허용 (환경변수 기반)
- HTTP Security Headers 설정 (Next.js middleware):
  - `X-Content-Type-Options: nosniff`
  - `X-Frame-Options: DENY`
  - `Referrer-Policy: strict-origin-when-cross-origin`
  - `Content-Security-Policy: default-src 'self'`
  - `Strict-Transport-Security: max-age=31536000; includeSubDomains`

### NFR-FC-SEC-04: 입력 검증 (SECURITY-05 관련)
- 매장 식별자: 1~50자, 영문/숫자/하이픈만 허용
- 테이블 번호: 1~999 정수
- 비밀번호: 8~128자
- 클라이언트 검증은 UX 목적, 서버 측 검증이 최종 방어선

### NFR-FC-SEC-05: 에러 응답 처리 (SECURITY-09, SECURITY-15 관련)
- API 에러 응답에서 내부 정보 노출 방지
- 사용자에게는 일반적인 에러 메시지만 표시
- 상세 에러는 콘솔 로그에만 기록 (개발 모드)

---

## 3. 사용성 요구사항

### NFR-FC-USE-01: 터치 친화적 UI
- 모든 인터랙티브 요소 최소 44x44px 터치 영역
- 버튼 간 최소 8px 간격
- 스와이프, 탭 등 터치 제스처 지원

### NFR-FC-USE-02: 반응형 레이아웃
- 태블릿 최적화 (768px ~ 1024px 기본)
- 모바일 지원 (320px ~ 767px)
- 데스크톱 지원 (1025px+)

### NFR-FC-USE-03: 시각적 피드백
- 버튼 클릭/탭 시 즉각적 시각 피드백 (100ms 이내)
- 로딩 상태 표시 (스켈레톤 UI 또는 스피너)
- 주문 성공/실패 시 명확한 피드백

### NFR-FC-USE-04: 기본 접근성
- 시맨틱 HTML 태그 사용 (header, nav, main, section, button)
- 이미지에 alt 텍스트 제공
- 키보드 네비게이션 지원 (Tab, Enter, Escape)
- 충분한 색상 대비 (텍스트 4.5:1 이상)

---

## 4. 신뢰성 요구사항

### NFR-FC-REL-01: 네트워크 에러 처리
- API 호출 실패 시 자동 재시도 (최대 3회, 지수 백오프)
- 오프라인 감지 및 사용자 알림
- 네트워크 복구 시 자동 재연결
- 주문 실패 시 장바구니 데이터 보존

### NFR-FC-REL-02: 로컬 스토리지 안정성
- localStorage 접근 실패 시 graceful fallback (인메모리)
- 장바구니 데이터 무결성 검증 (JSON 파싱 에러 처리)
- 스토리지 용량 초과 시 에러 처리

### NFR-FC-REL-03: 세션 복원
- 브라우저 새로고침 시 인증 상태 복원
- 토큰 유효성 검증 후 자동 로그인
- 장바구니 데이터 localStorage에서 복원

### NFR-FC-REL-04: 글로벌 에러 핸들링 (SECURITY-15 관련)
- React Error Boundary로 컴포넌트 에러 격리
- 전역 에러 핸들러 (unhandledrejection, error 이벤트)
- 에러 발생 시 사용자 친화적 fallback UI 표시

---

## 5. 유지보수성 요구사항

### NFR-FC-MAINT-01: 코드 구조
- 기능별 디렉토리 구조 (pages, components, contexts, lib, types)
- 컴포넌트 단일 책임 원칙
- 비즈니스 로직과 UI 로직 분리

### NFR-FC-MAINT-02: 타입 안전성
- TypeScript strict 모드 사용
- API 요청/응답 타입 정의 (자체 types/ 디렉토리)
- 통합 시 Unit 4(Shared Contract)의 공유 타입으로 교체 가능한 구조
  - 자체 타입은 `types/` 디렉토리에 격리
  - 타입 임포트 경로를 `@/types`로 통일하여 교체 용이

### NFR-FC-MAINT-03: 테스트 커버리지
- 단위 테스트: Vitest + React Testing Library
- Context 로직 테스트
- 유틸리티 함수 테스트
- 컴포넌트 렌더링 테스트

### NFR-FC-MAINT-04: 협업 호환성 (Cross-Unit Compatibility)
- API 클라이언트는 환경변수 `NEXT_PUBLIC_API_URL`로 백엔드 URL 전환
- 목업 데이터는 `lib/mock-data.ts`에 격리 — 통합 시 제거 또는 개발 모드 전용
- 타입 정의는 Functional Design의 도메인 엔티티와 1:1 매핑
- API 엔드포인트 경로는 Application Design의 라우터 Prefix와 일치
- 통합 시 변경 최소화: API URL 환경변수 설정 + 타입 임포트 경로 변경만으로 전환

---

## 6. Security Compliance Summary

| Rule | Status | 비고 |
|---|---|---|
| SECURITY-01 | N/A | 프론트엔드 — 데이터 저장소 없음 (localStorage는 클라이언트 측) |
| SECURITY-02 | N/A | 프론트엔드 — 네트워크 중간자 없음 |
| SECURITY-03 | N/A | 프론트엔드 — 서버 로깅은 백엔드 담당, 클라이언트 콘솔 로그만 사용 |
| SECURITY-04 | Compliant | HTTP Security Headers — Next.js middleware로 설정 (NFR-FC-SEC-03) |
| SECURITY-05 | Compliant | 입력 검증 — 클라이언트 측 검증 + 서버 최종 검증 (NFR-FC-SEC-04) |
| SECURITY-06 | N/A | 프론트엔드 — IAM 정책 없음 |
| SECURITY-07 | N/A | 프론트엔드 — 네트워크 구성 없음 (백엔드/인프라 담당) |
| SECURITY-08 | Compliant | 토큰 기반 인증, API 요청 시 Bearer 토큰 포함 (NFR-FC-SEC-02) |
| SECURITY-09 | Compliant | 에러 응답에서 내부 정보 노출 방지 (NFR-FC-SEC-05) |
| SECURITY-10 | Compliant | 의존성 lock 파일 사용, 정확한 버전 고정 (tech-stack-decisions.md) |
| SECURITY-11 | Compliant | 보안 로직 격리 (AuthContext), 입력 검증 모듈화 |
| SECURITY-12 | Compliant | JWT 토큰 관리, 세션 만료 처리 (NFR-FC-SEC-02) |
| SECURITY-13 | N/A | 프론트엔드 — 외부 CDN 리소스 미사용 (Next.js 번들링) |
| SECURITY-14 | N/A | 프론트엔드 — 서버 모니터링/알림은 백엔드 담당 |
| SECURITY-15 | Compliant | Error Boundary, 글로벌 에러 핸들러 (NFR-FC-REL-04) |
