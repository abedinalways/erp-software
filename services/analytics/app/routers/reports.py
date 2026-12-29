from typing import Any

from fastapi import APIRouter, Depends, File, UploadFile
from fastapi.responses import Response
from pydantic import BaseModel

from app.core.config import verify_internal_key
from app.services.mis_engine import (
    build_excel_workbook,
    compute_job_profitability,
    parse_bulk_upload,
)

router = APIRouter(
    prefix="/reports",
    tags=["MIS Reports"],
    dependencies=[Depends(verify_internal_key)],
)


class JobProfitabilityRequest(BaseModel):
    rows: list[dict[str, Any]]


class ExcelExportRequest(BaseModel):
    filename: str = "expotrims-mis-report.xlsx"
    sheets: dict[str, list[dict[str, Any]]]


@router.post("/job-profitability")
def analyze_job_profitability(payload: JobProfitabilityRequest) -> dict[str, Any]:
    return compute_job_profitability(payload.rows)


@router.post("/excel-export")
def export_excel_workbook(payload: ExcelExportRequest) -> Response:
    workbook_bytes = build_excel_workbook(payload.sheets)
    headers = {
        "Content-Disposition": f'attachment; filename="{payload.filename}"'
    }
    return Response(
        content=workbook_bytes,
        media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        headers=headers,
    )


@router.post("/bulk-import/preview")
async def preview_bulk_import(file: UploadFile = File(...)) -> dict[str, Any]:
    content = await file.read()
    return parse_bulk_upload(file.filename or "upload.xlsx", content)
