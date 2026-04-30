# Unit Test Execution — bakery-table-order (Unit 1: Backend API)

## 테스트 환경
- **프레임워크**: pytest 8.3+ / pytest-asyncio 0.24+
- **DB**: 인메모리 SQLite (`:memory:`)
- **커버리지 목표**: ~75% (서비스 + 리포지토리 레이어)

## 테스트 실행

### 1. 전체 단위 테스트 실행

```bash
cd backend
poetry run pytest -v
```

### 2. 커버리지 포함 실행

```bash
poetry run pytest --cov=app --cov-report=term-missing -v
```

### 3. 특정 레이어만 실행

```bash
# Repository 테스트만
poetry run pytest tests/test_repositories/ -v

# Service 테스트만
poetry run pytest tests/test_services/ -v
```

### 4. 특정 테스트 파일만 실행

```bash
poetry run pytest tests/test_services/test_order_service.py -v
```

## 테스트 목록

### Repository 테스트 (4 파일)
| 파일 | 테스트 수 | 대상 |
|---|---|---|
| `test_store_repository.py` | 3 | 매장 생성, 조회, 미존재 |
| `test_menu_repository.py` | 6 | 메뉴 CRUD, 카테고리 필터, 순서 |
| `test_order_repository.py` | 4 | 주문 생성, 세션 조회, 상태 변경, 삭제 |
| `test_session_repository.py` | 4 | 세션 생성, 활성 조회, 종료, 미존재 |

### Service 테스트 (4 파일)
| 파일 | 테스트 수 | 대상 |
|---|---|---|
| `test_auth_service.py` | 3 | 테이블 등록, 중복 등록, 미존재 매장 |
| `test_order_service.py` | 4 | 주문 생성, 미존재 메뉴, 상태 전이 정상/비정상 |
| `test_menu_service.py` | 4 | 메뉴 조회, 카테고리 필터, 생성, 미존재 삭제 |
| `test_table_service.py` | 3 | 테이블 목록, 세션 조회, 미존재 테이블 |

**총 테스트**: ~31개

## 예상 결과

```
========================= test session starts =========================
tests/test_repositories/test_store_repository.py::test_create_and_find_by_identifier PASSED
tests/test_repositories/test_store_repository.py::test_find_by_id PASSED
tests/test_repositories/test_store_repository.py::test_find_nonexistent_store PASSED
...
========================= 31 passed in X.XXs =========================
```

## 실패 시 대응

1. 테스트 출력에서 실패한 테스트 케이스 확인
2. `FAILED` 표시된 테스트의 에러 메시지 분석
3. 관련 코드 수정
4. `poetry run pytest -v` 재실행
