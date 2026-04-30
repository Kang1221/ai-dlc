"""Admin menu management API routes."""

from fastapi import APIRouter, Depends, Query, UploadFile, File

from app.middleware.auth import get_current_admin_user
from app.schemas.auth import TokenPayload
from app.schemas.common import MessageResponse
from app.schemas.menu import MenuCreate, MenuOrderUpdate, MenuResponse, MenuUpdate
from app.services.image_storage_service import image_storage_service
from app.services.menu_service import menu_service

router = APIRouter(prefix="/api/admin/menus", tags=["Admin Menu"])


@router.get("", response_model=list[MenuResponse])
async def get_menus(
    category: str | None = Query(default=None),
    current_user: TokenPayload = Depends(get_current_admin_user),
) -> list[MenuResponse]:
    """Get all menus, optionally filtered by category."""
    menus = await menu_service.get_menus(
        current_user.store_id, category=category
    )
    return [MenuResponse(**m) for m in menus]


@router.post("", response_model=MenuResponse)
async def create_menu(
    body: MenuCreate,
    current_user: TokenPayload = Depends(get_current_admin_user),
) -> MenuResponse:
    """Create a new menu item."""
    data = body.model_dump()
    data["category"] = data["category"].value if hasattr(data["category"], "value") else data["category"]
    menu = await menu_service.create_menu(current_user.store_id, data)
    return MenuResponse(**menu)


@router.put("/{menu_id}", response_model=MenuResponse)
async def update_menu(
    menu_id: int,
    body: MenuUpdate,
    current_user: TokenPayload = Depends(get_current_admin_user),
) -> MenuResponse:
    """Update a menu item."""
    data = body.model_dump(exclude_unset=True)
    if "category" in data and data["category"] is not None:
        data["category"] = data["category"].value if hasattr(data["category"], "value") else data["category"]
    menu = await menu_service.update_menu(current_user.store_id, menu_id, data)
    return MenuResponse(**menu)


@router.delete("/{menu_id}", response_model=MessageResponse)
async def delete_menu(
    menu_id: int,
    current_user: TokenPayload = Depends(get_current_admin_user),
) -> MessageResponse:
    """Delete a menu item."""
    await menu_service.delete_menu(current_user.store_id, menu_id)
    return MessageResponse(detail="메뉴가 삭제되었습니다")


@router.put("/order", response_model=MessageResponse)
async def update_menu_order(
    body: list[MenuOrderUpdate],
    current_user: TokenPayload = Depends(get_current_admin_user),
) -> MessageResponse:
    """Update menu display order."""
    orders = [item.model_dump() for item in body]
    await menu_service.update_menu_order(current_user.store_id, orders)
    return MessageResponse(detail="메뉴 순서가 변경되었습니다")


@router.post("/upload-image")
async def upload_image(
    file: UploadFile = File(...),
    current_user: TokenPayload = Depends(get_current_admin_user),
) -> dict:
    """Upload a menu image."""
    content = await file.read()
    url = await image_storage_service.upload_image(
        current_user.store_id,
        content,
        file.filename or "image.jpg",
        file.content_type or "image/jpeg",
    )
    return {"image_url": url}
