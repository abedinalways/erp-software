from datetime import datetime, timezone

from fastapi import APIRouter
import pandas as pd

from app.core.config import get_settings

router = APIRouter(tags=["Health"])


@router.get("/health")
async def health_check() -> dict[str, object]:
    settings = get_settings()
    return {
        "success": True,
        "data": {
            "service": "expotrims-analytics-engine",
            "status": "ok",
            "version": "0.1.0",
            "environment": settings.environment,
            "pandasVersion": pd.__version__,
            "timestamp": datetime.now(timezone.utc).isoformat(),
        },
    }
