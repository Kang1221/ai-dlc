# Tech Stack Decisions — Unit 2: Frontend Customer (고객용 프론트엔드)

---

## 1. 핵심 프레임워크

| 기술 | 버전 | 선택 이유 |
|---|---|---|
| **Next.js** | 14.x | App Router, Server Components, 이미지 최적화, 코드 스플리팅 |
| **React** | 18.x | Next.js 14 기본 포함, Server Components 지원 |
| **TypeScript** | 5.x | 타입 안전성, 협업 시 타입 호환성 보장 |
| **Node.js** | 20.x LTS | Next.js 14 권장 런타임 |

---

## 2. UI/스타일링

| 기술 | 버전 | 선택 이유 |
|---|---|---|
| **Tailwind CSS** | 3.x | 유틸리티 퍼스트, 빠른 UI 개발, 번들 크기 최적화 (PurgeCSS) |
| **shadcn/ui** | latest | 재사용 가능한 컴포넌트, Tailwind 기반, 커스터마이징 용이 |
| **Radix UI** | latest | shadcn/ui 기반 headless 컴포넌트, 접근성 내장 |
| **lucide-react** | latest | 아이콘 라이브러리, 트리 쉐이킹 지원 |
| **tailwind-merge** | latest | Tailwind 클래스 충돌 해결 |
| **clsx** | latest | 조건부 클래스 결합 |

---

## 3. 상태 관리

| 기술 | 선택 이유 |
|---|---|
| **React Context API + useReducer** | 경량 상태 관리, 외부 의존성 없음 |
| **AuthContext** | 인증 상태 (토큰, 매장/테이블 정보) |
| **CartContext** | 장바구니 상태 (아이템, 총액, localStorage 동기화) |

---

## 4. API 통신

| 기술 | 선택 이유 |
|---|---|
| **fetch API** (네이티브) | 외부 의존성 없음, Next.js 캐싱 통합 |
| **커스텀 API 클라이언트** | 인터셉터 패턴 (토큰 주입, 에러 핸들링, 재시도) |
| **환경변수 기반 URL 전환** | `NEXT_PUBLIC_API_URL` — 목업 ↔ 실제 백엔드 전환 |

### API 클라이언트 전환 전략
```
개발 모드 (NEXT_PUBLIC_API_URL 미설정):
  → mock-data.ts에서 목업 데이터 반환

통합 모드 (NEXT_PUBLIC_API_URL 설정):
  → 실제 백엔드 API 호출
```

---

## 5. 테스트

| 기술 | 버전 | 선택 이유 |
|---|---|---|
| **Vitest** | latest | 빠른 실행, ESM 네이티브 지원, Jest 호환 API |
| **React Testing Library** | latest | 사용자 관점 테스트, DOM 기반 |
| **@testing-library/user-event** | latest | 사용자 인터랙션 시뮬레이션 |
| **jsdom** | latest | Vitest 브라우저 환경 시뮬레이션 |

---

## 6. 개발 도구

| 기술 | 선택 이유 |
|---|---|
| **ESLint** | 코드 품질, Next.js 기본 규칙 |
| **Prettier** | 코드 포맷팅 일관성 |
| **pnpm** | 빠른 패키지 설치, 디스크 효율, lock 파일 (SECURITY-10) |

---

## 7. 프로젝트 구조

