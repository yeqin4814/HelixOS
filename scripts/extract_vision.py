#!/usr/bin/env python3
"""PaddleOCR wrapper for protocol extraction.

Usage:
  python3 scripts/extract_vision.py <file_path> --mode ocr
  python3 scripts/extract_vision.py <file_path> --mode classify --query "Inclusion Criteria"

Output contract (JSON):
  - ocr mode: {method, text, confidence, regions, processing_time_ms, pages, model_cache_dir}
  - classify mode: {method, found, start_page, end_page, confidence, reasoning, processing_time_ms}
"""

from __future__ import annotations

import argparse
import json
import os
import re
import signal
import sys
import time
from pathlib import Path
from typing import Any, Dict, List, Tuple


DEFAULT_TIMEOUT_SECONDS = 60


class TimeoutError(RuntimeError):
    pass


def _timeout_handler(signum: int, frame: Any) -> None:
    raise TimeoutError("PaddleOCR extraction timed out")


def _install_timeout(seconds: int) -> None:
    signal.signal(signal.SIGALRM, _timeout_handler)
    signal.alarm(seconds)


def _clear_timeout() -> None:
    signal.alarm(0)


def _extract_text_conf_bbox(node: Any, page: int = 0) -> Tuple[List[str], List[float], List[Dict[str, Any]]]:
    """Best-effort parser for mixed PaddleOCR v2/v3 output structures.

    Returns parallel arrays for text, confidence, and region metadata.
    """
    texts: List[str] = []
    confs: List[float] = []
    regions: List[Dict[str, Any]] = []

    def walk(value: Any, current_page: int) -> None:
        if isinstance(value, dict):
            # Common keys in different PaddleOCR outputs.
            text_val = None
            for key in ("text", "rec_text", "transcription"):
                if key in value and isinstance(value[key], str):
                    text_val = value[key].strip()
                    break
            if text_val:
                conf_val = None
                for key in ("score", "confidence", "rec_score"):
                    if key in value:
                        try:
                            conf_val = float(value[key])
                        except (TypeError, ValueError):
                            conf_val = None
                        break
                conf = conf_val if conf_val is not None else 0.0
                bbox = value.get("bbox") or value.get("box") or value.get("points")
                texts.append(text_val)
                confs.append(conf)
                regions.append(
                    {
                        "text": text_val,
                        "confidence": conf,
                        "bbox": bbox,
                        "page": current_page,
                    }
                )

            # Page index hints if present.
            if "page_index" in value:
                try:
                    current_page = int(value["page_index"])
                except (TypeError, ValueError):
                    pass
            elif "page" in value and isinstance(value["page"], int):
                current_page = value["page"]

            for child in value.values():
                walk(child, current_page)
            return

        if isinstance(value, (list, tuple)):
            # Detect legacy line format: [bbox, [text, score]]
            if (
                len(value) == 2
                and isinstance(value[1], (list, tuple))
                and len(value[1]) >= 1
                and isinstance(value[1][0], str)
            ):
                text_val = value[1][0].strip()
                if text_val:
                    conf = 0.0
                    if len(value[1]) > 1:
                        try:
                            conf = float(value[1][1])
                        except (TypeError, ValueError):
                            conf = 0.0
                    texts.append(text_val)
                    confs.append(conf)
                    regions.append(
                        {
                            "text": text_val,
                            "confidence": conf,
                            "bbox": value[0],
                            "page": current_page,
                        }
                    )
                    return

            for child in value:
                walk(child, current_page)
            return

        # Terminal scalar values ignored.

    walk(node, page)
    return texts, confs, regions


def _run_paddleocr(file_path: str) -> Dict[str, Any]:
    """Run PaddleOCR with compatibility across API variants."""
    try:
        from paddleocr import PaddleOCR  # type: ignore
    except Exception as exc:  # pragma: no cover
        raise RuntimeError(
            "Failed to import paddleocr. Install dependencies with: "
            "pip install paddleocr paddlepaddle"
        ) from exc

    # Keep cache location discoverable for ops/debugging.
    model_cache_dir = str(Path.home() / ".paddlex" / "official_models")

    # PaddleOCR v3 supports predict(); older versions expose ocr().
    ocr = PaddleOCR()

    if hasattr(ocr, "predict"):
        raw_result = ocr.predict(file_path)
    elif hasattr(ocr, "ocr"):
        raw_result = ocr.ocr(file_path, cls=True)
    else:
        raise RuntimeError("Unsupported PaddleOCR API: neither predict() nor ocr() exists")

    texts, confs, regions = _extract_text_conf_bbox(raw_result)
    avg_conf = sum(confs) / len(confs) if confs else 0.0

    page_count = 1
    for region in regions:
        try:
            page_count = max(page_count, int(region.get("page", 0)) + 1)
        except (TypeError, ValueError):
            continue

    return {
        "method": "paddleocr_ocr",
        "text": "\n".join(texts),
        "confidence": max(0.0, min(1.0, avg_conf)),
        "regions": regions,
        "pages": page_count,
        "model_cache_dir": model_cache_dir,
    }


