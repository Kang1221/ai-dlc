"""Tests for SessionRepository."""

import pytest

from app.repositories.session_repository import session_repo


@pytest.mark.asyncio
async def test_find_active_session(seeded_db):
    """Test finding an active session for a table."""
    session = await session_repo.find_active(seeded_db, 1)
    assert session is not None
    assert session["id"] == "session-001"
    assert session["is_active"] == 1


@pytest.mark.asyncio
async def test_create_session(seeded_db):
    """Test creating a new session."""
    await session_repo.create(seeded_db, "session-002", 1, 2)
    await seeded_db.commit()

    session = await session_repo.find_by_id(seeded_db, "session-002")
    assert session is not None
    assert session["table_id"] == 2
    assert session["is_active"] == 1


@pytest.mark.asyncio
async def test_end_session(seeded_db):
    """Test ending a session."""
    await session_repo.end_session(seeded_db, "session-001")
    await seeded_db.commit()

    session = await session_repo.find_by_id(seeded_db, "session-001")
    assert session["is_active"] == 0
    assert session["ended_at"] is not None


@pytest.mark.asyncio
async def test_no_active_session(seeded_db):
    """Test that table 2 has no active session initially."""
    session = await session_repo.find_active(seeded_db, 2)
    assert session is None
