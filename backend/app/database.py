"""Database manager for aiosqlite with WAL mode and schema initialization."""

import logging
import os
from pathlib import Path

import aiosqlite

from app.config import settings

logger = logging.getLogger(__name__)

_SCHEMA_PATH = Path(__file__).parent / "models" / "schema.sql"


class DatabaseManager:
    """Manages aiosqlite connections and schema initialization."""

    def __init__(self, db_path: str) -> None:
        self.db_path = db_path

    async def initialize(self) -> None:
        """Create database directory, initialize schema, and enable WAL mode."""
        db_dir = os.path.dirname(self.db_path)
        if db_dir:
            os.makedirs(db_dir, exist_ok=True)

        conn = await self.get_connection()
        try:
            await conn.execute("PRAGMA journal_mode=WAL")
            await conn.execute("PRAGMA foreign_keys=ON")

            schema_sql = _SCHEMA_PATH.read_text(encoding="utf-8")
            await conn.executescript(schema_sql)
            await conn.commit()
            logger.info("Database initialized: %s", self.db_path)
        finally:
            await conn.close()

    async def get_connection(self) -> aiosqlite.Connection:
        """Create a new database connection with row_factory enabled."""
        conn = await aiosqlite.connect(self.db_path)
        conn.row_factory = aiosqlite.Row
        await conn.execute("PRAGMA foreign_keys=ON")
        return conn

    async def close(self) -> None:
        """Cleanup on application shutdown."""
        logger.info("Database manager closed.")


db_manager = DatabaseManager(settings.database_path)
