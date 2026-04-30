"""Menu request/response schemas."""

from pydantic import BaseModel, Field

from app.schemas.common import CategoryEnum


class MenuCreate(BaseModel):
    """Request to create a menu item."""

    name: str = Field(min_length=1, max_length=100)
    price: int = Field(ge=1, le=1_000_000)
    description: str | None = Field(default=None, max_length=500)
    category: CategoryEnum
    image_url: str | None = Field(default=None, max_length=2048)
    display_order: int | None = Field(default=None, ge=0, le=9999)


class MenuUpdate(BaseModel):
    """Request to update a menu item."""

    name: str | None = Field(default=None, min_length=1, max_length=100)
    price: int | None = Field(default=None, ge=1, le=1_000_000)
    description: str | None = Field(default=None, max_length=500)
    category: CategoryEnum | None = None
    image_url: str | None = Field(default=None, max_length=2048)
    display_order: int | None = Field(default=None, ge=0, le=9999)


class MenuResponse(BaseModel):
    """Menu item response."""

    id: int
    name: str
    price: int
    description: str | None
    category: str
    image_url: str | None
    display_order: int
    created_at: str
    updated_at: str


class MenuOrderUpdate(BaseModel):
    """Request to update menu display order."""

    menu_id: int
    display_order: int = Field(ge=0, le=9999)
