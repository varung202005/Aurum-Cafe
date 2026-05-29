"""
Aurum Café — FastAPI Backend
=====================================
Entry point. Mounts all routers, configures CORS, lifespan events.
"""

from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.trustedhost import TrustedHostMiddleware

from app.core.config import settings
from app.core.database import engine, Base
from app.api.v1 import reservations, menu, auth, newsletter, contact


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Create all DB tables on startup (use Alembic migrations in production)."""
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    yield
    await engine.dispose()


app = FastAPI(
    title="Aurum Café API",
    description="Backend API for Aurum Café — reservations, menu, auth & more.",
    version="1.0.0",
    lifespan=lifespan,
    docs_url="/api/docs",
    redoc_url="/api/redoc",
)

# ── CORS ──────────────────────────────────────────────────────────────────────
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Routers ───────────────────────────────────────────────────────────────────
app.include_router(auth.router,         prefix="/api/v1/auth",         tags=["Auth"])
app.include_router(reservations.router, prefix="/api/v1/reservations", tags=["Reservations"])
app.include_router(menu.router,         prefix="/api/v1/menu",         tags=["Menu"])
app.include_router(newsletter.router,   prefix="/api/v1/newsletter",   tags=["Newsletter"])
app.include_router(contact.router,      prefix="/api/v1/contact",      tags=["Contact"])


@app.get("/", tags=["Health"])
async def root():
    return {"status": "ok", "service": "Aurum Café API", "version": "1.0.0"}


@app.get("/api/health", tags=["Health"])
async def health():
    return {"status": "healthy"}
