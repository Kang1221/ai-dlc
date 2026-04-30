"""Custom exception classes for the application."""


class AppException(Exception):
    """Base application exception."""

    def __init__(self, message: str, status_code: int = 500) -> None:
        self.message = message
        self.status_code = status_code
        super().__init__(message)


class NotFoundException(AppException):
    """Resource not found (404)."""

    def __init__(self, message: str = "리소스를 찾을 수 없습니다") -> None:
        super().__init__(message, status_code=404)


class UnauthorizedException(AppException):
    """Authentication required (401)."""

    def __init__(self, message: str = "인증이 필요합니다") -> None:
        super().__init__(message, status_code=401)


class ForbiddenException(AppException):
    """Access denied (403)."""

    def __init__(self, message: str = "접근 권한이 없습니다") -> None:
        super().__init__(message, status_code=403)


class ConflictException(AppException):
    """Resource conflict (409)."""

    def __init__(self, message: str = "충돌이 발생했습니다") -> None:
        super().__init__(message, status_code=409)


class ValidationException(AppException):
    """Input validation error (422)."""

    def __init__(self, message: str = "입력값이 올바르지 않습니다") -> None:
        super().__init__(message, status_code=422)


class RateLimitException(AppException):
    """Rate limit exceeded (429)."""

    def __init__(self, message: str = "요청 제한을 초과했습니다") -> None:
        super().__init__(message, status_code=429)
