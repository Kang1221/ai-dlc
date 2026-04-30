"""Admin table management API routes."""

from fastapi import APIRouter, Depends, Query

from app.middleware.auth import get_current_admin_user
from app.schemas.auth import TokenPayload
from app.schemas.common import MessageResponse
from app.schemas.table import (
    OrderHistoryResponse,
    SessionResponse,
    TableResponse,
)
from app.services.order_history_service import order_history_service
from app.services.table_service import table_service

router = APIRouter(prefix="/api/admin/tables", tags=["Admin Table"])


@router.get("", response_model=list[TableResponse])
async def get_tables(
    current_user: TokenPayload = Depends(get_current_admin_user),
) -> list[TableResponse]:
    """Get all tables for the store."""
    tables = await table_service.get_tables(current_user.store_id)
    return [TableResponse(**t) for t in tables]


@router.get("/{table_id}", response_model=TableResponse)
async def get_table(
    table_id: int,
    current_user: TokenPayload = Depends(get_current_admin_user),
) -> TableResponse:
    """Get a single table."""
    table = await table_service.get_table(current_user.store_id, table_id)
    return TableResponse(**table)


@router.get("/{table_id}/session", response_model=SessionResponse | None)
async def get_current_session(
    table_id: int,
    current_user: TokenPayload = Depends(get_current_admin_user),
) -> SessionResponse | None:
    """Get the current active session for a table."""
    session = await table_service.get_current_session(
        current_user.store_id, table_id
    )
    if not session:
        return None
    return SessionResponse(**session)


@router.post("/{table_id}/complete", response_model=MessageResponse)
async def complete_table_session(
    table_id: int,
    current_user: TokenPayload = Depends(get_current_admin_user),
) -> MessageResponse:
    """End the active session for a table (이용 완료)."""
    await table_service.end_session(current_user.store_id, table_id)
    return MessageResponse(detail="테이블 이용이 완료되었습니다")


@router.get("/{table_id}/history", response_model=list[OrderHistoryResponse])
async def get_order_history(
    table_id: int,
    date_from: str | None = Query(default=None),
    date_to: str | None = Query(default=None),
    current_user: TokenPayload = Depends(get_current_admin_user),
) -> list[OrderHistoryResponse]:
    """Get order history for a table with optional date filtering."""
    histories = await order_history_service.get_history(
        current_user.store_id, table_id, date_from, date_to
    )
    return [OrderHistoryResponse(**h) for h in histories]
