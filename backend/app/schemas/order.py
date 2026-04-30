"""Order request/response schemas."""

from pydantic import BaseModel, Field, field_validator

from app.schemas.common import OrderStatusEnum


class OrderItemCreate(BaseModel):
    """Single item in an order creation request."""

    menu_id: int
    quantity: int = Field(ge=1, le=99)


class OrderCreate(BaseModel):
    """Request to create an order."""

    items: list[OrderItemCreate] = Field(min_length=1)

    @field_validator("items")
    @classmethod
    def validate_items_not_empty(
        cls, v: list[OrderItemCreate],
    ) -> list[OrderItemCreate]:
        if not v:
            raise ValueError("주문에는 최소 1개 이상의 메뉴 항목이 필요합니다")
        return v


class OrderItemResponse(BaseModel):
    """Order item in response."""

    id: int
    menu_id: int
    menu_name: str
    quantity: int
    unit_price: int
    subtotal: int


class OrderResponse(BaseModel):
    """Order response."""

    id: int
    order_number: str
    status: str
    total_amount: int
    table_id: int
    table_number: int | None = None
    items: list[OrderItemResponse] = []
    created_at: str
    updated_at: str


class OrderStatusUpdate(BaseModel):
    """Request to update order status."""

    status: OrderStatusEnum
