"""Authentication service for table and admin login."""

import logging
from datetime import datetime, timedelta, timezone

from app.config import settings
from app.middleware.exceptions import (
    ConflictException,
    ForbiddenException,
    NotFoundException,
    UnauthorizedException,
)
from app.repositories.store_repository import store_repo
from app.repositories.table_repository import table_repo
from app.utils.jwt_handler import jwt_handler
from app.utils.password_hasher import password_hasher
from app.database import db_manager

logger = logging.getLogger(__name__)

# In-memory login attempt tracking
_login_attempts: dict[str, dict] = {}

MAX_LOGIN_ATTEMPTS = 5
LOCKOUT_MINUTES = 30


class AuthService:
    """Handles authentication for tables and admins."""

    async def register_table(
        self, store_identifier: str, table_number: int, password: str
    ) -> dict:
        """Register a new table and return a JWT token."""
        conn = await db_manager.get_connection()
        try:
            store = await store_repo.find_by_identifier(conn, store_identifier)
            if not store:
                raise NotFoundException("매장을 찾을 수 없습니다")

            existing = await table_repo.find_by_store_and_number(
                conn, store["id"], table_number
            )
            if existing:
                raise ConflictException("이미 등록된 테이블 번호입니다")

            hashed = password_hasher.hash(password)
            table_id = await table_repo.create(
                conn, store["id"], table_number, hashed
            )

            token = jwt_handler.create_token(
                {
                    "store_id": store["id"],
                    "table_id": table_id,
                    "table_number": table_number,
                    "role": "table",
                },
                expires_hours=settings.table_token_expire_hours,
            )
            logger.info(
                "Table registered: store_id=%d, table_number=%d",
                store["id"],
                table_number,
            )
            return {"access_token": token, "token_type": "bearer"}
        finally:
            await conn.close()

    async def login_table(
        self, store_identifier: str, table_number: int, password: str
    ) -> dict:
        """Authenticate a table and return a JWT token."""
        conn = await db_manager.get_connection()
        try:
            store = await store_repo.find_by_identifier(conn, store_identifier)
            if not store:
                raise NotFoundException("매장을 찾을 수 없습니다")

            table = await table_repo.find_by_store_and_number(
                conn, store["id"], table_number
            )
            if not table:
                raise NotFoundException("테이블을 찾을 수 없습니다")

            if not password_hasher.verify(password, table["password_hash"]):
                raise UnauthorizedException("비밀번호가 올바르지 않습니다")

            token = jwt_handler.create_token(
                {
                    "store_id": store["id"],
                    "table_id": table["id"],
                    "table_number": table["table_number"],
                    "role": "table",
                },
                expires_hours=settings.table_token_expire_hours,
            )
            logger.info(
                "Table login: store_id=%d, table_number=%d",
                store["id"],
                table_number,
            )
            return {"access_token": token, "token_type": "bearer"}
        finally:
            await conn.close()

    async def login_admin(
        self, store_identifier: str, username: str, password: str
    ) -> dict:
        """Authenticate an admin and return a JWT token."""
        conn = await db_manager.get_connection()
        try:
            store = await store_repo.find_by_identifier(conn, store_identifier)
            if not store:
                raise NotFoundException("매장을 찾을 수 없습니다")

            identifier = f"{store['id']}:{username}"
            self._check_lockout(identifier)

            admin = await self._fetch_one(
                conn,
                "SELECT * FROM admins WHERE store_id = ? AND username = ?",
                (store["id"], username),
            )
            if not admin:
                self._record_failure(identifier)
                raise UnauthorizedException("사용자명 또는 비밀번호가 올바르지 않습니다")

            if not password_hasher.verify(password, admin["password_hash"]):
                self._record_failure(identifier)
                raise UnauthorizedException("사용자명 또는 비밀번호가 올바르지 않습니다")

            self._record_success(identifier)
            token = jwt_handler.create_token(
                {
                    "store_id": store["id"],
                    "admin_id": admin["id"],
                    "username": admin["username"],
                    "role": "admin",
                },
                expires_hours=settings.admin_token_expire_hours,
            )
            logger.info(
                "Admin login: store_id=%d, username=%s",
                store["id"],
                username,
            )
            return {"access_token": token, "token_type": "bearer"}
        finally:
            await conn.close()

    async def _fetch_one(self, conn, sql, params):
        """Helper to fetch a single row."""
        cursor = await conn.execute(sql, params)
        row = await cursor.fetchone()
        return dict(row) if row else None

    def _check_lockout(self, identifier: str) -> None:
        """Check if the identifier is locked out."""
        attempt = _login_attempts.get(identifier)
        if not attempt:
            return
        locked_until = attempt.get("locked_until")
        if locked_until and locked_until > datetime.now(timezone.utc):
            raise ForbiddenException(
                f"계정이 잠겼습니다. {LOCKOUT_MINUTES}분 후 다시 시도해주세요"
            )
        if locked_until and locked_until <= datetime.now(timezone.utc):
            _login_attempts.pop(identifier, None)

    def _record_failure(self, identifier: str) -> None:
        """Record a failed login attempt."""
        attempt = _login_attempts.setdefault(
            identifier, {"attempts": 0, "locked_until": None}
        )
        attempt["attempts"] += 1
        if attempt["attempts"] >= MAX_LOGIN_ATTEMPTS:
            attempt["locked_until"] = datetime.now(timezone.utc) + timedelta(
                minutes=LOCKOUT_MINUTES
            )
            logger.warning("Account locked: %s", identifier)

    def _record_success(self, identifier: str) -> None:
        """Reset login attempts on success."""
        _login_attempts.pop(identifier, None)


auth_service = AuthService()
