"""Authentication request/response schemas."""

from pydantic import BaseModel, Field


class TableSetupRequest(BaseModel):
    """Request to set up a table (initial registration)."""

    store_identifier: str = Field(min_length=1, max_length=50)
    table_number: int = Field(ge=1, le=999)
    password: str = Field(min_length=8, max_length=128)


class TableLoginRequest(BaseModel):
    """Request to log in as a table."""

    store_identifier: str = Field(min_length=1, max_length=50)
    table_number: int = Field(ge=1, le=999)
    password: str = Field(min_length=8, max_length=128)


class AdminLoginRequest(BaseModel):
    """Request to log in as an admin."""

    store_identifier: str = Field(min_length=1, max_length=50)
    username: str = Field(min_length=1, max_length=50)
    password: str = Field(min_length=8, max_length=128)


class TokenResponse(BaseModel):
    """JWT token response."""

    access_token: str
    token_type: str = "bearer"


class TokenPayload(BaseModel):
    """Decoded JWT token payload."""

    store_id: int
    table_id: int | None = None
    table_number: int | None = None
    admin_id: int | None = None
    username: str | None = None
    role: str  # "table" or "admin"
