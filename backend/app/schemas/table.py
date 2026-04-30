"""Table, session, and order history schemas."""

from pydantic import BaseModel


class TableResponse(BaseModel):
    """Table response."""

    id: int
    table_number: int
    created_at: str
    updated_at: str


class SessionResponse(BaseModel):
    """Session response."""

    id: str
    table_id: int
    started_at: str
    ended_at: str | None
    is_active: bool


class OrderHistoryItemResponse(BaseModel):
    """Order history item response."""

    id: int
    menu_name: str
    quantity: int
    unit_price: int
    subtotal: int


class OrderHistoryResponse(BaseModel):
    """Order history response."""

    id: int
    order_number: str
    status: str
    total_amount: int
    ordered_at: str
    completed_at: str
    items: list[OrderHistoryItemResponse] = []
