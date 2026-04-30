"""Tests for MenuRepository."""

import pytest

from app.repositories.menu_repository import menu_repo


@pytest.mark.asyncio
async def test_find_all_by_store(seeded_db):
    """Test finding all menus for a store."""
    menus = await menu_repo.find_all_by_store(seeded_db, 1)
    assert len(menus) == 3


@pytest.mark.asyncio
async def test_find_by_category(seeded_db):
    """Test finding menus filtered by category."""
    menus = await menu_repo.find_all_by_store(seeded_db, 1, category="BREAD")
    assert len(menus) == 1
    assert menus[0]["name"] == "크루아상"


@pytest.mark.asyncio
async def test_create_menu(seeded_db):
    """Test creating a new menu item."""
    menu_id = await menu_repo.create(seeded_db, 1, {
        "name": "소금빵",
        "price": 3500,
        "category": "BREAD",
        "display_order": 2,
    })
    await seeded_db.commit()
    assert menu_id > 0

    menu = await menu_repo.find_by_id(seeded_db, 1, menu_id)
    assert menu is not None
    assert menu["name"] == "소금빵"
    assert menu["price"] == 3500


@pytest.mark.asyncio
async def test_update_menu(seeded_db):
    """Test updating a menu item."""
    await menu_repo.update(seeded_db, 1, 1, {"name": "버터크루아상", "price": 5000})
    await seeded_db.commit()

    menu = await menu_repo.find_by_id(seeded_db, 1, 1)
    assert menu["name"] == "버터크루아상"
    assert menu["price"] == 5000


@pytest.mark.asyncio
async def test_delete_menu(seeded_db):
    """Test deleting a menu item."""
    await menu_repo.delete(seeded_db, 1, 3)
    await seeded_db.commit()

    menu = await menu_repo.find_by_id(seeded_db, 1, 3)
    assert menu is None


@pytest.mark.asyncio
async def test_get_max_display_order(seeded_db):
    """Test getting max display order for a category."""
    max_order = await menu_repo.get_max_display_order(seeded_db, 1, "BREAD")
    assert max_order == 1
