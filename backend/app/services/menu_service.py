"""Menu management service."""

import logging

from app.database import db_manager
from app.middleware.exceptions import NotFoundException
from app.repositories.menu_repository import menu_repo

logger = logging.getLogger(__name__)


class MenuService:
    """Handles menu CRUD and category management."""

    async def get_menus(
        self, store_id: int, category: str | None = None
    ) -> list[dict]:
        """Get all menus for a store, optionally filtered by category."""
        conn = await db_manager.get_connection()
        try:
            return await menu_repo.find_all_by_store(conn, store_id, category)
        finally:
            await conn.close()

    async def get_menu(self, store_id: int, menu_id: int) -> dict:
        """Get a single menu by ID."""
        conn = await db_manager.get_connection()
        try:
            menu = await menu_repo.find_by_id(conn, store_id, menu_id)
            if not menu:
                raise NotFoundException("메뉴를 찾을 수 없습니다")
            return menu
        finally:
            await conn.close()

    async def create_menu(self, store_id: int, data: dict) -> dict:
        """Create a new menu item."""
        conn = await db_manager.get_connection()
        try:
            if data.get("display_order") is None:
                max_order = await menu_repo.get_max_display_order(
                    conn, store_id, data["category"]
                )
                data["display_order"] = max_order + 1

            menu_id = await menu_repo.create(conn, store_id, data)
            await conn.commit()

            menu = await menu_repo.find_by_id(conn, store_id, menu_id)
            logger.info("Menu created: store_id=%d, menu_id=%d", store_id, menu_id)
            return menu
        finally:
            await conn.close()

    async def update_menu(
        self, store_id: int, menu_id: int, data: dict
    ) -> dict:
        """Update a menu item."""
        conn = await db_manager.get_connection()
        try:
            existing = await menu_repo.find_by_id(conn, store_id, menu_id)
            if not existing:
                raise NotFoundException("메뉴를 찾을 수 없습니다")

            await menu_repo.update(conn, store_id, menu_id, data)
            await conn.commit()

            menu = await menu_repo.find_by_id(conn, store_id, menu_id)
            logger.info("Menu updated: store_id=%d, menu_id=%d", store_id, menu_id)
            return menu
        finally:
            await conn.close()

    async def delete_menu(self, store_id: int, menu_id: int) -> None:
        """Delete a menu item."""
        conn = await db_manager.get_connection()
        try:
            existing = await menu_repo.find_by_id(conn, store_id, menu_id)
            if not existing:
                raise NotFoundException("메뉴를 찾을 수 없습니다")

            await menu_repo.delete(conn, store_id, menu_id)
            await conn.commit()
            logger.info("Menu deleted: store_id=%d, menu_id=%d", store_id, menu_id)
        finally:
            await conn.close()

    async def update_menu_order(
        self, store_id: int, orders: list[dict]
    ) -> None:
        """Update display order for multiple menus."""
        conn = await db_manager.get_connection()
        try:
            await menu_repo.update_display_order(conn, store_id, orders)
            await conn.commit()
            logger.info("Menu order updated: store_id=%d", store_id)
        finally:
            await conn.close()


menu_service = MenuService()
