# Code Generation Summary — Unit 3: Frontend Admin

---

## 생성된 파일 목록

### 프로젝트 설정 (7개)
| 파일 | 설명 |
|---|---|
| `frontend-admin/package.json` | 프로젝트 의존성 및 스크립트 |
| `frontend-admin/tsconfig.json` | TypeScript 설정 (strict 모드) |
| `frontend-admin/next.config.js` | Next.js + next-intl 설정 |
| `frontend-admin/jest.config.js` | Jest 테스트 설정 |
| `frontend-admin/jest.setup.ts` | Jest 셋업 (testing-library) |
| `frontend-admin/.eslintrc.json` | ESLint 설정 |
| `frontend-admin/.prettierrc` | Prettier 설정 |

### 타입 정의 (1개)
| 파일 | 설명 |
|---|---|
| `src/types/index.ts` | 전체 도메인 타입, API 타입, SSE 이벤트 타입 |

### 인프라 (6개)
| 파일 | 설명 |
|---|---|
| `src/lib/theme.ts` | MUI 기본 테마 |
| `src/lib/api-client.ts` | fetch 래퍼 + 목업 분기 + 에러 핸들링 |
| `src/lib/mock-data.ts` | 목업 데이터 + API 핸들러 |
| `src/lib/mock-sse.ts` | MockSSEGenerator |
| `src/i18n.ts` | next-intl 설정 |
| `src/middleware.ts` | 로케일 미들웨어 |

### 국제화 (2개)
| 파일 | 설명 |
|---|---|
| `messages/ko.json` | 한국어 번역 |
| `messages/en.json` | 영어 번역 |

### Context (2개)
| 파일 | 설명 |
|---|---|
| `src/contexts/AdminAuthContext.tsx` | 인증 상태 관리 |
| `src/contexts/OrderContext.tsx` | 주문 + SSE 상태 관리 |

### 페이지 (6개)
| 파일 | 설명 |
|---|---|
| `src/app/layout.tsx` | RootLayout (서버 컴포넌트) |
| `src/app/ThemeRegistry.tsx` | Provider 래핑 (클라이언트) |
| `src/app/login/page.tsx` | 관리자 로그인 |
| `src/app/page.tsx` | 대시보드 |
| `src/app/tables/[id]/page.tsx` | 테이블 상세 |
| `src/app/menus/page.tsx` | 메뉴 관리 |
| `src/app/history/page.tsx` | 과거 주문 내역 |

### 컴포넌트 (11개)
| 파일 | 설명 |
|---|---|
| `src/components/ErrorBoundary.tsx` | 글로벌 에러 바운더리 |
| `src/components/AuthGuard.tsx` | 인증 가드 |
| `src/components/AppNavigation.tsx` | 사이드바/햄버거 네비게이션 |
| `src/components/ConfirmDialog.tsx` | 확인 팝업 |
| `src/components/ConnectionStatus.tsx` | SSE 연결 상태 |
| `src/components/TableCard.tsx` | 테이블 카드 |
| `src/components/OrderDetailModal.tsx` | 주문 상세 모달 |
| `src/components/OrderStatusButton.tsx` | 주문 상태 변경 |
| `src/components/MenuForm.tsx` | 메뉴 등록/수정 폼 |
| `src/components/MenuListItem.tsx` | 메뉴 목록 항목 |
| `src/components/ImageUploader.tsx` | 이미지 업로드 |
| `src/components/DateFilter.tsx` | 날짜 필터 |

### 테스트 (11개)
| 파일 | 설명 |
|---|---|
| `tests/contexts/AdminAuthContext.test.tsx` | 인증 Context 테스트 |
| `tests/contexts/OrderContext.test.tsx` | 주문 Context 테스트 |
| `tests/components/ErrorBoundary.test.tsx` | 에러 바운더리 테스트 |
| `tests/components/AuthGuard.test.tsx` | 인증 가드 테스트 |
| `tests/components/ConfirmDialog.test.tsx` | 확인 팝업 테스트 |
| `tests/components/ConnectionStatus.test.tsx` | 연결 상태 테스트 |
| `tests/components/TableCard.test.tsx` | 테이블 카드 테스트 |
| `tests/components/OrderStatusButton.test.tsx` | 상태 변경 버튼 테스트 |
| `tests/components/MenuForm.test.tsx` | 메뉴 폼 테스트 |
| `tests/components/DateFilter.test.tsx` | 날짜 필터 테스트 |
| `tests/pages/LoginPage.test.tsx` | 로그인 페이지 테스트 |

---

## 총 파일 수: 46개
- 설정: 8개
- 소스 코드: 27개 (타입 1 + 인프라 6 + i18n 2 + Context 2 + 페이지 7 + 컴포넌트 12)
- 테스트: 11개

## Story 커버리지: 18/18 (100%)
