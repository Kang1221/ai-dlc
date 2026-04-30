"""Table data access."""

import aiosqlite

from app.repositories.base import BaseRepository


class TableRepository(BaseRepository):
    """Repository for table operations."""

    async def find_by_store_and_number(
        self,
        conn: aiosqlite.Connection,
        store_id: int,
        table_number: int,
    ) -> dict | None:
        """Find a table by store ID and table number."""
        return await self._fetch_one(
            conn,
            "SELECT * FROM tables WHERE store_id = ? AND table_number = ?",
            (store_id, table_number),
        )

    async def find_by_id(
        self, conn: aiosqlite.Connection, store_id: int, table_id: int
    ) -> dict | None:
        """Find a table by ID within a store."""
        return await self._fetch_one(
            conn,
            "SELECT * FROM tables WHERE id = ? AND store_id = ?",
            (table_id, store_id),
        )

    async def find_all_by_store(
        self, conn: aiosqlite.Connection, store_id: int
    ) -> list[dict]:
        """Find all tables for a store."""
        return await self._fetch_all(
            conn,
            "SELECT * FROM tables WHERE store_id = ? ORDER BY table_number",
            (store_id,),
        )

    async def create(
        self,
        conn: aiosqlite.Connection,
        store_id: int,
        table_number: int,
        password_hash: str,
    ) -> int:
        """Create a new table and return its ID."""
        return await self._execute_commit(
            conn,
            "INSERT INTO tables (store_id, table_number, password_hash) VALUES (?, ?, ?)",
            (store_id, table_number, password_hash),
        )


table_repo = TableRepository()
