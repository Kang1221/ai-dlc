# Build Instructions — bakery-table-order (Unit 1: Backend API)

## Prerequisites
- **Python**: 3.12+
- **Poetry**: 1.8+ (`pip install poetry`)
- **OS**: Windows / macOS / Linux

## Build Steps

### 1. 의존성 설치

```bash
cd backend
poetry install
```

### 2. 환경 변수 설정

```bash
cp .env.example .env
```

`.env` 파일에서 `JWT_SECRET_KEY`를 랜덤 값으로 변경:
```
JWT_SECRET_KEY=your-random-secret-key-here-at-least-32-chars
```

### 3. 데이터베이스 초기화 및 시드 데이터

```bash
poetry run python seed_data.py
```

**예상 출력**:
```
Seed data inserted successfully!
  Store: happy-bakery (행복한 빵집)
  Admin: admin / admin1234
  Tables: 1-5 / table1234
  Menus: 14 items
```

### 4. 서버 실행

```bash
poetry run uvicorn app.main:app --reload --port 8000
```

### 5. 빌드 검증

- **Health Check**: `GET http://localhost:8000/health` → `{"status": "ok"}`
- **API 문서**: `http://localhost:8000/docs` (Swagger UI)
- **ReDoc**: `http://localhost:8000/redoc`

## 빌드 아티팩트
| 아티팩트 | 위치 |
|---|---|
| Python 패키지 | `backend/app/` |
| 데이터베이스 | `backend/data/bakery.db` |
| 이미지 업로드 | `backend/uploads/` |
| 테스트 | `backend/tests/` |

## 트러블슈팅

### Poetry 설치 실패
```bash
pip install --user poetry
# 또는
pipx install poetry
```

### aiosqlite 관련 오류
Python 3.12+ 확인:
```bash
python --version
```

### bcrypt 설치 실패 (Windows)
```bash
pip install bcrypt
poetry install
```
