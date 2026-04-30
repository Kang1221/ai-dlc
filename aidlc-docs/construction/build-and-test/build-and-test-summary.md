# Build and Test Summary — bakery-table-order (Unit 1: Backend API)

## Build Status
- **Build Tool**: Poetry 1.8+ / Python 3.12+
- **Framework**: FastAPI 0.115+
- **Build Command**: `poetry install`
- **Server Command**: `poetry run uvicorn app.main:app --reload --port 8000`

## Test Execution Summary

### Unit Tests
- **총 테스트**: ~31개
- **테스트 프레임워크**: pytest 8.3+ / pytest-asyncio 0.24+
- **테스트 DB**: 인메모리 SQLite (`:memory:`)
- **커버리지 목표**: ~75% (서비스 + 리포지토리)
- **실행 명령**: `poetry run pytest --cov=app -v`

### Repository 테스트 (17개)
| 파일 | 테스트 수 |
|---|---|
| test_store_repository.py | 3 |
| test_menu_repository.py | 6 |
| test_order_repository.py | 4 |
| test_session_repository.py | 4 |

### Service 테스트 (14개)
| 파일 | 테스트 수 |
|---|---|
| test_auth_service.py | 3 |
| test_order_service.py | 4 |
| test_menu_service.py | 4 |
| test_table_service.py | 3 |

### Integration Tests
- **시나리오**: 6개 (인증, 주문, 관리자, 이용완료, 메뉴관리, 에러처리)
- **방식**: curl 기반 수동 통합 테스트
- **문서**: `integration-test-instructions.md`

### Performance Tests
- **목표**: API 응답 500ms 이내, 15명 동시 접속
- **방식**: curl + Python 동시 접속 스크립트
- **문서**: `performance-test-instructions.md`

### Additional Tests
- **Contract Tests**: N/A (Unit 4 Shared Contract에서 OpenAPI 명세로 검증)
- **Security Tests**: 코드 레벨 보안 검증 완료 (SECURITY-01~15 매핑)
- **E2E Tests**: N/A (프론트엔드 유닛 완료 후 통합 시 수행)

## 생성된 문서
1. `build-instructions.md` — 빌드 및 실행 가이드
2. `unit-test-instructions.md` — 단위 테스트 실행 가이드
3. `integration-test-instructions.md` — 통합 테스트 시나리오
4. `performance-test-instructions.md` — 성능 테스트 가이드
5. `build-and-test-summary.md` — 이 문서

## 다음 단계
- Unit 2~4 코드 생성 완료 후 전체 통합 테스트
- 프론트엔드 ↔ 백엔드 E2E 테스트
- 프로덕션 배포 준비 (Operations Phase)
