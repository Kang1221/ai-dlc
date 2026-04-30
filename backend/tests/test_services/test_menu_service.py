"""Tests for MenuService."""

import pytest
from app.services.menu_service import MenuService
from app.middleware.exceptions import NotFoundException


@pytest.mark.asyncio
async def test_get_menus(mock_db_manager, monkeypatch):
    import app.services.menu_service as mod
    monkeypatch.setattr(mod, "db_manager", mock_db_manager)
    menus = await MenuService().get_menus(1)
    assert len(menus) == 3


@pytest.mark.asyncio
async def test_get_menus_by_category(mock_db_manager, monkeypatch):
    import app.services.menu_service as mod
    monkeypatch.setattr(mod, "db_manager", mock_db_manager)
    menus = await MenuService().get_menus(1, category="BEVERAGE")
    assert len(menus) == 1
    assert menus[0]["name"] == "아메리카노"


@pytest.mark.asyncio
async def test_create_menu(mock_db_manager, monkeypatch):
    import app.services.menu_service as mod
    monkeypatch.setattr(mod, "db_manager", mock_db_manager)
    menu = await MenuService().create_menu(1, {
        "name": "카페라떼", "price": 5500, "category": "BEVERAGE",
    })
    assert menu["name"] == "카페라떼"
    assert menu["price"] == 5500


@pytest.mark.asyncio
async def test_delete_nonexistent_menu(mock_db_manager, monkeypatch):
    import app.services.menu_service as mod
    monkeypatch.setattr(mod, "db_manager", mock_db_manager)
    with pytest.raises(NotFoundException):
        await MenuService().delete_menu(1, 999)
