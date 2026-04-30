# NFR Requirements Plan — Unit 2: Frontend Customer (고객용 프론트엔드)

## 실행 계획

### Phase 1: Functional Design 분석
- [x] Functional Design 아티팩트 분석 (frontend-components.md, business-rules.md)
- [x] 고객용 프론트엔드 범위 확인 (5페이지, 6컴포넌트, 2Context)

### Phase 2: NFR 요구사항 평가
- [x] 성능 요구사항 정의
- [x] 보안 요구사항 정의
- [x] 사용성/접근성 요구사항 정의
- [x] 신뢰성 요구사항 정의
- [x] 유지보수성 요구사항 정의

### Phase 3: 기술 스택 결정
- [x] Next.js 프로젝트 구성 결정
- [x] 상태 관리 라이브러리 결정
- [x] UI 프레임워크/스타일링 결정
- [x] 테스트 프레임워크 결정
- [x] 빌드/번들링 설정 결정

### Phase 4: 아티팩트 생성
- [x] nfr-requirements.md 생성
- [x] tech-stack-decisions.md 생성

---

## 명확화 질문

### Question 1: Next.js 버전 및 라우팅 방식
Next.js 프로젝트에서 어떤 라우팅 방식을 사용하시겠습니까?

A) App Router (Next.js 14+, 권장) — Server Components, 파일 기반 라우팅
B) Pages Router (레거시) — 전통적인 Next.js 라우팅
X) Other (please describe after [Answer]: tag below)

[Answer]: A

### Question 2: CSS/스타일링 방식
프론트엔드 스타일링에 어떤 방식을 사용하시겠습니까?

A) Tailwind CSS — 유틸리티 퍼스트, 빠른 개발
B) CSS Modules — 컴포넌트 스코프 CSS
C) styled-components — CSS-in-JS
D) shadcn/ui + Tailwind CSS — 재사용 가능한 컴포넌트 + Tailwind
X) Other (please describe after [Answer]: tag below)

[Answer]: D

### Question 3: 테스트 프레임워크
단위 테스트에 어떤 프레임워크를 사용하시겠습니까?

A) Jest + React Testing Library — 가장 널리 사용
B) Vitest + React Testing Library — 빠른 실행, Vite 기반
X) Other (please describe after [Answer]: tag below)

[Answer]: B

### Question 4: 이미지 최적화 전략
메뉴 이미지 표시에 어떤 전략을 사용하시겠습니까?

A) Next.js Image 컴포넌트 (next/image) — 자동 최적화, lazy loading
B) 일반 img 태그 — 단순 구현
X) Other (please describe after [Answer]: tag below)

[Answer]: A

### Question 5: 오프라인/네트워크 에러 처리 수준
네트워크 에러 발생 시 어떤 수준의 처리를 원하시나요?

A) 기본 — 에러 메시지 표시, 재시도 버튼
B) 중간 — 에러 메시지 + 자동 재시도 (지수 백오프) + 오프라인 감지
C) 고급 — 위 + Service Worker 기반 오프라인 캐싱
X) Other (please describe after [Answer]: tag below)

[Answer]: B

### Question 6: 국제화(i18n) 지원
다국어 지원이 필요합니까?

A) 불필요 — 한국어 단일 언어
B) 향후 대비 — 구조만 준비 (실제 번역은 나중에)
X) Other (please describe after [Answer]: tag below)

[Answer]: A

### Question 7: 번들 크기 최적화 목표
초기 로딩 성능에 대한 목표가 있습니까?

A) 기본 — Next.js 기본 최적화만 사용
B) 적극적 — 코드 스플리팅, 동적 임포트, 트리 쉐이킹 적극 활용
X) Other (please describe after [Answer]: tag below)

[Answer]: B

### Question 8: 접근성(Accessibility) 수준
접근성 준수 수준을 어떻게 설정하시겠습니까?

A) 기본 — 시맨틱 HTML, alt 텍스트, 키보드 네비게이션
B) WCAG 2.1 AA — 색상 대비, 스크린 리더 지원, ARIA 레이블
X) Other (please describe after [Answer]: tag below)

[Answer]: A
