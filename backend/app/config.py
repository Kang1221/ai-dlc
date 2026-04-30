"""Application configuration using pydantic-settings."""

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Application settings loaded from environment variables and .env file."""

    # Database
    database_path: str = "./data/bakery.db"

    # JWT
    jwt_secret_key: str = "change-me-to-a-random-secret-key"
    jwt_algorithm: str = "HS256"
    table_token_expire_hours: int = 16
    admin_token_expire_hours: int = 16

    # CORS
    allowed_origins: list[str] = [
        "http://localhost:3000",
        "http://localhost:3001",
    ]

    # Image Storage
    image_storage_type: str = "local"  # local | s3
    image_upload_dir: str = "./uploads"
    image_max_size_bytes: int = 5_242_880  # 5MB
    image_max_dimension: int = 1920

    # AWS S3 (production only)
    aws_s3_bucket: str = ""
    aws_region: str = "ap-northeast-2"

    # Rate Limiting
    rate_limit_default: str = "60/minute"
    rate_limit_login: str = "10/minute"

    # Logging
    log_level: str = "INFO"

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=False,
    )


settings = Settings()
