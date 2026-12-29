from io import BytesIO
from typing import Any

import pandas as pd


def compute_job_profitability(rows: list[dict[str, Any]]) -> dict[str, Any]:
    if not rows:
        return {
            "total_orders": 0,
            "total_revenue_usd": 0.0,
            "average_yield_pct": 100.0,
            "items": [],
        }

    frame = pd.DataFrame(rows)
    frame["order_value_usd"] = pd.to_numeric(
        frame.get("order_value_usd", 0), errors="coerce"
    ).fillna(0.0)
    frame["good_qty"] = pd.to_numeric(
        frame.get("good_qty", 0), errors="coerce"
    ).fillna(0.0)
    frame["rejected_qty"] = pd.to_numeric(
        frame.get("rejected_qty", 0), errors="coerce"
    ).fillna(0.0)

    total_produced = frame["good_qty"] + frame["rejected_qty"]
    frame["yield_pct"] = (
        (frame["good_qty"] / total_produced.replace(0, pd.NA)) * 100.0
    ).fillna(100.0).round(2)

    return {
        "total_orders": int(len(frame)),
        "total_revenue_usd": round(float(frame["order_value_usd"].sum()), 2),
        "average_yield_pct": round(float(frame["yield_pct"].mean()), 2),
        "items": frame.to_dict(orient="records"),
    }


def build_excel_workbook(sheets: dict[str, list[dict[str, Any]]]) -> bytes:
    buffer = BytesIO()
    with pd.ExcelWriter(buffer, engine="openpyxl") as writer:
        for sheet_name, records in sheets.items():
            safe_name = sheet_name[:31]
            frame = pd.DataFrame(records) if records else pd.DataFrame([{"Status": "No records"}])
            frame.to_excel(writer, sheet_name=safe_name, index=False)
    buffer.seek(0)
    return buffer.getvalue()


def parse_bulk_upload(filename: str, content: bytes) -> dict[str, Any]:
    buffer = BytesIO(content)
    if filename.lower().endswith(".csv"):
        frame = pd.read_csv(buffer)
    else:
        frame = pd.read_excel(buffer, engine="openpyxl")

    frame = frame.fillna("")
    return {
        "columns": [str(col) for col in frame.columns.tolist()],
        "row_count": int(len(frame)),
        "preview": frame.head(50).to_dict(orient="records"),
    }