```
frontend-customer/
+-- package.json
+-- pnpm-lock.yaml          # 의존성 lock 파일 (SECURITY-10)
+-- next.config.js
+-- tailwind.config.ts
+-- tsconfig.json
+-- vitest.config.ts
+-- .env.local               # NEXT_PUBLIC_API_URL (개발용)
+-- .env.example              # 환경변수 템플릿
+-- src/
|   +-- app/                  # App Router 페이지
|   |   +-- layout.tsx        # 루트 레이아웃 (Providers 래핑)
|   |   +-- page.tsx          # MenuPage (기본 페이지)
|   |   +-- setup/
|   |   |   +-- page.tsx      # SetupPage
|   |   +-- cart/
|   |   |   +-- page.tsx      # CartPage
|   |   +-- order-success/
|   |   |   +-- page.tsx      # OrderSuccessPage
|   |   +-- orders/
|   |       +-- page.tsx      # OrderHistoryPage
|   +-- components/           # UI 컴포넌트
|   |   +-- ui/               # shadcn/ui 기본 컴포넌트
|   |   +-- CategoryNav.tsx
|   |   +-- MenuCard.tsx
|   |   +-- CartItem.tsx
|   |   +-- CartSummary.tsx
|   |   +-- OrderCard.tsx
|   |   +-- StatusBadge.tsx
|   +-- contexts/             # React Context
|   |   +-- AuthContext.tsx
|   |   +-- CartContext.tsx
|   +-- lib/                  # 유틸리티, API 클라이언트
|   |   +-- api-client.ts     # API 클라이언트 (환경변수 기반 전환)
|   |   +-- mock-data.ts      # 목업 데이터 (개발용)
|   |   +-- utils.ts          # 공통 유틸리티
|   |   +-- validators.ts     # 입력 검증 함수
|   +-- types/                # TypeScript 타입 정의
|   |   +-- api.ts            # API 요청/응답 타입
|   |   +-- models.ts         # 도메인 모델 타입
|   |   +-- enums.ts          # 열거형 (OrderStatus, Category)
+-- tests/                    # 테스트 파일
|   +-- components/           # 컴포넌트 테스트
|   +-- contexts/             # Context 테스트
|   +-- lib/                  # 유틸리티 테스트
```

---

## 8. 협업 호환성 설계 (Cross-Unit Compatibility)

### 8.1 타입 교체 전략
- 자체 타입은 `src/types/` 디렉토리에 격리
- 모든 타입 임포트는 `@/types/models`, `@/types/api`, `@/types/enums` 경로 사용
- 통합 시 Unit 4의 공유 타입으로 교체:
  - `src/types/models.ts` → `shared/types/models.ts` 참조로 변경
  - `src/types/enums.ts` → `shared/types/enums.ts` 참조로 변경
  - `src/types/api.ts` → `shared/types/api.ts` 참조로 변경

### 8.2 API 엔드포인트 일치
- API 클라이언트의 엔드포인트 경로는 Application Design의 라우터 Prefix와 정확히 일치:
  - 인증: `/api/customer/auth/setup`, `/api/customer/auth/login`
  - 메뉴: `/api/customer/menus`
  - 주문: `/api/customer/orders`

### 8.3 목업 데이터 구조
- 목업 데이터는 백엔드 API 응답 형식과 동일한 구조
- Functional Design의 도메인 엔티티 필드명과 1:1 매핑
- 통합 시 목업 제거 후 실제 API 호출로 전환 (코드 변경 최소화)

### 8.4 환경변수 전환
```
# 개발 모드 (목업 데이터 사용)
# NEXT_PUBLIC_API_URL 미설정

# 통합 모드 (실제 백엔드 연결)
NEXT_PUBLIC_API_URL=http://localhost:8000
```

---

## 9. 의존성 목록 (정확한 버전 고정)

### dependencies
```json
{
  "next": "14.2.x",
  "react": "18.3.x",
  "react-dom": "18.3.x",
  "@radix-ui/react-slot": "^1.0.0",
  "class-variance-authority": "^0.7.0",
  "clsx": "^2.1.0",
  "lucide-react": "^0.400.0",
  "tailwind-merge": "^2.3.0",
  "tailwindcss-animate": "^1.0.0"
}
```

### devDependencies
```json
{
  "typescript": "5.x",
  "tailwindcss": "3.x",
  "postcss": "^8.4.0",
  "autoprefixer": "^10.4.0",
  "@types/node": "20.x",
  "@types/react": "18.x",
  "@types/react-dom": "18.x",
  "vitest": "^1.6.0",
  "@testing-library/react": "^16.0.0",
  "@testing-library/user-event": "^14.5.0",
  "@testing-library/jest-dom": "^6.4.0",
  "@vitejs/plugin-react": "^4.3.0",
  "jsdom": "^24.0.0",
  "eslint": "^8.57.0",
  "eslint-config-next": "14.2.x",
  "prettier": "^3.3.0"
}
```
