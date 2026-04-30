# 요구사항 명확화 추가 질문

답변 분석 중 몇 가지 확인이 필요한 사항이 발견되었습니다.
각 질문의 `[Answer]:` 태그 뒤에 선택한 알파벳을 입력해 주세요.

---

## Clarification 1: 프로젝트 저장소 구조
Q4에서 "분리된 저장소"를, Q6에서 "별도 프론트엔드 앱 분리"를 선택하셨습니다.
고객용 앱, 관리자용 앱, 백엔드 API 총 3개의 프로젝트가 됩니다.

현재 워크스페이스에서 이 3개 프로젝트를 어떻게 구성하시겠습니까?

A) 현재 워크스페이스를 모노레포로 사용 (frontend-customer/, frontend-admin/, backend/ 디렉토리로 분리)
B) 현재 워크스페이스에는 백엔드만 구현하고, 프론트엔드는 별도 워크스페이스에서 진행
C) 현재 워크스페이스에 3개 프로젝트 모두 각각의 독립 디렉토리로 구성하되, 각각 독립적인 package.json/pyproject.toml 유지
X) Other (please describe after [Answer]: tag below)

[Answer]: 

## Clarification 2: 이미지 스토리지와 로컬 개발 환경
Q8에서 "클라우드 스토리지(S3) 이미지 업로드"를, Q5에서 "로컬 개발 환경 우선"을 선택하셨습니다.

로컬 개발 환경에서 이미지 업로드를 어떻게 처리하시겠습니까?

A) 로컬 개발 시에는 로컬 파일 시스템에 저장하고, 프로덕션에서만 S3 사용 (환경별 스토리지 추상화)
B) 로컬 개발 시에도 실제 AWS S3 버킷 사용
C) LocalStack 등 로컬 AWS 에뮬레이터 사용
X) Other (please describe after [Answer]: tag below)

[Answer]: 

## Clarification 3: 멀티 매장과 매장 등록
Q7에서 "멀티 매장 지원"을 선택하셨습니다.

새로운 매장 등록은 어떻게 처리하시겠습니까?

A) 시스템 관리자(슈퍼 어드민)가 매장을 등록하는 별도 관리 기능 필요
B) 매장 데이터는 DB에 직접 시드(seed) 데이터로 등록 (별도 등록 UI 불필요)
C) 매장 자체 회원가입 기능 제공 (매장 운영자가 직접 가입)
X) Other (please describe after [Answer]: tag below)

[Answer]: 
