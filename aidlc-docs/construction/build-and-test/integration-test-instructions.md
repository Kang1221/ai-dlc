# Integration Test Instructions — bakery-table-order (Unit 1: Backend API)

## 목적
API 엔드포인트를 통한 전체 흐름 통합 테스트. 라우터 → 서비스 → 리포지토리 → DB 간 상호작용 검증.

## 테스트 환경 설정

### 1. 서버 시작
```bash
cd backend
poetry run python seed_data.py
poetry run uvicorn app.main:app --port 8000
```

### 2. 테스트 도구
- **httpx** 또는 **curl** 사용
- 아래 시나리오를 순서대로 실행

## 통합 테스트 시나리오

### Scenario 1: 테이블 인증 흐름
```bash
# 1-1. 테이블 로그인
curl -X POST http://localhost:8000/api/customer/auth/login \
  -H "Content-Type: application/json" \
  -d '{"store_identifier":"happy-bakery","table_number":1,"password":"table1234"}'

# 예상: {"access_token":"eyJ...","token_type":"bearer"}
# TABLE_TOKEN 변수에 저장
```

### Scenario 2: 고객 주문 흐름
```bash
# 2-1. 메뉴 조회
curl -X GET http://localhost:8000/api/customer/menus \
  -H "Authorization: Bearer $TABLE_TOKEN"

# 예상: 14개 메뉴 목록

# 2-2. 카테고리별 메뉴 조회
curl -X GET "http://localhost:8000/api/customer/menus?category=BREAD" \
  -H "Authorization: Bearer $TABLE_TOKEN"

# 예상: 빵 카테고리 메뉴만 반환

# 2-3. 주문 생성
curl -X POST http://localhost:8000/api/customer/orders \
  -H "Authorization: Bearer $TABLE_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"items":[{"menu_id":1,"quantity":2},{"menu_id":9,"quantity":1}]}'

# 예상: 주문 번호, 상태 PENDING, total_amount=13500

# 2-4. 주문 내역 조회
curl -X GET http://localhost:8000/api/customer/orders \
  -H "Authorization: Bearer $TABLE_TOKEN"

# 예상: 생성한 주문 목록
```

### Scenario 3: 관리자 인증 및 주문 관리
```bash
# 3-1. 관리자 로그인
curl -X POST http://localhost:8000/api/admin/auth/login \
  -H "Content-Type: application/json" \
  -d '{"store_identifier":"happy-bakery","username":"admin","password":"admin1234"}'

# ADMIN_TOKEN 변수에 저장

# 3-2. 전체 주문 조회
curl -X GET http://localhost:8000/api/admin/orders \
  -H "Authorization: Bearer $ADMIN_TOKEN"

# 3-3. 주문 상태 변경 (PENDING → ACCEPTED)
curl -X PUT http://localhost:8000/api/admin/orders/1/status \
  -H "Authorization: Bearer $ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"status":"ACCEPTED"}'

# 3-4. 주문 상태 변경 (ACCEPTED → PREPARING)
curl -X PUT http://localhost:8000/api/admin/orders/1/status \
  -H "Authorization: Bearer $ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"status":"PREPARING"}'

# 3-5. 주문 상태 변경 (PREPARING → COMPLETED)
curl -X PUT http://localhost:8000/api/admin/orders/1/status \
  -H "Authorization: Bearer $ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"status":"COMPLETED"}'
```

### Scenario 4: 테이블 이용 완료 흐름
```bash
# 4-1. 이용 완료
curl -X POST http://localhost:8000/api/admin/tables/1/complete \
  -H "Authorization: Bearer $ADMIN_TOKEN"

# 예상: {"detail":"테이블 이용이 완료되었습니다"}

# 4-2. 과거 이력 조회
curl -X GET http://localhost:8000/api/admin/tables/1/history \
  -H "Authorization: Bearer $ADMIN_TOKEN"

# 예상: 아카이브된 주문 이력
```

### Scenario 5: 메뉴 관리 흐름
```bash
# 5-1. 메뉴 등록
curl -X POST http://localhost:8000/api/admin/menus \
  -H "Authorization: Bearer $ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"name":"초코크루아상","price":5000,"category":"BREAD"}'

# 5-2. 메뉴 수정
curl -X PUT http://localhost:8000/api/admin/menus/15 \
  -H "Authorization: Bearer $ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"price":5500}'

# 5-3. 메뉴 삭제
curl -X DELETE http://localhost:8000/api/admin/menus/15 \
  -H "Authorization: Bearer $ADMIN_TOKEN"
```

### Scenario 6: 에러 처리 검증
```bash
# 6-1. 인증 없이 접근 → 401/422
curl -X GET http://localhost:8000/api/customer/menus

# 6-2. 잘못된 상태 전이 → 422
curl -X PUT http://localhost:8000/api/admin/orders/1/status \
  -H "Authorization: Bearer $ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"status":"COMPLETED"}'
# (PENDING에서 COMPLETED로 직접 전이 시도)

# 6-3. 미존재 리소스 → 404
curl -X GET http://localhost:8000/api/admin/orders/9999 \
  -H "Authorization: Bearer $ADMIN_TOKEN"
```

## 정리
```bash
# 테스트 후 DB 초기화 (선택)
rm -f data/bakery.db
poetry run python seed_data.py
```
