"""Order history service for archiving completed sessions."""

import logging
from datetime import datetime, timezone

import aiosqlite

from app.repositories.order_history_repository import order_history_repo
from app.repositories.order_repository import order_repo
from app.database import db_manager

logger = logging.getLogger(__name__)


class OrderHistoryService:
    """Handles order archiving and history queries."""

    async def archive_session_orders(
        self,
        conn: aiosqlite.Connection,
        store_id: int,
        table_id: int,
        session_id: str,
    ) -> None:
        """Archive all orders from a session to order history.

        This method expects to be called within an existing transaction.
        """
        orders = await order_repo.find_by_session(conn, session_id)
        completed_at = datetime.now(timezone.utc).isoformat()

        for order in orders:
            history_id = await order_history_repo.create(conn, {
                "store_id": store_id,
                "table_id": table_id,
                "session_id": session_id,
                "order_number": order["order_number"],
                "status": order["status"],
                "total_amount": order["total_amount"],
                "ordered_at": order["created_at"],
                "completed_at": completed_at,
            })

            items = await order_repo.find_items_by_order(conn, order["id"])
            for item in items:
                await order_history_repo.create_item(conn, history_id, {
                    "menu_name": item["menu_name"],
                    "quantity": item["quantity"],
                    "unit_price": item["unit_price"],
                    "subtotal": item["subtotal"],
                })

        # Delete original orders
        await order_repo.delete_by_session(conn, session_id)

        logger.info(
            "Session orders archived: store_id=%d, table_id=%d, session_id=%s, count=%d",
            store_id,
            table_id,
            session_id,
            len(orders),
        )

    async def get_history(
        self,
        store_id: int,
        table_id: int,
        date_from: str | None = None,
        date_to: str | None = None,
    ) -> list[dict]:
        """Get order history for a table with optional date filtering."""
        conn = await db_manager.get_connection()
        try:
            histories = await order_history_repo.find_by_table_and_date(
                conn, store_id, table_id, date_from, date_to
            )
            result = []
            for history in histories:
                items = await order_history_repo.find_items_by_history(
                    conn, history["id"]
                )
                result.append({**history, "items": items})
            return result
        finally:
            await conn.close()


order_history_service = OrderHistoryService()
