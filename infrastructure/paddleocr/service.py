from __future__ import annotations

import json
import subprocess
import tempfile
from pathlib import Path
from typing import Any, Dict

from fastapi import FastAPI, File, Form, HTTPException, UploadFile

app = FastAPI(title="Helix PaddleOCR Service", version="0.1.0")

SCRIPT_PATH = Path("/app/scripts/extract_vision.py")


def _run_extract_vision(file_path: Path, mode: str, query: str | None = None) -> Dict[str, Any]:
    args = ["python3", str(SCRIPT_PATH), str(file_path), "--mode", mode]
    if mode == "classify" and query:
        args.extend(["--query", query])

    completed = subprocess.run(args, capture_output=True, text=True)
    stdout = (completed.stdout or "").strip()
    stderr = (completed.stderr or "").strip()

    if completed.returncode != 0:
        payload: Dict[str, Any]
        try:
            payload = json.loads(stdout) if stdout else {}
        except json.JSONDecodeError:
            payload = {}
        detail = payload.get("error") if isinstance(payload, dict) else None
        raise HTTPException(
            status_code=500,
            detail=detail or stderr or f"extract_vision failed with exit {completed.returncode}",
        )

    try:
        return json.loads(stdout)
    except json.JSONDecodeError as exc:
        raise HTTPException(status_code=500, detail="extract_vision returned non-JSON output") from exc


async def _write_upload_to_temp(file: UploadFile) -> Path:
    suffix = Path(file.filename or "upload.bin").suffix or ".bin"
    with tempfile.NamedTemporaryFile(delete=False, suffix=suffix) as tmp:
        content = await file.read()
        tmp.write(content)
        return Path(tmp.name)


@app.get("/health")
def health() -> Dict[str, str]:
    return {"status": "ok"}


@app.post("/extract/v1/extract")
async def extract(file: UploadFile = File(...)) -> Dict[str, Any]:
    temp_path = await _write_upload_to_temp(file)
    try:
        return _run_extract_vision(temp_path, mode="ocr")
    finally:
        temp_path.unlink(missing_ok=True)


@app.post("/extract/v1/classify")
async def classify(
    file: UploadFile = File(...),
    query: str = Form("Inclusion Criteria"),
) -> Dict[str, Any]:
    temp_path = await _write_upload_to_temp(file)
    try:
        return _run_extract_vision(temp_path, mode="classify", query=query)
    finally:
        temp_path.unlink(missing_ok=True)