def _classify_sections(text: str, query: str) -> Dict[str, Any]:
    """Heuristic section boundary detector over OCR text.

    The wrapper uses OCR text and heading-like line matches to return a stable API
    while we phase in a stronger vision classifier.
    """
    lines = [line.strip() for line in text.splitlines() if line.strip()]
    if not lines:
        return {
            "method": "paddleocr_classify_heuristic",
            "found": False,
            "confidence": 0.0,
            "reasoning": "No OCR text available",
        }

    query_norm = query.lower().strip()
    heading_re = re.compile(
        r"(?:^|\b)(inclusion|exclusion)\s+(criteria|criterion|requirements|conditions)(?:\b|$)",
        re.IGNORECASE,
    )

    matches: List[int] = []
    for idx, line in enumerate(lines):
        line_norm = line.lower()
        if query_norm and query_norm in line_norm:
            matches.append(idx)
            continue
        if heading_re.search(line):
            matches.append(idx)

    if not matches:
        return {
            "method": "paddleocr_classify_heuristic",
            "found": False,
            "confidence": 0.0,
            "reasoning": f"No heading matched query '{query}'",
        }

    start_idx = matches[0]
    end_idx = matches[-1]

    # Convert line indices to coarse pseudo-pages for API compatibility.
    # Actual page mapping will be improved when region/page metadata is wired.
    approx_lines_per_page = max(1, len(lines) // 6)
    start_page = start_idx // approx_lines_per_page
    end_page = end_idx // approx_lines_per_page

    # Confidence increases with number of matching lines and direct query hit.
    has_direct_hit = any(query_norm in lines[i].lower() for i in matches if query_norm)
    base = 0.65
    bump = min(0.25, len(matches) * 0.03)
    direct = 0.1 if has_direct_hit else 0.0
    confidence = max(0.0, min(1.0, base + bump + direct))

    return {
        "method": "paddleocr_classify_heuristic",
        "found": True,
        "start_page": int(start_page),
        "end_page": int(max(start_page, end_page)),
        "confidence": confidence,
        "reasoning": f"Matched {len(matches)} heading-like lines for query '{query}'",
    }


def main() -> int:
    parser = argparse.ArgumentParser(description="PaddleOCR protocol extraction wrapper")
    parser.add_argument("file_path", help="Path to input file (pdf/image)")
    parser.add_argument("--mode", choices=["ocr", "classify"], default="ocr")
    parser.add_argument("--query", default="Inclusion Criteria")
    parser.add_argument("--timeout", type=int, default=DEFAULT_TIMEOUT_SECONDS)
    parser.add_argument("--pretty", action="store_true", help="Pretty-print JSON")
    args = parser.parse_args()

    target = Path(args.file_path)
    if not target.exists() or not target.is_file():
        print(json.dumps({"error": f"Input file not found: {target}"}))
        return 1

    start = time.time()
    try:
        _install_timeout(max(1, int(args.timeout)))
        ocr_payload = _run_paddleocr(str(target))
    except TimeoutError as exc:
        payload = {
            "method": "paddleocr_error",
            "error": str(exc),
            "processing_time_ms": int((time.time() - start) * 1000),
        }
        print(json.dumps(payload, indent=2 if args.pretty else None))
        return 1
    except Exception as exc:
        payload = {
            "method": "paddleocr_error",
            "error": str(exc),
            "processing_time_ms": int((time.time() - start) * 1000),
        }
        print(json.dumps(payload, indent=2 if args.pretty else None))
        return 1
    finally:
        _clear_timeout()

    elapsed_ms = int((time.time() - start) * 1000)

    if args.mode == "ocr":
        ocr_payload["processing_time_ms"] = elapsed_ms
        print(json.dumps(ocr_payload, indent=2 if args.pretty else None))
        return 0

    classification = _classify_sections(ocr_payload.get("text", ""), args.query)
    classification["processing_time_ms"] = elapsed_ms
    print(json.dumps(classification, indent=2 if args.pretty else None))
    return 0


if __name__ == "__main__":
    sys.exit(main())
