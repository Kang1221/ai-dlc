"""Password hashing and verification using bcrypt directly."""

import bcrypt


class PasswordHasher:
    """Handles bcrypt password hashing and verification."""

    def hash(self, password: str) -> str:
        """Hash a plain-text password."""
        return bcrypt.hashpw(
            password.encode("utf-8"), bcrypt.gensalt()
        ).decode("utf-8")

    def verify(self, password: str, hashed: str) -> bool:
        """Verify a plain-text password against a hash."""
        return bcrypt.checkpw(
            password.encode("utf-8"), hashed.encode("utf-8")
        )


password_hasher = PasswordHasher()
