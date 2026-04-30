# Performance Test Instructions — bakery-table-order (Unit 1: Backend API)

## 성능 요구사항
- **API 응답 시간**: 500ms 이내 (p95)
- **SSE 이벤트 전달**: 2초 이내
- **DB 쿼리**: 100ms 이내
- **동시 접속**: 매장당 최대 15명

## 테스트 환경 설정

### 1. 서버 시작 (프로덕션 모드)
```bash
cd backend
poetry run uvicorn app.main:app --port 8000 --workers 1
```

### 2. 시드 데이터 확인
```bash
poetry run python seed_data.py
```

## 성능 테스트 실행

### 1. 기본 응답 시간 측정 (curl)
```bash
# Health check
curl -w "\nTime: %{time_total}s\n" http://localhost:8000/health

# 메뉴 조회 (인증 필요)
curl -w "\nTime: %{time_total}s\n" \
  -H "Authorization: Bearer $TABLE_TOKEN" \
  http://localhost:8000/api/customer/menus

# 주문 생성
curl -w "\nTime: %{time_total}s\n" \
  -X POST http://localhost:8000/api/customer/orders \
  -H "Authorization: Bearer $TABLE_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"items":[{"menu_id":1,"quantity":1}]}'
```

### 2. 동시 접속 테스트 (Python 스크립트)
```python
"""Simple concurrent request test."""
import asyncio
import httpx
import time

BASE_URL = "http://localhost:8000"
CONCURRENT_USERS = 15

async def make_request(client, token):
    start = time.time()
    resp = await client.get(
        f"{BASE_URL}/api/customer/menus",
        headers={"Authorization": f"Bearer {token}"}
    )
    elapsed = time.time() - start
    return resp.status_code, elapsed

async def main():
    # 먼저 토큰 획득
    async with httpx.AsyncClient() as client:
        resp = await client.post(f"{BASE_URL}/api/customer/auth/login", json={
            "store_identifier": "happy-bakery",
            "table_number": 1,
            "password": "table1234"
        })
        token = resp.json()["access_token"]

        # 동시 요청
        tasks = [make_request(client, token) for _ in range(CONCURRENT_USERS)]
        results = await asyncio.gather(*tasks)

        for i, (status, elapsed) in enumerate(results):
            print(f"Request {i+1}: status={status}, time={elapsed:.3f}s")

        times = [r[1] for r in results]
        print(f"\nAvg: {sum(times)/len(times):.3f}s")
        print(f"Max: {max(times):.3f}s")
        print(f"Min: {min(times):.3f}s")

asyncio.run(main())
```

## 성능 기준

| 항목 | 목표 | 측정 방법 |
|---|---|---|
| 메뉴 조회 | < 500ms | curl -w time_total |
| 주문 생성 | < 500ms | curl -w time_total |
| 주문 상태 변경 | < 500ms | curl -w time_total |
| 15명 동시 접속 | 모두 < 500ms | 동시 접속 스크립트 |
| Health check | < 100ms | curl -w time_total |

## 결과 분석

성능 목표 미달 시:
1. 느린 쿼리 확인 (로그에서 WARNING 레벨 확인)
2. 인덱스 누락 확인 (`schema.sql` 인덱스 검토)
3. N+1 쿼리 패턴 확인 (주문 + 항목 조회)
4. 커넥션 생성 오버헤드 확인
