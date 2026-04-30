"""Order management service."""

import logging
import uuid
from datetime import datetime, timezone

from app.database import db_manager
from app.middleware.exceptions import NotFoundException, ValidationException
from app.repositories.menu_repository import menu_repo
from app.repositories.order_repository import order_repo
from app.repositories.session_repository import session_repo
from app.schemas.common import VALID_STATUS_TRANSITIONS, OrderStatusEnum
from app.services.sse_service import sse_service

logger = logging.getLogger(__name__)


class OrderService:
    """Handles order creation, status management, and deletion."""

    async def create_order(
        self,
        store_id: int,
        table_id: int,
        items: list[dict],
    ) -> dict:
        """Create a new order with items."""
        conn = await db_manager.get_connection()
        try:
            # Check or create session
            session = await session_repo.find_active(conn, table_id)
            if not session:
                session_id = str(uuid.uuid4())
                await session_repo.create(conn, session_id, store_id, table_id)
                session = await session_repo.find_by_id(conn, session_id)
            session_id = session["id"]

            await conn.execute("BEGIN")
            try:
                # Validate menus and build order items
                order_items = []
                total_amount = 0
                for item in items:
                    menu = await menu_repo.find_by_id(
                        conn, store_id, item["menu_id"]
                    )
                    if not menu:
                        raise NotFoundException(
                            f"메뉴를 찾을 수 없습니다: ID {item['menu_id']}"
                        )
                    subtotal = menu["price"] * item["quantity"]
                    order_items.append({
                        "menu_id": menu["id"],
                        "menu_name": menu["name"],
                        "quantity": item["quantity"],
                        "unit_price": menu["price"],
                        "subtotal": subtotal,
                    })
                    total_amount += subtotal

                # Generate order number
                date_prefix = datetime.now(timezone.utc).strftime("%Y%m%d")
                order_number = await order_repo.get_next_order_number(
                    conn, store_id, date_prefix
                )

                # Create order
                order_id = await order_repo.create(conn, {
                    "store_id": store_id,
                    "table_id": table_id,
                    "session_id": session_id,
                    "order_number": order_number,
                    "status": "PENDING",
                    "total_amount": total_amount,
                })

                # Create order items
                for oi in order_items:
                    await order_repo.create_item(conn, order_id, oi)

                await conn.execute("COMMIT")
            except Exception:
                await conn.execute("ROLLBACK")
                raise

            # Fetch complete order for response
            order = await order_repo.find_by_id(conn, store_id, order_id)
            items_data = await order_repo.find_items_by_order(conn, order_id)

            logger.info(
                "Order created: store_id=%d, order_number=%s",
                store_id,
                order_number,
            )

            # Publish SSE event
            await sse_service.publish_order_event(
                store_id,
                "order_created",
                {
                    "order_id": order_id,
                    "table_id": table_id,
                    "order_number": order_number,
                    "status": "PENDING",
                    "total_amount": total_amount,
                    "items": order_items,
                },
            )

            return {**order, "items": items_data}
        finally:
            await conn.close()

    async def get_orders_by_session(
        self, store_id: int, table_id: int, session_id: str
    ) -> list[dict]:
        """Get all orders for a table session with items."""
        conn = await db_manager.get_connection()
        try:
            orders = await order_repo.find_by_store_and_table(
                conn, store_id, table_id, session_id
            )
            result = []
            for order in orders:
                items = await order_repo.find_items_by_order(conn, order["id"])
                result.append({**order, "items": items})
            return result
        finally:
            await conn.close()

    async def get_all_orders(self, store_id: int) -> list[dict]:
        """Get all active orders for a store (admin)."""
        conn = await db_manager.get_connection()
        try:
            orders = await order_repo.find_by_store(conn, store_id)
            result = []
            for order in orders:
                items = await order_repo.find_items_by_order(conn, order["id"])
                result.append({**order, "items": items})
            return result
        finally:
            await conn.close()

    async def get_order(self, store_id: int, order_id: int) -> dict:
        """Get a single order with items."""
        conn = await db_manager.get_connection()
        try:
            order = await order_repo.find_by_id(conn, store_id, order_id)
            if not order:
                raise NotFoundException("주문을 찾을 수 없습니다")
            items = await order_repo.find_items_by_order(conn, order_id)
            return {**order, "items": items}
        finally:
            await conn.close()

    async def update_order_status(
        self, store_id: int, order_id: int, new_status: str
    ) -> dict:
        """Update order status with transition validation."""
        conn = await db_manager.get_connection()
        try:
            order = await order_repo.find_by_id(conn, store_id, order_id)
            if not order:
                raise NotFoundException("주문을 찾을 수 없습니다")

            current = OrderStatusEnum(order["status"])
            target = OrderStatusEnum(new_status)
            allowed = VALID_STATUS_TRANSITIONS.get(current, [])
            if target not in allowed:
                raise ValidationException(
                    f"상태 전이가 허용되지 않습니다: {current.value} → {target.value}"
                )

            await order_repo.update_status(conn, store_id, order_id, new_status)
            await conn.commit()

            updated = await order_repo.find_by_id(conn, store_id, order_id)
            items = await order_repo.find_items_by_order(conn, order_id)

            logger.info(
                "Order status changed: order_id=%d, %s -> %s",
                order_id,
                current.value,
                target.value,
            )

            await sse_service.publish_order_event(
                store_id,
                "order_status_changed",
                {
                    "order_id": order_id,
                    "previous_status": current.value,
                    "new_status": target.value,
                },
            )

            return {**updated, "items": items}
        finally:
            await conn.close()

    async def delete_order(self, store_id: int, order_id: int) -> None:
        """Delete an order (admin action)."""
        conn = await db_manager.get_connection()
        try:
            order = await order_repo.find_by_id(conn, store_id, order_id)
            if not order:
                raise NotFoundException("주문을 찾을 수 없습니다")

            table_id = order["table_id"]
            await order_repo.delete(conn, store_id, order_id)
            await conn.commit()

            logger.info("Order deleted: store_id=%d, order_id=%d", store_id, order_id)

            await sse_service.publish_order_event(
                store_id,
                "order_deleted",
                {"order_id": order_id, "table_id": table_id},
            )
        finally:
            await conn.close()

    async def get_table_total(
        self, store_id: int, table_id: int, session_id: str
    ) -> int:
        """Calculate total order amount for a table session."""
        conn = await db_manager.get_connection()
        try:
            return await order_repo.calculate_total(conn, table_id, session_id)
        finally:
            await conn.close()


order_service = OrderService()
