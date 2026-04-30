"""JWT token creation and verification."""

import logging
from datetime import datetime, timedelta, timezone

import jwt

from app.config import settings
from app.middleware.exceptions import UnauthorizedException

logger = logging.getLogger(__name__)


class JWTHandler:
    """Handles JWT token creation and verification."""

    def __init__(self, secret_key: str, algorithm: str = "HS256") -> None:
        self.secret_key = secret_key
        self.algorithm = algorithm

    def create_token(self, payload: dict, expires_hours: int = 16) -> str:
        """Create a JWT token with the given payload and expiration."""
        now = datetime.now(timezone.utc)
        token_data = {
            **payload,
            "iat": now,
            "exp": now + timedelta(hours=expires_hours),
        }
        return jwt.encode(token_data, self.secret_key, algorithm=self.algorithm)

    def verify_token(self, token: str) -> dict:
        """Verify and decode a JWT token.

        Raises:
            UnauthorizedException: If token is invalid or expired.
        """
        try:
            payload = jwt.decode(
                token, self.secret_key, algorithms=[self.algorithm]
            )
            return payload
        except jwt.ExpiredSignatureError:
            raise UnauthorizedException("토큰이 만료되었습니다")
        except jwt.InvalidTokenError:
            raise UnauthorizedException("유효하지 않은 토큰입니다")


jwt_handler = JWTHandler(settings.jwt_secret_key, settings.jwt_algorithm)
