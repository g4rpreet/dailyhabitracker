from functools import lru_cache

from pydantic import model_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    APP_NAME: str = "HABITRACKER"
    ENVIRONMENT: str = "development"
    DATABASE_URL: str = "sqlite:///./habitracker.db"
    SECRET_KEY: str  # required: no default on purpose
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 1440
    REMEMBER_ME_EXPIRE_DAYS: int = 30
    PASSWORD_RESET_EXPIRE_MINUTES: int = 30
    FRONTEND_URL: str = "http://localhost:5173"
    AI_PROVIDER: str = "none"
    AI_API_KEY: str = ""
    AI_MODEL: str = ""

    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    @model_validator(mode="after")
    def validate_production_settings(self):
        if self.ENVIRONMENT.lower() == "production":
            if len(self.SECRET_KEY.strip()) < 32 or "replace-" in self.SECRET_KEY.lower():
                raise ValueError("SECRET_KEY must be a long random value in production")
            if not self.FRONTEND_URL.strip():
                raise ValueError("FRONTEND_URL is required in production")
        return self


@lru_cache
def get_settings() -> Settings:
    return Settings()


settings = get_settings()