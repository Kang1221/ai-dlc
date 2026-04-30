"""Customer order API routes."""

from fastapi import APIRouter, Depends

from app.middleware.auth import get_current_table_user
from app.schemas.auth import TokenPayload
from app.schemas.order import OrderCreate, OrderResponse
from app.services.order_service import order_service
from app.services.table_service import table_service

router = APIRouter(prefix="/api/customer/orders", tags=["Customer Order"])


@router.post("", response_model=OrderResponse)
async def create_order(
    body: OrderCreate,
    current_user: TokenPayload = Depends(get_current_table_user),
) -> OrderResponse:
    """Create a new order."""
    items = [item.model_dump() for item in body.items]
    order = await order_service.create_order(
        store_id=current_user.store_id,
        table_id=current_user.table_id,
        items=items,
    )
    return OrderResponse(**order)


@router.get("", response_model=list[OrderResponse])
async def get_orders(
    current_user: TokenPayload = Depends(get_current_table_user),
) -> list[OrderResponse]:
    """Get orders for the current table session."""
    session = await table_service.get_current_session(
        current_user.store_id, current_user.table_id
    )
    if not session:
        return []
    orders = await order_service.get_orders_by_session(
        current_user.store_id, current_user.table_id, session["id"]
    )
    return [OrderResponse(**o) for o in orders]
