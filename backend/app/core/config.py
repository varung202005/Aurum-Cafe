"""
Application settings loaded from environment variables / .env file.
"""
from pydantic_settings import BaseSettings
from typing import List


class Settings(BaseSettings):
    # ── App ───────────────────────────────────────────────────────────────────
    APP_NAME: str = "Aurum Café"
    APP_ENV: str = "development"
    DEBUG: bool = True

    # ── Database ──────────────────────────────────────────────────────────────
    DATABASE_URL: str = "postgresql+asyncpg://aurum:aurum_secret@localhost:5432/aurum_cafe"

    # ── JWT Auth ──────────────────────────────────────────────────────────────
    SECRET_KEY: str = "change-me-in-production-use-a-long-random-string"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24  # 1 day

    # ── CORS ──────────────────────────────────────────────────────────────────
    ALLOWED_ORIGINS: List[str] = [
        "http://localhost:5173",   # Vite dev server
        "http://localhost:3000",
        "https://aurumcafe.in",
    ]

    # ── Email ─────────────────────────────────────────────────────────────────
    SMTP_HOST: str = "smtp.gmail.com"
    SMTP_PORT: int = 587
    SMTP_USER: str = "varung202005@gmail.com"
    SMTP_PASSWORD: str = "trzvvtnfwdllgoqv"
    EMAILS_FROM: str = "Aurum Café <varung202005@gmail.com>"

    # ── Admin ─────────────────────────────────────────────────────────────────
    ADMIN_EMAIL: str = "varung202005@gmail.com"

    class Config:
        env_file = ".env"
        case_sensitive = True


settings = Settings()
