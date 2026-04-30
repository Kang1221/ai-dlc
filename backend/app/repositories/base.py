"""Base repository with common database operations."""

import aiosqlite


class BaseRepository:
    """Base class for repositories providing common DB helpers."""

    async def _fetch_one(
        self, conn: aiosqlite.Connection, sql: str, params: tuple = ()
    ) -> dict | None:
        """Execute a query and return a single row as dict."""
        cursor = await conn.execute(sql, params)
        row = await cursor.fetchone()
        if row is None:
            return None
        return dict(row)

    async def _fetch_all(
        self, conn: aiosqlite.Connection, sql: str, params: tuple = ()
    ) -> list[dict]:
        """Execute a query and return all rows as list of dicts."""
        cursor = await conn.execute(sql, params)
        rows = await cursor.fetchall()
        return [dict(row) for row in rows]

    async def _execute(
        self, conn: aiosqlite.Connection, sql: str, params: tuple = ()
    ) -> int:
        """Execute a statement and return lastrowid."""
        cursor = await conn.execute(sql, params)
        return cursor.lastrowid or 0

    async def _execute_commit(
        self, conn: aiosqlite.Connection, sql: str, params: tuple = ()
    ) -> int:
        """Execute a statement, commit, and return lastrowid."""
        cursor = await conn.execute(sql, params)
        await conn.commit()
        return cursor.lastrowid or 0
