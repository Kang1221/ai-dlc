# NFR Requirements 명확화 질문 — bakery-table-order (Unit 1: Backend API)

아래 질문에 답변하여 비기능 요구사항과 기술 스택을 확정합니다.
각 질문의 `[Answer]:` 태그 뒤에 선택지 문자를 입력해 주세요.

---

## Question 1: API 응답 시간 목표
일반 API 엔드포인트(메뉴 조회, 주문 생성 등)의 목표 응답 시간은?

A) 200ms 이내 (빠른 응답, 최적화 필요)
B) 500ms 이내 (일반적인 웹 서비스 수준)
C) 1초 이내 (소규모 서비스에 적합)
D) Other (please describe after [Answer]: tag below)

[Answer]: B

---

## Question 2: 동시 접속 규모
단일 매장 기준 최대 동시 접속 수는? (테이블 태블릿 + 관리자)

A) 최대 15명 (10 테이블 + 관리자 5명)
B) 최대 30명 (20 테이블 + 관리자 10명)
C) 최대 50명 (확장 가능성 고려)
D) Other (please describe after [Answer]: tag below)

[Answer]: A

---

## Question 3: 데이터 백업 및 복구 전략
SQLite 데이터베이스의 백업 전략은?

A) 자동 백업 불필요 — 수동 파일 복사로 충분
B) 일일 자동 백업 (cron/스케줄러)
C) 실시간 WAL 모드 + 주기적 백업
D) Other (please describe after [Answer]: tag below)

[Answer]: B

---

## Question 4: 로깅 수준 및 저장소
백엔드 로깅 전략은?

A) 콘솔 출력만 (개발 환경 수준)
B) 구조화된 JSON 로깅 + 파일 저장 (로컬 운영)
C) 구조화된 JSON 로깅 + CloudWatch 연동 (AWS 프로덕션)
D) Other (please describe after [Answer]: tag below)

[Answer]: A

---

## Question 5: 테스트 커버리지 목표
Unit 1(Backend API)의 테스트 커버리지 목표는?

A) 핵심 비즈니스 로직만 (서비스 레이어 중심, ~60%)
B) 서비스 + 리포지토리 레이어 (~75%)
C) 전체 레이어 포함 (라우터 + 서비스 + 리포지토리, ~85%)
D) Other (please describe after [Answer]: tag below)

[Answer]: B

---

## Question 6: Rate Limiting 전략
API Rate Limiting 적용 범위는?

A) 로그인 엔드포인트만 (비즈니스 규칙의 로그인 시도 제한으로 충분)
B) 모든 공개 API에 기본 Rate Limiting 적용 (IP 기반)
C) 엔드포인트별 차등 Rate Limiting (로그인 엄격, 조회 완화)
D) Other (please describe after [Answer]: tag below)

[Answer]: B

---

## Question 7: CORS 정책
CORS(Cross-Origin Resource Sharing) 설정 방식은?

A) 개발 환경에서는 모든 origin 허용, 프로덕션에서는 특정 도메인만 허용
B) 환경 변수로 허용 origin 목록 관리 (개발/프로덕션 동일 방식)
C) 프론트엔드 도메인만 하드코딩 허용
D) Other (please describe after [Answer]: tag below)

[Answer]: B

---

## Question 8: 에러 응답 형식
API 에러 응답의 표준 형식은?

A) 간단한 형식 — `{"detail": "에러 메시지"}`  (FastAPI 기본)
B) 구조화된 형식 — `{"error": {"code": "ERROR_CODE", "message": "설명", "details": [...]}}`
C) RFC 7807 Problem Details 형식 — `{"type": "...", "title": "...", "status": 400, "detail": "..."}`
D) Other (please describe after [Answer]: tag below)

[Answer]: A

---

## Question 9: 이미지 업로드 보안
이미지 업로드 시 추가 보안 검증은?

A) 파일 확장자 + MIME 타입 검증만
B) 파일 확장자 + MIME 타입 + 매직 바이트 검증
C) 위 B + 이미지 리사이징/재인코딩 (악성 코드 제거)
D) Other (please describe after [Answer]: tag below)

[Answer]: C

---

## Question 10: Python 패키지 관리 도구
Python 의존성 관리 도구는?

A) pip + requirements.txt (전통적 방식)
B) Poetry + pyproject.toml (모던 패키지 관리)
C) uv + pyproject.toml (빠른 패키지 관리)
D) Other (please describe after [Answer]: tag below)

[Answer]: B
