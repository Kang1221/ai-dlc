"""Order history data access."""

import aiosqlite

from app.repositories.base import BaseRepository


class OrderHistoryRepository(BaseRepository):
    """Repository for order history operations."""

    async def create(
        self, conn: aiosqlite.Connection, data: dict
    ) -> int:
        """Create an order history record and return its ID."""
        return await self._execute(
            conn,
            """INSERT INTO order_history
               (store_id, table_id, session_id, order_number, status, total_amount, ordered_at, completed_at)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?)""",
            (
                data["store_id"],
                data["table_id"],
                data["session_id"],
                data["order_number"],
                data["status"],
                data["total_amount"],
                data["ordered_at"],
                data["completed_at"],
            ),
        )

    async def create_item(
        self,
        conn: aiosqlite.Connection,
        order_history_id: int,
        item: dict,
    ) -> None:
        """Create an order history item."""
        await self._execute(
            conn,
            """INSERT INTO order_history_items
               (order_history_id, menu_name, quantity, unit_price, subtotal)
               VALUES (?, ?, ?, ?, ?)""",
            (
                order_history_id,
                item["menu_name"],
                item["quantity"],
                item["unit_price"],
                item["subtotal"],
            ),
        )

    async def find_by_table_and_date(
        self,
        conn: aiosqlite.Connection,
        store_id: int,
        table_id: int,
        date_from: str | None = None,
        date_to: str | None = None,
    ) -> list[dict]:
        """Find order history for a table with optional date filtering."""
        sql = "SELECT * FROM order_history WHERE store_id = ? AND table_id = ?"
        params: list = [store_id, table_id]

        if date_from:
            sql += " AND ordered_at >= ?"
            params.append(date_from)
        if date_to:
            sql += " AND ordered_at <= ?"
            params.append(date_to)

        sql += " ORDER BY ordered_at DESC"
        return await self._fetch_all(conn, sql, tuple(params))

    async def find_items_by_history(
        self, conn: aiosqlite.Connection, order_history_id: int
    ) -> list[dict]:
        """Find all items for an order history record."""
        return await self._fetch_all(
            conn,
            "SELECT * FROM order_history_items WHERE order_history_id = ?",
            (order_history_id,),
        )


order_history_repo = OrderHistoryRepository()
