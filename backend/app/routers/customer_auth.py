"""Customer authentication API routes."""

from fastapi import APIRouter

from app.schemas.auth import TableLoginRequest, TableSetupRequest, TokenResponse
from app.services.auth_service import auth_service
from app.utils.rate_limiter import limiter

router = APIRouter(prefix="/api/customer/auth", tags=["Customer Auth"])


@router.post("/setup", response_model=TokenResponse)
@limiter.limit("10/minute")
async def setup_table(request, body: TableSetupRequest) -> TokenResponse:
    """Register a new table (initial setup)."""
    result = await auth_service.register_table(
        body.store_identifier, body.table_number, body.password
    )
    return TokenResponse(**result)


@router.post("/login", response_model=TokenResponse)
@limiter.limit("10/minute")
async def login_table(request, body: TableLoginRequest) -> TokenResponse:
    """Log in as a table (auto-login)."""
    result = await auth_service.login_table(
        body.store_identifier, body.table_number, body.password
    )
    return TokenResponse(**result)
