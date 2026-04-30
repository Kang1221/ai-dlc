# 빵집 테이블오더 서비스 — Backend API

FastAPI 기반 빵집 테이블오더 서비스 백엔드입니다.

## 기술 스택

- Python 3.12+
- FastAPI 0.115+
- SQLite (aiosqlite)
- JWT 인증 (PyJWT)
- Poetry 패키지 관리

## 셋업

### 1. 의존성 설치

```bash
cd backend
poetry install
```

### 2. 환경 변수 설정

```bash
cp .env.example .env
# .env 파일에서 JWT_SECRET_KEY를 랜덤 값으로 변경
```

### 3. 시드 데이터 생성

```bash
poetry run python seed_data.py
```

### 4. 서버 실행

```bash
poetry run uvicorn app.main:app --reload --port 8000
```

### 5. API 문서 확인

- Swagger UI: http://localhost:8000/docs
- ReDoc: http://localhost:8000/redoc

## 시드 데이터

| 항목 | 값 |
|---|---|
| 매장 식별자 | `happy-bakery` |
| 관리자 | `admin` / `admin1234` |
| 테이블 | 1~5번 / `table1234` |
| 메뉴 | 14개 (빵, 케이크, 샌드위치, 음료, 디저트) |

## 테스트 실행

```bash
poetry run pytest -v
poetry run pytest --cov=app --cov-report=term-missing
```
