"""Seed data script for development and testing."""

import asyncio
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))

import aiosqlite
from app.config import settings
from app.utils.password_hasher import password_hasher


async def seed():
    """Insert seed data into the database."""
    import os
    db_dir = os.path.dirname(settings.database_path)
    if db_dir:
        os.makedirs(db_dir, exist_ok=True)

    conn = await aiosqlite.connect(settings.database_path)
    try:
        # Read and execute schema
        schema_path = Path(__file__).parent / "app" / "models" / "schema.sql"
        schema_sql = schema_path.read_text(encoding="utf-8")
        await conn.executescript(schema_sql)

        # Check if data already exists
        cursor = await conn.execute("SELECT COUNT(*) FROM stores")
        row = await cursor.fetchone()
        if row[0] > 0:
            print("Seed data already exists. Skipping.")
            return

        # Store
        await conn.execute(
            "INSERT INTO stores (store_identifier, name) VALUES (?, ?)",
            ("happy-bakery", "행복한 빵집"),
        )

        # Admin (password: admin1234)
        admin_hash = password_hasher.hash("admin1234")
        await conn.execute(
            "INSERT INTO admins (store_id, username, password_hash) VALUES (?, ?, ?)",
            (1, "admin", admin_hash),
        )

        # Tables (password: table1234)
        table_hash = password_hasher.hash("table1234")
        for i in range(1, 6):
            await conn.execute(
                "INSERT INTO tables (store_id, table_number, password_hash) VALUES (?, ?, ?)",
                (1, i, table_hash),
            )

        # Menus
        menus = [
            (1, "크루아상", 4500, "버터 풍미 가득한 프랑스식 크루아상", "BREAD", 1),
            (1, "소금빵", 3500, "바삭한 겉면과 부드러운 속살", "BREAD", 2),
            (1, "바게트", 5000, "전통 프랑스 바게트", "BREAD", 3),
            (1, "딸기 쇼트케이크", 7000, "신선한 딸기와 생크림", "CAKE", 1),
            (1, "티라미수", 6500, "이탈리안 정통 티라미수", "CAKE", 2),
            (1, "치즈케이크", 6000, "뉴욕 스타일 치즈케이크", "CAKE", 3),
            (1, "에그 샌드위치", 5500, "부드러운 계란 샐러드 샌드위치", "SANDWICH", 1),
            (1, "BLT 샌드위치", 6000, "베이컨, 양상추, 토마토", "SANDWICH", 2),
            (1, "아메리카노", 4500, "깊은 풍미의 에스프레소", "BEVERAGE", 1),
            (1, "카페라떼", 5000, "부드러운 우유와 에스프레소", "BEVERAGE", 2),
            (1, "얼그레이", 4000, "향긋한 베르가못 홍차", "BEVERAGE", 3),
            (1, "오렌지주스", 4500, "생과일 착즙 주스", "BEVERAGE", 4),
            (1, "마카롱 세트", 8000, "6종 마카롱 세트", "DESSERT", 1),
            (1, "크림브륄레", 5500, "바닐라 크림브륄레", "DESSERT", 2),
        ]
        for store_id, name, price, desc, cat, order in menus:
            await conn.execute(
                "INSERT INTO menus (store_id, name, price, description, category, display_order) VALUES (?, ?, ?, ?, ?, ?)",
                (store_id, name, price, desc, cat, order),
            )

        await conn.commit()
        print("Seed data inserted successfully!")
        print("  Store: happy-bakery (행복한 빵집)")
        print("  Admin: admin / admin1234")
        print("  Tables: 1-5 / table1234")
        print(f"  Menus: {len(menus)} items")
    finally:
        await conn.close()


if __name__ == "__main__":
    asyncio.run(seed())
