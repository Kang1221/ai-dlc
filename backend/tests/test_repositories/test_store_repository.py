"""Tests for StoreRepository."""

import pytest

from app.repositories.store_repository import store_repo


@pytest.mark.asyncio
async def test_create_and_find_by_identifier(db_conn):
    """Test creating a store and finding it by identifier."""
    store_id = await store_repo.create(db_conn, "test-store", "테스트 빵집")
    assert store_id > 0

    store = await store_repo.find_by_identifier(db_conn, "test-store")
    assert store is not None
    assert store["name"] == "테스트 빵집"
    assert store["store_identifier"] == "test-store"


@pytest.mark.asyncio
async def test_find_by_id(seeded_db):
    """Test finding a store by ID."""
    store = await store_repo.find_by_id(seeded_db, 1)
    assert store is not None
    assert store["store_identifier"] == "bakery1"


@pytest.mark.asyncio
async def test_find_nonexistent_store(db_conn):
    """Test finding a store that does not exist."""
    store = await store_repo.find_by_identifier(db_conn, "nonexistent")
    assert store is None
