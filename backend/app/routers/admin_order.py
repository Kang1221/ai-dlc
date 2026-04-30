"""Admin order management API routes."""

from fastapi import APIRouter, Depends

from app.middleware.auth import get_current_admin_user
from app.schemas.auth import TokenPayload
from app.schemas.common import MessageResponse
from app.schemas.order import OrderResponse, OrderStatusUpdate
from app.services.order_service import order_service

router = APIRouter(prefix="/api/admin/orders", tags=["Admin Order"])


@router.get("", response_model=list[OrderResponse])
async def get_all_orders(
    current_user: TokenPayload = Depends(get_current_admin_user),
) -> list[OrderResponse]:
    """Get all active orders for the store."""
    orders = await order_service.get_all_orders(current_user.store_id)
    return [OrderResponse(**o) for o in orders]


@router.get("/{order_id}", response_model=OrderResponse)
async def get_order(
    order_id: int,
    current_user: TokenPayload = Depends(get_current_admin_user),
) -> OrderResponse:
    """Get a single order with details."""
    order = await order_service.get_order(current_user.store_id, order_id)
    return OrderResponse(**order)


@router.put("/{order_id}/status", response_model=OrderResponse)
async def update_order_status(
    order_id: int,
    body: OrderStatusUpdate,
    current_user: TokenPayload = Depends(get_current_admin_user),
) -> OrderResponse:
    """Update order status."""
    order = await order_service.update_order_status(
        current_user.store_id, order_id, body.status.value
    )
    return OrderResponse(**order)


@router.delete("/{order_id}", response_model=MessageResponse)
async def delete_order(
    order_id: int,
    current_user: TokenPayload = Depends(get_current_admin_user),
) -> MessageResponse:
    """Delete an order."""
    await order_service.delete_order(current_user.store_id, order_id)
    return MessageResponse(detail="주문이 삭제되었습니다")
