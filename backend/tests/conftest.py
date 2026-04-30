"""Test fixtures for the bakery table order backend."""

from pathlib import Path
from unittest.mock import AsyncMock

import aiosqlite
import pytest
import pytest_asyncio

_SCHEMA_PATH = Path(__file__).parent.parent / "app" / "models" / "schema.sql"


@pytest_asyncio.fixture
async def db_conn():
    """Create an in-memory SQLite connection with schema initialized."""
    conn = await aiosqlite.connect(":memory:")
    conn.row_factory = aiosqlite.Row
    await conn.execute("PRAGMA foreign_keys=ON")

    schema_sql = _SCHEMA_PATH.read_text(encoding="utf-8")
    await conn.executescript(schema_sql)
    await conn.commit()

    yield conn
    await conn.close()


@pytest_asyncio.fixture
async def seeded_db(db_conn):
    """Database connection with seed data for testing."""
    # Create a store
    await db_conn.execute(
        "INSERT INTO stores (id, store_identifier, name) VALUES (1, 'bakery1', '행복한 빵집')"
    )
    # Create an admin
    await db_conn.execute(
        "INSERT INTO admins (id, store_id, username, password_hash) VALUES (1, 1, 'admin', '$2b$12$dummy_hash_for_testing')"
    )
    # Create tables
    await db_conn.execute(
        "INSERT INTO tables (id, store_id, table_number, password_hash) VALUES (1, 1, 1, '$2b$12$dummy_hash')"
    )
    await db_conn.execute(
        "INSERT INTO tables (id, store_id, table_number, password_hash) VALUES (2, 1, 2, '$2b$12$dummy_hash')"
    )
    # Create menus
    await db_conn.execute(
        "INSERT INTO menus (id, store_id, name, price, category, display_order) VALUES (1, 1, '크루아상', 4500, 'BREAD', 1)"
    )
    await db_conn.execute(
        "INSERT INTO menus (id, store_id, name, price, category, display_order) VALUES (2, 1, '아메리카노', 5000, 'BEVERAGE', 1)"
    )
    await db_conn.execute(
        "INSERT INTO menus (id, store_id, name, price, category, display_order) VALUES (3, 1, '딸기케이크', 7000, 'CAKE', 1)"
    )
    # Create a session
    await db_conn.execute(
        "INSERT INTO sessions (id, store_id, table_id, is_active) VALUES ('session-001', 1, 1, 1)"
    )
    await db_conn.commit()
    yield db_conn


class MockDBManager:
    """Mock DatabaseManager that returns a pre-existing connection."""

    def __init__(self, conn):
        self._conn = conn
        # Make close a no-op coroutine
        original_close = conn.close
        self._original_close = original_close

    async def get_connection(self):
        return self._conn


@pytest.fixture
def mock_db_manager(seeded_db):
    """Create a MockDBManager wrapping the seeded test connection."""
    manager = MockDBManager(seeded_db)
    # Patch close to be a no-op async function so services don't close our test conn
    seeded_db.close = AsyncMock()
    return manager
