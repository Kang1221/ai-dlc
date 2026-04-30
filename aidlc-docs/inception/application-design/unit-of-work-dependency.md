# Unit of Work 의존성 — 빵집 테이블오더 서비스

---

## 의존성 매트릭스

| Unit | Unit 1 (Backend) | Unit 2 (Customer FE) | Unit 3 (Admin FE) | Unit 4 (Shared) |
|---|---|---|---|---|
| **Unit 1** (Backend) | — | 없음 | 없음 | 없음 |
| **Unit 2** (Customer FE) | 없음 | — | 없음 | 없음 |
| **Unit 3** (Admin FE) | 없음 | 없음 | — | 없음 |
| **Unit 4** (Shared) | 없음 | 없음 | 없음 | — |

**모든 유닛 간 의존성: 없음 (완전 독립)**

---

## 독립성 보장 방법

### Unit 1 (Backend API)
- 독립적인 Python 프로젝트
- Functional Design 문서의 도메인 엔티티/비즈니스 로직을 직접 구현
- 자체 단위 테스트 포함

### Unit 2 (Frontend Customer)
- 독립적인 Next.js 프로젝트
- `mock-data.ts`에 메뉴, 주문 등 목업 데이터 포함
- API 클라이언트가 `NEXT_PUBLIC_API_URL` 환경변수 사용
- 환경변수 미설정 시 목업 데이터 반환 (개발 모드)
- 자체 TypeScript 타입 정의

### Unit 3 (Frontend Admin)
- 독립적인 Next.js 프로젝트
- `mock-data.ts`에 주문, 테이블, 메뉴 등 목업 데이터 포함
- `mock-sse.ts`에 목업 SSE 이벤트 생성기 포함
- API 클라이언트가 `NEXT_PUBLIC_API_URL` 환경변수 사용
- 환경변수 미설정 시 목업 데이터/SSE 반환 (개발 모드)
- 자체 TypeScript 타입 정의

### Unit 4 (Shared Contract)
- 독립적인 TypeScript 패키지
- Functional Design 문서 기반으로 OpenAPI 명세 작성
- 공유 타입은 통합 시 Unit 2, 3의 자체 타입을 교체

---

## 통합 계획

파일 통합 후 전원 공동 작업:

### Step 1: 타입 통합
- Unit 4의 공유 타입으로 Unit 2, 3의 자체 타입 교체
- 타입 불일치 해결

### Step 2: API 연결
- Unit 2, 3의 API 클라이언트를 Unit 1 실제 백엔드로 연결
- 목업 데이터 제거 또는 개발 모드 전용으로 유지
- SSE 목업을 실제 SSE 엔드포인트로 전환

### Step 3: 통합 검증
- 전체 흐름 테스트 (고객 주문, 관리자 모니터링)
- SSE 실시간 업데이트 검증
- 인증 흐름 검증

### Step 4: 환경 구성 + 문서화
- 개발 환경 스크립트 최종화
- README.md 작성
- 배포 가이드 (선택)

---

## 병렬화 다이어그램

```
+----------+
| Unit 1   |==============================>
| Backend  | [셋업] [인증] [메뉴] [주문] [SSE]
+----------+

+----------+
| Unit 2   |==============================>
| Cust. FE | [셋업+목업] [메뉴UI] [장바구니] [주문]
+----------+

+----------+
| Unit 3   |==============================>
| Admin FE | [셋업+목업] [대시보드] [관리] [SSE목업]
+----------+

+----------+
| Unit 4   |==============================>
| Shared   | [OpenAPI] [타입] [스크립트] [README]
+----------+

                                    [파일 통합]
                                    [전원: 타입통합+API연결+테스트+문서]
```

**병렬도**: 4/4 (100% — 모든 유닛 Day 1부터 완전 독립 작업)
**블로킹 포인트**: 없음
