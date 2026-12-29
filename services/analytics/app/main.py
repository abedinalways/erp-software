from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import get_settings
from app.routers import health, reports

import utils.transport
import utils.session
settings = get_settings()

app = FastAPI(
    title="ExpoTrims Analytics & Excel Engine",
    description=(
        "High-performance Pandas-powered MIS reporting, Job Costing, AR/AP aging, "
        "and bulk Excel import/export service for ExpoTrims Enterprise ERP."
    ),
    version="1.0.0",
    docs_url="/api/analytics/docs" if settings.environment != "production" else None,
    openapi_url="/api/analytics/openapi.json" if settings.environment != "production" else None,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.allowed_origins,
    allow_credentials=True,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["Content-Type", "Authorization", "X-Internal-Service-Key"],
)

app.include_router(health.router, prefix="/api/analytics")
app.include_router(reports.router, prefix="/api/analytics")
