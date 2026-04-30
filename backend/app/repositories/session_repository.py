"""Session data access."""

import aiosqlite

from app.repositories.base import BaseRepository


class SessionRepository(BaseRepository):
    """Repository for session operations."""

    async def find_active(
        self, conn: aiosqlite.Connection, table_id: int
    ) -> dict | None:
        """Find the active session for a table."""
        return await self._fetch_one(
            conn,
            "SELECT * FROM sessions WHERE table_id = ? AND is_active = 1",
            (table_id,),
        )

    async def find_by_id(
        self, conn: aiosqlite.Connection, session_id: str
    ) -> dict | None:
        """Find a session by ID."""
        return await self._fetch_one(
            conn, "SELECT * FROM sessions WHERE id = ?", (session_id,)
        )

    async def create(
        self,
        conn: aiosqlite.Connection,
        session_id: str,
        store_id: int,
        table_id: int,
    ) -> None:
        """Create a new session."""
        await self._execute(
            conn,
            "INSERT INTO sessions (id, store_id, table_id) VALUES (?, ?, ?)",
            (session_id, store_id, table_id),
        )

    async def end_session(
        self, conn: aiosqlite.Connection, session_id: str
    ) -> None:
        """End a session by setting is_active=0 and ended_at."""
        await self._execute(
            conn,
            "UPDATE sessions SET is_active = 0, ended_at = datetime('now') WHERE id = ?",
            (session_id,),
        )


session_repo = SessionRepository()
