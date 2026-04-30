"""Store service for store operations."""

import logging

from app.database import db_manager
from app.middleware.exceptions import NotFoundException
from app.repositories.store_repository import store_repo

logger = logging.getLogger(__name__)


class StoreService:
    """Handles store-related operations."""

    async def get_store(self, store_id: int) -> dict:
        """Get store by ID."""
        conn = await db_manager.get_connection()
        try:
            store = await store_repo.find_by_id(conn, store_id)
            if not store:
                raise NotFoundException("매장을 찾을 수 없습니다")
            return store
        finally:
            await conn.close()

    async def validate_store(self, store_id: int) -> bool:
        """Check if a store exists."""
        conn = await db_manager.get_connection()
        try:
            store = await store_repo.find_by_id(conn, store_id)
            return store is not None
        finally:
            await conn.close()


store_service = StoreService()
