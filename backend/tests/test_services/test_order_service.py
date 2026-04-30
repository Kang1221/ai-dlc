"""Tests for OrderService."""

import pytest
from app.services.order_service import OrderService
from app.middleware.exceptions import NotFoundException, ValidationException


@pytest.mark.asyncio
async def test_create_order(mock_db_manager, monkeypatch):
    import app.services.order_service as mod
    monkeypatch.setattr(mod, "db_manager", mock_db_manager)
    result = await OrderService().create_order(
        store_id=1, table_id=1,
        items=[{"menu_id": 1, "quantity": 2}, {"menu_id": 2, "quantity": 1}],
    )
    assert result["status"] == "PENDING"
    assert result["total_amount"] == 14000
    assert "ORD-" in result["order_number"]
    assert len(result["items"]) == 2


@pytest.mark.asyncio
async def test_create_order_invalid_menu(mock_db_manager, monkeypatch):
    import app.services.order_service as mod
    monkeypatch.setattr(mod, "db_manager", mock_db_manager)
    with pytest.raises(NotFoundException):
        await OrderService().create_order(
            store_id=1, table_id=1, items=[{"menu_id": 999, "quantity": 1}],
        )


@pytest.mark.asyncio
async def test_update_order_status_valid(mock_db_manager, monkeypatch):
    import app.services.order_service as mod
    monkeypatch.setattr(mod, "db_manager", mock_db_manager)
    svc = OrderService()
    order = await svc.create_order(
        store_id=1, table_id=1, items=[{"menu_id": 1, "quantity": 1}],
    )
    updated = await svc.update_order_status(1, order["id"], "ACCEPTED")
    assert updated["status"] == "ACCEPTED"


@pytest.mark.asyncio
async def test_update_order_status_invalid_transition(mock_db_manager, monkeypatch):
    import app.services.order_service as mod
    monkeypatch.setattr(mod, "db_manager", mock_db_manager)
    svc = OrderService()
    order = await svc.create_order(
        store_id=1, table_id=1, items=[{"menu_id": 2, "quantity": 1}],
    )
    with pytest.raises(ValidationException):
        await svc.update_order_status(1, order["id"], "COMPLETED")
