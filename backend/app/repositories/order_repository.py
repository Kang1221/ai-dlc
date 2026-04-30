"""Order data access."""

import aiosqlite

from app.repositories.base import BaseRepository


class OrderRepository(BaseRepository):
    """Repository for order operations."""

    async def find_by_id(
        self, conn: aiosqlite.Connection, store_id: int, order_id: int
    ) -> dict | None:
        """Find an order by ID within a store."""
        return await self._fetch_one(
            conn,
            "SELECT * FROM orders WHERE id = ? AND store_id = ?",
            (order_id, store_id),
        )

    async def find_by_session(
        self, conn: aiosqlite.Connection, session_id: str
    ) -> list[dict]:
        """Find all orders for a session."""
        return await self._fetch_all(
            conn,
            "SELECT * FROM orders WHERE session_id = ? ORDER BY created_at",
            (session_id,),
        )

    async def find_by_store(
        self, conn: aiosqlite.Connection, store_id: int
    ) -> list[dict]:
        """Find all active orders for a store."""
        return await self._fetch_all(
            conn,
            "SELECT * FROM orders WHERE store_id = ? ORDER BY created_at DESC",
            (store_id,),
        )

    async def find_by_store_and_table(
        self,
        conn: aiosqlite.Connection,
        store_id: int,
        table_id: int,
        session_id: str,
    ) -> list[dict]:
        """Find orders for a specific table session."""
        return await self._fetch_all(
            conn,
            "SELECT * FROM orders WHERE store_id = ? AND table_id = ? AND session_id = ? ORDER BY created_at",
            (store_id, table_id, session_id),
        )

    async def create(
        self, conn: aiosqlite.Connection, data: dict
    ) -> int:
        """Create a new order and return its ID."""
        return await self._execute(
            conn,
            """INSERT INTO orders (store_id, table_id, session_id, order_number, status, total_amount)
               VALUES (?, ?, ?, ?, ?, ?)""",
            (
                data["store_id"],
                data["table_id"],
                data["session_id"],
                data["order_number"],
                data["status"],
                data["total_amount"],
            ),
        )

    async def create_item(
        self, conn: aiosqlite.Connection, order_id: int, item: dict
    ) -> int:
        """Create an order item."""
        return await self._execute(
            conn,
            """INSERT INTO order_items (order_id, menu_id, menu_name, quantity, unit_price, subtotal)
               VALUES (?, ?, ?, ?, ?, ?)""",
            (
                order_id,
                item["menu_id"],
                item["menu_name"],
                item["quantity"],
                item["unit_price"],
                item["subtotal"],
            ),
        )

    async def find_items_by_order(
        self, conn: aiosqlite.Connection, order_id: int
    ) -> list[dict]:
        """Find all items for an order."""
        return await self._fetch_all(
            conn,
            "SELECT * FROM order_items WHERE order_id = ?",
            (order_id,),
        )

    async def update_status(
        self,
        conn: aiosqlite.Connection,
        store_id: int,
        order_id: int,
        status: str,
    ) -> None:
        """Update order status."""
        await self._execute(
            conn,
            "UPDATE orders SET status = ?, updated_at = datetime('now') WHERE id = ? AND store_id = ?",
            (status, order_id, store_id),
        )

    async def delete(
        self, conn: aiosqlite.Connection, store_id: int, order_id: int
    ) -> None:
        """Delete an order and its items."""
        await self._execute(
            conn, "DELETE FROM order_items WHERE order_id = ?", (order_id,)
        )
        await self._execute(
            conn,
            "DELETE FROM orders WHERE id = ? AND store_id = ?",
            (order_id, store_id),
        )

    async def delete_by_session(
        self, conn: aiosqlite.Connection, session_id: str
    ) -> None:
        """Delete all orders and items for a session."""
        orders = await self.find_by_session(conn, session_id)
        for order in orders:
            await self._execute(
                conn,
                "DELETE FROM order_items WHERE order_id = ?",
                (order["id"],),
            )
        await self._execute(
            conn, "DELETE FROM orders WHERE session_id = ?", (session_id,)
        )

    async def get_next_order_number(
        self, conn: aiosqlite.Connection, store_id: int, date_prefix: str
    ) -> str:
        """Generate the next order number for a store on a given date.

        Uses MAX to avoid reuse of deleted order numbers.
        """
        pattern = f"ORD-{date_prefix}-%"
        result = await self._fetch_one(
            conn,
            """SELECT MAX(CAST(SUBSTR(order_number, LENGTH(?) + 1) AS INTEGER)) as max_seq
               FROM (
                   SELECT order_number FROM orders WHERE store_id = ? AND order_number LIKE ?
                   UNION ALL
                   SELECT order_number FROM order_history WHERE store_id = ? AND order_number LIKE ?
               )""",
            (f"ORD-{date_prefix}-", store_id, pattern, store_id, pattern),
        )
        next_seq = ((result["max_seq"] or 0) if result else 0) + 1
        return f"ORD-{date_prefix}-{next_seq:04d}"

    async def calculate_total(
        self,
        conn: aiosqlite.Connection,
        table_id: int,
        session_id: str,
    ) -> int:
        """Calculate total order amount for a table session."""
        result = await self._fetch_one(
            conn,
            "SELECT COALESCE(SUM(total_amount), 0) as total FROM orders WHERE table_id = ? AND session_id = ?",
            (table_id, session_id),
        )
        return result["total"] if result else 0


order_repo = OrderRepository()
