from functools import lru_cache
import secrets

from fastapi import Header, HTTPException, status
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    environment: str = "development"
    analytics_port: int = 8000
    database_url: str = "postgresql+asyncpg://expotrims:expotrims@localhost:5432/expotrims_erp"
    redis_url: str = "redis://localhost:6379/0"
    internal_service_key: str = "dev-internal-service-key-change-in-prod"
    cors_origins: str = "http://localhost:3000,http://localhost"

    model_config = SettingsConfigDict(
        env_file=(".env", "../../.env"),
        env_file_encoding="utf-8",
        extra="ignore",
    )

    @property
    def allowed_origins(self) -> list[str]:
        return [origin.strip() for origin in self.cors_origins.split(",") if origin.strip()]


@lru_cache
def get_settings() -> Settings:
    return Settings()


def verify_internal_key(
    x_internal_service_key: str | None = Header(default=None, alias="X-Internal-Service-Key"),
) -> None:
    """Guards internal NestJS -> FastAPI endpoints against unauthorized direct access."""
    settings = get_settings()
    if not x_internal_service_key or not secrets.compare_digest(
        x_internal_service_key, settings.internal_service_key
    ):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or missing internal service key.",
        )
