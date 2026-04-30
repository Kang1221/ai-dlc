"""Table and session management service."""

import logging

from app.database import db_manager
from app.middleware.exceptions import ConflictException, NotFoundException
from app.repositories.session_repository import session_repo
from app.repositories.table_repository import table_repo

logger = logging.getLogger(__name__)


class TableService:
    """Handles table setup and session lifecycle."""

    async def get_table(self, store_id: int, table_id: int) -> dict:
        """Get a table by ID."""
        conn = await db_manager.get_connection()
        try:
            table = await table_repo.find_by_id(conn, store_id, table_id)
            if not table:
                raise NotFoundException("테이블을 찾을 수 없습니다")
            return table
        finally:
            await conn.close()

    async def get_tables(self, store_id: int) -> list[dict]:
        """Get all tables for a store."""
        conn = await db_manager.get_connection()
        try:
            return await table_repo.find_all_by_store(conn, store_id)
        finally:
            await conn.close()

    async def get_current_session(
        self, store_id: int, table_id: int
    ) -> dict | None:
        """Get the current active session for a table."""
        conn = await db_manager.get_connection()
        try:
            return await session_repo.find_active(conn, table_id)
        finally:
            await conn.close()

    async def start_session(
        self, store_id: int, table_id: int, session_id: str
    ) -> dict:
        """Start a new session for a table."""
        conn = await db_manager.get_connection()
        try:
            existing = await session_repo.find_active(conn, table_id)
            if existing:
                raise ConflictException("이미 활성 세션이 존재합니다")

            await session_repo.create(conn, session_id, store_id, table_id)
            await conn.commit()

            session = await session_repo.find_by_id(conn, session_id)
            logger.info(
                "Session started: store_id=%d, table_id=%d, session_id=%s",
                store_id,
                table_id,
                session_id,
            )
            return session
        finally:
            await conn.close()

    async def end_session(self, store_id: int, table_id: int) -> None:
        """End the active session for a table (이용 완료).

        Archives orders to history, deletes originals, and closes session.
        """
        from app.services.order_history_service import order_history_service

        conn = await db_manager.get_connection()
        try:
            session = await session_repo.find_active(conn, table_id)
            if not session:
                raise NotFoundException("활성 세션이 없습니다")

            await conn.execute("BEGIN")
            try:
                await order_history_service.archive_session_orders(
                    conn, store_id, table_id, session["id"]
                )
                await session_repo.end_session(conn, session["id"])
                await conn.execute("COMMIT")
            except Exception:
                await conn.execute("ROLLBACK")
                raise

            logger.info(
                "Session ended: store_id=%d, table_id=%d, session_id=%s",
                store_id,
                table_id,
                session["id"],
            )
        finally:
            await conn.close()


table_service = TableService()
