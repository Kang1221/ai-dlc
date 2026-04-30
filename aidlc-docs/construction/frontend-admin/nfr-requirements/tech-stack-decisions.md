# Tech Stack Decisions — Unit 3: Frontend Admin

---

## 1. 핵심 프레임워크

| 기술 | 선택 | 버전 | 근거 |
|---|---|---|---|
| **Runtime** | Next.js (App Router) | 14.x | SSR/SSG 지원, 파일 기반 라우팅, React 18 기반 |
| **Language** | TypeScript | 5.x | strict 모드, 타입 안전성 |
| **React** | React | 18.x | Next.js 14 기본 포함 |

---

## 2. UI/스타일링

| 기술 | 선택 | 버전 | 근거 |
|---|---|---|---|
| **UI 프레임워크** | Material UI (MUI) | 5.x | 풍부한 기본 컴포넌트, 관리자 대시보드에 적합, 테마 커스터마이징 |
| **아이콘** | @mui/icons-material | 5.x | MUI 통합 아이콘 세트 |
| **CSS-in-JS** | @emotion/react, @emotion/styled | 11.x | MUI 기본 스타일링 엔진 |

### MUI 선택 근거
- 관리자 대시보드에 필요한 Table, Card, Dialog, Form 등 컴포넌트 기본 제공
- 반응형 Grid 시스템 내장
- 테마 시스템으로 일관된 디자인 적용
- 기본 접근성 지원 (ARIA 속성 내장)

---

## 3. 상태 관리

| 기술 | 선택 | 근거 |
|---|---|---|
| **전역 상태** | React Context API | 설계 문서 기준 AdminAuthContext + OrderContext, 추가 라이브러리 불필요 |
| **로컬 상태** | useState, useReducer | React 내장 훅 |
| **서버 상태** | 직접 관리 (fetch + Context) | 별도 서버 상태 라이브러리 미사용 |

---

## 4. API 통신

| 기술 | 선택 | 근거 |
|---|---|---|
| **HTTP 클라이언트** | fetch API | 브라우저 내장, 별도 의존성 없음 |
| **SSE 클라이언트** | EventSource API | 브라우저 내장, SSE 표준 지원 |
| **목업 전환** | 환경변수 기반 | `NEXT_PUBLIC_API_URL` 미설정 시 목업 데이터 반환 |

### API 클라이언트 구조
```
lib/
├── api-client.ts      # fetch 래퍼 (인증 헤더, 에러 핸들링)
├── mock-data.ts       # 목업 데이터 (주문, 테이블, 메뉴)
└── mock-sse.ts        # 목업 SSE 이벤트 생성기
```

---

## 5. 국제화

| 기술 | 선택 | 버전 | 근거 |
|---|---|---|---|
| **i18n 프레임워크** | next-intl | 3.x | Next.js App Router 네이티브 지원, 경량 |
| **지원 언어** | ko (기본), en | — | 한국어 + 영어 |

### 번역 파일 구조
```
messages/
├── ko.json    # 한국어 번역
└── en.json    # 영어 번역
```

---

## 6. 테스트

| 기술 | 선택 | 버전 | 근거 |
|---|---|---|---|
| **테스트 러너** | Jest | 29.x | Next.js 공식 지원, 안정적 |
| **컴포넌트 테스트** | React Testing Library | 14.x | DOM 기반 테스트, 사용자 관점 |
| **테스트 유틸** | @testing-library/jest-dom | 6.x | 커스텀 매처 (toBeInTheDocument 등) |
| **사용자 이벤트** | @testing-library/user-event | 14.x | 실제 사용자 상호작용 시뮬레이션 |

---

## 7. 코드 품질

| 기술 | 선택 | 근거 |
|---|---|---|
| **린터** | ESLint | Next.js 기본 포함, TypeScript 규칙 |
| **포매터** | Prettier | 코드 스타일 일관성 |
| **타입 체크** | TypeScript strict | 엄격한 타입 검사 |

---

## 8. 개발 환경

| 항목 | 설정 |
|---|---|
| **Node.js** | 20.x LTS |
| **패키지 매니저** | npm |
| **개발 서버** | Next.js dev server (포트 3001) |
| **환경변수** | `.env.local` (NEXT_PUBLIC_API_URL) |

---

## 9. 의존성 목록

### Production Dependencies
```json
{
  "next": "14.x",
  "react": "18.x",
  "react-dom": "18.x",
  "@mui/material": "5.x",
  "@mui/icons-material": "5.x",
  "@emotion/react": "11.x",
  "@emotion/styled": "11.x",
  "next-intl": "3.x"
}
```

### Development Dependencies
```json
{
  "typescript": "5.x",
  "@types/react": "18.x",
  "@types/node": "20.x",
  "jest": "29.x",
  "@testing-library/react": "14.x",
  "@testing-library/jest-dom": "6.x",
  "@testing-library/user-event": "14.x",
  "jest-environment-jsdom": "29.x",
  "eslint": "8.x",
  "eslint-config-next": "14.x",
  "prettier": "3.x"
}
```

---

## 10. 기술 스택 결정 요약

```
+--------------------------------------------------+
|              Frontend Admin (Unit 3)              |
+--------------------------------------------------+
| Framework:  Next.js 14 (App Router) + TypeScript  |
| UI:         Material UI (MUI) 5                   |
| State:      React Context API                     |
| API:        fetch API + EventSource (SSE)         |
| i18n:       next-intl (ko + en)                   |
| Test:       Jest + React Testing Library          |
| Lint:       ESLint + Prettier                     |
| Node:       20.x LTS                             |
+--------------------------------------------------+
```
