"""FastAPI application entry point."""

from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from slowapi import _rate_limit_exceeded_handler
from slowapi.errors import RateLimitExceeded

from app.config import settings
from app.database import db_manager
from app.middleware.error_handler import register_error_handlers
from app.middleware.security import SecurityHeadersMiddleware
from app.routers import (
    admin_auth,
    admin_menu,
    admin_order,
    admin_table,
    customer_auth,
    customer_menu,
    customer_order,
    sse,
)
from app.services.sse_service import sse_service
from app.utils.logger import setup_logging
from app.utils.rate_limiter import limiter


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Application lifespan: startup and shutdown."""
    # Startup
    setup_logging()
    await db_manager.initialize()
    yield
    # Shutdown
    sse_service.cleanup()
    await db_manager.close()


app = FastAPI(
    title="빵집 테이블오더 API",
    description="빵집(베이커리) 테이블오더 서비스 백엔드 API",
    version="0.1.0",
    lifespan=lifespan,
)

# Rate limiter
app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

# Middleware stack (order matters: last added = first executed)
app.add_middleware(SecurityHeadersMiddleware)
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.allowed_origins,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE"],
    allow_headers=["Authorization", "Content-Type"],
)

# Error handlers
register_error_handlers(app)

# Routers
app.include_router(customer_auth.router)
app.include_router(customer_menu.router)
app.include_router(customer_order.router)
app.include_router(admin_auth.router)
app.include_router(admin_order.router)
app.include_router(admin_table.router)
app.include_router(admin_menu.router)
app.include_router(sse.router)


@app.get("/health")
async def health_check() -> dict:
    """Health check endpoint."""
    return {"status": "ok"}
