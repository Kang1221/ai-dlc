"""Customer menu API routes."""

from fastapi import APIRouter, Depends, Query

from app.middleware.auth import get_current_table_user
from app.schemas.auth import TokenPayload
from app.schemas.menu import MenuResponse
from app.services.menu_service import menu_service

router = APIRouter(prefix="/api/customer/menus", tags=["Customer Menu"])


@router.get("", response_model=list[MenuResponse])
async def get_menus(
    category: str | None = Query(default=None),
    current_user: TokenPayload = Depends(get_current_table_user),
) -> list[MenuResponse]:
    """Get menu list, optionally filtered by category."""
    menus = await menu_service.get_menus(
        current_user.store_id, category=category
    )
    return [MenuResponse(**m) for m in menus]


@router.get("/{menu_id}", response_model=MenuResponse)
async def get_menu(
    menu_id: int,
    current_user: TokenPayload = Depends(get_current_table_user),
) -> MenuResponse:
    """Get a single menu item."""
    menu = await menu_service.get_menu(current_user.store_id, menu_id)
    return MenuResponse(**menu)
