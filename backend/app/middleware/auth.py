"""Authentication dependencies for FastAPI routes."""

from fastapi import Header

from app.middleware.exceptions import ForbiddenException, UnauthorizedException
from app.schemas.auth import TokenPayload
from app.utils.jwt_handler import jwt_handler


def _extract_bearer_token(authorization: str) -> str:
    """Extract the token from a Bearer authorization header."""
    if not authorization.startswith("Bearer "):
        raise UnauthorizedException("Bearer 토큰 형식이 올바르지 않습니다")
    return authorization[7:]


async def get_current_table_user(
    authorization: str = Header(..., alias="Authorization"),
) -> TokenPayload:
    """Dependency to get the current authenticated table user."""
    token = _extract_bearer_token(authorization)
    payload = jwt_handler.verify_token(token)

    if payload.get("role") != "table":
        raise ForbiddenException("테이블 인증이 필요합니다")

    return TokenPayload(
        store_id=payload["store_id"],
        table_id=payload.get("table_id"),
        table_number=payload.get("table_number"),
        role=payload["role"],
    )


async def get_current_admin_user(
    authorization: str = Header(..., alias="Authorization"),
) -> TokenPayload:
    """Dependency to get the current authenticated admin user."""
    token = _extract_bearer_token(authorization)
    payload = jwt_handler.verify_token(token)

    if payload.get("role") != "admin":
        raise ForbiddenException("관리자 인증이 필요합니다")

    return TokenPayload(
        store_id=payload["store_id"],
        admin_id=payload.get("admin_id"),
        username=payload.get("username"),
        role=payload["role"],
    )
