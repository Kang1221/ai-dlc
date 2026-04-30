# NFR Requirements 질문 — Unit 3: Frontend Admin

아래 질문에 답변해 주세요. 각 질문의 [Answer]: 태그 뒤에 선택지 문자를 입력해 주세요.
해당하는 선택지가 없으면 마지막 옵션(Other)을 선택하고 설명을 추가해 주세요.

---

## Question 1
관리자 대시보드의 실시간 업데이트 성능 요구사항은 어느 수준인가요?

A) 2초 이내 반영 (일반적인 실시간 모니터링)
B) 1초 이내 반영 (빠른 응답 필요)
C) 5초 이내 반영 (느슨한 실시간)
D) Other (please describe after [Answer]: tag below)

[Answer]: A

---

## Question 2
관리자 앱의 브라우저 지원 범위는 어떻게 설정하나요?

A) 최신 Chrome만 지원 (카운터 PC/태블릿 고정 환경)
B) Chrome + Safari + Firefox 최신 2개 버전
C) 모든 주요 브라우저 최신 버전 (Chrome, Safari, Firefox, Edge)
D) Other (please describe after [Answer]: tag below)

[Answer]: B

---

## Question 3
관리자 앱의 반응형 디자인 요구사항은 어느 수준인가요?

A) 데스크톱 + 태블릿 (카운터 PC와 태블릿 모두 지원)
B) 데스크톱 전용 (카운터 PC만 사용)
C) 데스크톱 + 태블릿 + 모바일 (모든 디바이스)
D) Other (please describe after [Answer]: tag below)

[Answer]: A

---

## Question 4
SSE 연결 끊김 시 재연결 전략은 어떻게 설정하나요?

A) 3초 간격 자동 재연결, 최대 10회 시도 후 수동 재연결 버튼 표시
B) 지수 백오프 (1초→2초→4초→...) 자동 재연결, 무제한 시도
C) 5초 간격 자동 재연결, 최대 5회 시도 후 페이지 새로고침 안내
D) Other (please describe after [Answer]: tag below)

[Answer]: C

---

## Question 5
관리자 앱의 UI 프레임워크/컴포넌트 라이브러리 선택은?

A) Tailwind CSS만 사용 (유틸리티 기반, 커스텀 컴포넌트 직접 구현)
B) shadcn/ui + Tailwind CSS (재사용 가능한 컴포넌트 + 유틸리티)
C) Material UI (MUI) (풍부한 기본 컴포넌트)
D) Chakra UI (접근성 중심 컴포넌트)
E) Other (please describe after [Answer]: tag below)

[Answer]: C

---

## Question 6
관리자 앱의 상태 관리 복잡도를 고려할 때, 추가 상태 관리 라이브러리가 필요한가요?

A) React Context API만 사용 (설계 문서 기준, AdminAuthContext + OrderContext)
B) Zustand 추가 사용 (가벼운 전역 상태 관리)
C) Redux Toolkit 사용 (복잡한 상태 관리)
D) Other (please describe after [Answer]: tag below)

[Answer]: A

---

## Question 7
API 통신 라이브러리 선택은?

A) fetch API (내장, 별도 라이브러리 없음)
B) Axios (인터셉터, 에러 핸들링 편의)
C) ky (경량 fetch 래퍼)
D) Other (please describe after [Answer]: tag below)

[Answer]: A

---

## Question 8
관리자 앱의 접근성(Accessibility) 요구 수준은?

A) WCAG 2.1 AA 수준 (키보드 네비게이션, 스크린 리더, 색상 대비)
B) 기본 접근성만 (시맨틱 HTML, 기본 키보드 지원)
C) WCAG 2.1 AAA 수준 (최고 수준 접근성)
D) Other (please describe after [Answer]: tag below)

[Answer]: B

---

## Question 9
테스트 프레임워크 선택은?

A) Jest + React Testing Library (표준 조합)
B) Vitest + React Testing Library (Vite 기반, 빠른 실행)
C) Playwright (E2E 테스트 중심)
D) Other (please describe after [Answer]: tag below)

[Answer]: A

---

## Question 10
관리자 앱의 국제화(i18n) 지원이 필요한가요?

A) 한국어 전용 (국제화 불필요)
B) 한국어 + 영어 (기본 다국어)
C) 다국어 프레임워크 구축 (향후 확장 대비)
D) Other (please describe after [Answer]: tag below)

[Answer]: B

---

## Question 11
관리자 앱의 에러 모니터링/로깅 전략은?

A) 콘솔 로깅 + 글로벌 에러 바운더리 (기본)
B) Sentry 등 외부 에러 모니터링 서비스 연동
C) 커스텀 에러 로깅 (백엔드 API로 에러 전송)
D) Other (please describe after [Answer]: tag below)

[Answer]: A
