"""Menu data access."""

import aiosqlite

from app.repositories.base import BaseRepository


class MenuRepository(BaseRepository):
    """Repository for menu operations."""

    async def find_by_id(
        self, conn: aiosqlite.Connection, store_id: int, menu_id: int
    ) -> dict | None:
        """Find a menu by ID within a store."""
        return await self._fetch_one(
            conn,
            "SELECT * FROM menus WHERE id = ? AND store_id = ?",
            (menu_id, store_id),
        )

    async def find_all_by_store(
        self,
        conn: aiosqlite.Connection,
        store_id: int,
        category: str | None = None,
    ) -> list[dict]:
        """Find all menus for a store, optionally filtered by category."""
        if category:
            return await self._fetch_all(
                conn,
                "SELECT * FROM menus WHERE store_id = ? AND category = ? ORDER BY display_order, id",
                (store_id, category),
            )
        return await self._fetch_all(
            conn,
            "SELECT * FROM menus WHERE store_id = ? ORDER BY category, display_order, id",
            (store_id,),
        )

    async def create(
        self, conn: aiosqlite.Connection, store_id: int, data: dict
    ) -> int:
        """Create a new menu item and return its ID."""
        return await self._execute(
            conn,
            """INSERT INTO menus (store_id, name, price, description, category, image_url, display_order)
               VALUES (?, ?, ?, ?, ?, ?, ?)""",
            (
                store_id,
                data["name"],
                data["price"],
                data.get("description"),
                data["category"],
                data.get("image_url"),
                data.get("display_order", 0),
            ),
        )

    async def update(
        self,
        conn: aiosqlite.Connection,
        store_id: int,
        menu_id: int,
        data: dict,
    ) -> None:
        """Update a menu item.

        Note: Only keys present in data are updated. To set a nullable field
        to NULL, include the key with value None explicitly.
        """
        # Allowed columns to prevent SQL injection via dynamic keys
        allowed_columns = {
            "name", "price", "description", "category",
            "image_url", "display_order",
        }
        set_clauses = []
        params: list = []
        for key, value in data.items():
            if key not in allowed_columns:
                continue
            set_clauses.append(f"{key} = ?")
            params.append(value)
        if not set_clauses:
            return
        set_clauses.append("updated_at = datetime('now')")
        params.extend([menu_id, store_id])
        sql = f"UPDATE menus SET {', '.join(set_clauses)} WHERE id = ? AND store_id = ?"
        await self._execute(conn, sql, tuple(params))

    async def delete(
        self, conn: aiosqlite.Connection, store_id: int, menu_id: int
    ) -> None:
        """Delete a menu item."""
        await self._execute(
            conn,
            "DELETE FROM menus WHERE id = ? AND store_id = ?",
            (menu_id, store_id),
        )

    async def update_display_order(
        self,
        conn: aiosqlite.Connection,
        store_id: int,
        orders: list[dict],
    ) -> None:
        """Update display order for multiple menus."""
        for item in orders:
            await self._execute(
                conn,
                "UPDATE menus SET display_order = ?, updated_at = datetime('now') WHERE id = ? AND store_id = ?",
                (item["display_order"], item["menu_id"], store_id),
            )

    async def get_max_display_order(
        self, conn: aiosqlite.Connection, store_id: int, category: str
    ) -> int:
        """Get the maximum display_order for a category."""
        result = await self._fetch_one(
            conn,
            "SELECT COALESCE(MAX(display_order), -1) as max_order FROM menus WHERE store_id = ? AND category = ?",
            (store_id, category),
        )
        return result["max_order"] if result else -1


menu_repo = MenuRepository()
