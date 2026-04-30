"""Tests for OrderRepository."""

import pytest

from app.repositories.order_repository import order_repo


@pytest.mark.asyncio
async def test_create_order_and_items(seeded_db):
    """Test creating an order with items."""
    order_id = await order_repo.create(seeded_db, {
        "store_id": 1,
        "table_id": 1,
        "session_id": "session-001",
        "order_number": "ORD-20260430-0001",
        "status": "PENDING",
        "total_amount": 14000,
    })
    await order_repo.create_item(seeded_db, order_id, {
        "menu_id": 1,
        "menu_name": "크루아상",
        "quantity": 2,
        "unit_price": 4500,
        "subtotal": 9000,
    })
    await order_repo.create_item(seeded_db, order_id, {
        "menu_id": 2,
        "menu_name": "아메리카노",
        "quantity": 1,
        "unit_price": 5000,
        "subtotal": 5000,
    })
    await seeded_db.commit()

    order = await order_repo.find_by_id(seeded_db, 1, order_id)
    assert order is not None
    assert order["order_number"] == "ORD-20260430-0001"
    assert order["total_amount"] == 14000

    items = await order_repo.find_items_by_order(seeded_db, order_id)
    assert len(items) == 2


@pytest.mark.asyncio
async def test_find_by_session(seeded_db):
    """Test finding orders by session."""
    await order_repo.create(seeded_db, {
        "store_id": 1, "table_id": 1, "session_id": "session-001",
        "order_number": "ORD-20260430-0002", "status": "PENDING", "total_amount": 5000,
    })
    await seeded_db.commit()

    orders = await order_repo.find_by_session(seeded_db, "session-001")
    assert len(orders) >= 1


@pytest.mark.asyncio
async def test_update_status(seeded_db):
    """Test updating order status."""
    order_id = await order_repo.create(seeded_db, {
        "store_id": 1, "table_id": 1, "session_id": "session-001",
        "order_number": "ORD-20260430-0003", "status": "PENDING", "total_amount": 4500,
    })
    await seeded_db.commit()

    await order_repo.update_status(seeded_db, 1, order_id, "ACCEPTED")
    await seeded_db.commit()

    order = await order_repo.find_by_id(seeded_db, 1, order_id)
    assert order["status"] == "ACCEPTED"


@pytest.mark.asyncio
async def test_delete_order(seeded_db):
    """Test deleting an order and its items."""
    order_id = await order_repo.create(seeded_db, {
        "store_id": 1, "table_id": 1, "session_id": "session-001",
        "order_number": "ORD-20260430-0004", "status": "PENDING", "total_amount": 7000,
    })
    await order_repo.create_item(seeded_db, order_id, {
        "menu_id": 3, "menu_name": "딸기케이크", "quantity": 1,
        "unit_price": 7000, "subtotal": 7000,
    })
    await seeded_db.commit()

    await order_repo.delete(seeded_db, 1, order_id)
    await seeded_db.commit()

    order = await order_repo.find_by_id(seeded_db, 1, order_id)
    assert order is None
