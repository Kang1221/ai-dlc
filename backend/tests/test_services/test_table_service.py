"""Tests for TableService."""

import pytest
from app.services.table_service import TableService
from app.middleware.exceptions import NotFoundException


@pytest.mark.asyncio
async def test_get_tables(mock_db_manager, monkeypatch):
    import app.services.table_service as mod
    monkeypatch.setattr(mod, "db_manager", mock_db_manager)
    tables = await TableService().get_tables(1)
    assert len(tables) == 2


@pytest.mark.asyncio
async def test_get_current_session(mock_db_manager, monkeypatch):
    import app.services.table_service as mod
    monkeypatch.setattr(mod, "db_manager", mock_db_manager)
    session = await TableService().get_current_session(1, 1)
    assert session is not None
    assert session["id"] == "session-001"


@pytest.mark.asyncio
async def test_get_nonexistent_table(mock_db_manager, monkeypatch):
    import app.services.table_service as mod
    monkeypatch.setattr(mod, "db_manager", mock_db_manager)
    with pytest.raises(NotFoundException):
        await TableService().get_table(1, 999)
