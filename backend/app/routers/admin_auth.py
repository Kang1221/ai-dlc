"""Admin authentication API routes."""

from fastapi import APIRouter

from app.schemas.auth import AdminLoginRequest, TokenResponse
from app.services.auth_service import auth_service
from app.utils.rate_limiter import limiter

router = APIRouter(prefix="/api/admin/auth", tags=["Admin Auth"])


@router.post("/login", response_model=TokenResponse)
@limiter.limit("10/minute")
async def login_admin(request, body: AdminLoginRequest) -> TokenResponse:
    """Log in as an admin."""
    result = await auth_service.login_admin(
        body.store_identifier, body.username, body.password
    )
    return TokenResponse(**result)
