"""Store data access."""

import aiosqlite

from app.repositories.base import BaseRepository


class StoreRepository(BaseRepository):
    """Repository for store operations."""

    async def find_by_identifier(
        self, conn: aiosqlite.Connection, store_identifier: str
    ) -> dict | None:
        """Find a store by its identifier."""
        return await self._fetch_one(
            conn,
            "SELECT * FROM stores WHERE store_identifier = ?",
            (store_identifier,),
        )

    async def find_by_id(
        self, conn: aiosqlite.Connection, store_id: int
    ) -> dict | None:
        """Find a store by ID."""
        return await self._fetch_one(
            conn, "SELECT * FROM stores WHERE id = ?", (store_id,)
        )

    async def create(
        self,
        conn: aiosqlite.Connection,
        store_identifier: str,
        name: str,
    ) -> int:
        """Create a new store and return its ID."""
        return await self._execute_commit(
            conn,
            "INSERT INTO stores (store_identifier, name) VALUES (?, ?)",
            (store_identifier, name),
        )


store_repo = StoreRepository()
