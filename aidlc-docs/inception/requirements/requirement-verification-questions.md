# 요구사항 명확화 질문

아래 질문에 답변해 주세요. 각 질문의 `[Answer]:` 태그 뒤에 선택한 옵션의 알파벳을 입력해 주세요.
해당하는 옵션이 없으면 마지막 옵션(Other)을 선택하고 설명을 추가해 주세요.

---

## Question 1
백엔드 프레임워크로 어떤 기술 스택을 사용하시겠습니까?

A) Node.js + Express (JavaScript/TypeScript)
B) Node.js + NestJS (TypeScript)
C) Spring Boot (Java/Kotlin)
D) Python + FastAPI
X) Other (please describe after [Answer]: tag below)

[Answer]: D

## Question 2
프론트엔드 프레임워크로 어떤 기술 스택을 사용하시겠습니까?

A) React (JavaScript/TypeScript)
B) Next.js (React 기반 풀스택)
C) Vue.js
D) Angular
X) Other (please describe after [Answer]: tag below)

[Answer]: B

## Question 3
데이터베이스로 어떤 기술을 사용하시겠습니까?

A) PostgreSQL (관계형)
B) MySQL (관계형)
C) MongoDB (NoSQL Document)
D) SQLite (경량 관계형, 개발/소규모 매장용)
X) Other (please describe after [Answer]: tag below)

[Answer]: D

## Question 4
프로젝트 구조를 어떻게 구성하시겠습니까?

A) 모노레포 (프론트엔드 + 백엔드를 하나의 저장소에서 관리)
B) 분리된 저장소 (프론트엔드와 백엔드를 별도 저장소로 관리)
X) Other (please describe after [Answer]: tag below)

[Answer]: A

## Question 5
배포 환경은 어떻게 계획하고 계십니까?

A) AWS 클라우드 (EC2, RDS, S3 등)
B) Docker 컨테이너 기반 (Docker Compose)
C) 로컬 서버 / 온프레미스
D) 배포 환경은 아직 미정 (로컬 개발 환경만 우선 구성)
X) Other (please describe after [Answer]: tag below)

[Answer]: A - 테스트는 로컬 환경으로 구성

## Question 6
고객용 인터페이스와 관리자용 인터페이스를 어떻게 구성하시겠습니까?

A) 하나의 프론트엔드 앱에서 라우팅으로 분리
B) 별도의 프론트엔드 앱으로 분리 (고객용 앱 + 관리자용 앱)
X) Other (please describe after [Answer]: tag below)

[Answer]: B

## Question 7
매장(Store) 관리 범위는 어떻게 되나요? (멀티 매장 지원 여부)

A) 단일 매장만 지원 (MVP 단계에서는 하나의 매장만 운영)
B) 멀티 매장 지원 (여러 매장이 각각 독립적으로 운영)
X) Other (please describe after [Answer]: tag below)

[Answer]: B

## Question 8
메뉴 이미지 관리는 어떻게 하시겠습니까?

A) 외부 이미지 URL만 사용 (이미지 업로드 기능 없음)
B) 서버에 직접 이미지 업로드 및 저장
C) 클라우드 스토리지(S3 등)에 이미지 업로드
X) Other (please describe after [Answer]: tag below)

[Answer]: C - 테스트는 로컬환경으로 구성

## Question 9
테이블 수는 매장당 대략 어느 정도를 예상하시나요? (성능 설계 참고용)

A) 소규모 (1~10개 테이블)
B) 중규모 (11~30개 테이블)
C) 대규모 (31~100개 테이블)
X) Other (please describe after [Answer]: tag below)

[Answer]: A

## Question 10
주문 상태 변경 흐름은 어떻게 되나요?

A) 대기중 → 준비중 → 완료 (3단계)
B) 대기중 → 완료 (2단계, 간소화)
C) 대기중 → 접수 → 준비중 → 완료 (4단계)
X) Other (please describe after [Answer]: tag below)

[Answer]: C

## Question 11: Security Extensions
이 프로젝트에 보안 확장 규칙(SECURITY rules)을 적용하시겠습니까?

A) Yes — 모든 SECURITY 규칙을 blocking constraint로 적용 (프로덕션 수준 애플리케이션에 권장)
B) No — 모든 SECURITY 규칙 건너뛰기 (PoC, 프로토타입, 실험적 프로젝트에 적합)
X) Other (please describe after [Answer]: tag below)

[Answer]: A
