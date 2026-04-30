"""SSE (Server-Sent Events) API route for real-time order updates."""

from fastapi import APIRouter, Depends
from sse_starlette.sse import EventSourceResponse

from app.middleware.auth import get_current_admin_user
from app.schemas.auth import TokenPayload
from app.services.sse_service import sse_service

router = APIRouter(prefix="/api/admin/sse", tags=["Admin SSE"])


@router.get("/orders")
async def stream_orders(
    current_user: TokenPayload = Depends(get_current_admin_user),
) -> EventSourceResponse:
    """SSE endpoint for real-time order updates."""
    return EventSourceResponse(
        sse_service.subscribe(current_user.store_id)
    )
