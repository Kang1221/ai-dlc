"""Tests for AuthService."""

import pytest

from app.services.auth_service import AuthService, _login_attempts
from app.utils.jwt_handler import jwt_handler
from app.middleware.exceptions import ConflictException, NotFoundException


@pytest.fixture(autouse=True)
def clear_login_attempts():
    _login_attempts.clear()
    yield
    _login_attempts.clear()


@pytest.mark.asyncio
async def test_register_table(mock_db_manager, monkeypatch):
    """Test registering a new table."""
    import app.services.auth_service as mod
    monkeypatch.setattr(mod, "db_manager", mock_db_manager)

    service = AuthService()
    result = await service.register_table("bakery1", 5, "password123")
    assert "access_token" in result
    payload = jwt_handler.verify_token(result["access_token"])
    assert payload["role"] == "table"
    assert payload["table_number"] == 5


@pytest.mark.asyncio
async def test_register_duplicate_table(mock_db_manager, monkeypatch):
    """Test registering a duplicate table number raises ConflictException."""
    import app.services.auth_service as mod
    monkeypatch.setattr(mod, "db_manager", mock_db_manager)

    service = AuthService()
    with pytest.raises(ConflictException):
        await service.register_table("bakery1", 1, "password123")


@pytest.mark.asyncio
async def test_register_table_nonexistent_store(mock_db_manager, monkeypatch):
    """Test registering a table for a nonexistent store."""
    import app.services.auth_service as mod
    monkeypatch.setattr(mod, "db_manager", mock_db_manager)

    service = AuthService()
    with pytest.raises(NotFoundException):
        await service.register_table("nonexistent", 1, "password123")
