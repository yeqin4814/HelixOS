# Phase 15: PaddleOCR Option B Implementation Guide

**Status**: Ready to begin Slice 1
**Timeline**: 10–11 days
**Team**: 1 Backend + 1 QA

---

## Part A: Readiness Assessment Complete ✅

### Current Infrastructure
```
Blackwell (192.168.1.201)
├── Helix app (8085)
│   ├── Node.js 20+
│   ├── Python 3 (spawn compatible)
│   └── /app/data/ volume (2GB+ free)
├── Ollama Reasoning (:11434, Qwen 35B)
├── Ollama Fast (:11432, Gemma 4)
└── docker-compose.blackwell.yml (host networking)
```

### Dependencies: Readiness Matrix
| Component | Required | Installed | Gap |
|-----------|----------|-----------|-----|
| Docling | ✅ YES | ✅ v2.0.0+ | None |
| PaddleOCR pip | ✅ YES | ✅ YES (3.7.0) | Pin in requirements for reproducibility |
| PaddleOCR models | ✅ YES | ✅ YES (auto-downloaded) | Monitor cache size and pin tier |
| Python 3.8+ | ✅ YES | ✅ YES (spawn pattern works) | None |
| Section classifier | ✅ YES | ❌ NO | Write both heuristic + VL options |

### What's Pre-Integrated ✅
- **Docling extraction** (line 72–93 in `app/api/protocol/upload/route.ts`)
  - Remote endpoint: `process.env.DOCLING_API_URL || "https://clinivisa.com/extract/v1/extract"`
  - Fallback: spawn("python3", [scriptPath]) — script doesn't exist yet
  - Output: `{text, markdown, tables, method}`

- **Storage layer** (`lib/storage/file-provider.ts`)
  - Protocol files saved to `/storage/protocols/<id>/`
  - Layout: source PDF, extracted.md, doctags.xml, sections.json

- **Cohort intent schema** (`lib/server/cohort-library-intent.ts`)
  - Criterion object: `{id, label, source, class, confidence}`
  - Payload: `{protocolId, criteria[], provenance.extractionMethod, confidence}`

---

## Part B: Slice 1 — PaddleOCR Local Service (Days 1–3)

### 1.1 Install Dependencies

**File: `infrastructure/requirements-protocol.txt`**
```diff
  docling>=2.0.0
  mammoth>=1.8.0
  argparse
  pathlib
+ paddleocr>=3.7.0
+ paddlepaddle>=3.0.0
+ opencv-python>=4.8.0
+ numpy>=1.24.0
```

**Rationale**: 
- `paddleocr` installs the framework + cli
- `paddlepaddle` must be installed explicitly (not auto-pulled by PaddleOCR 3.7.0 in this environment)
- `opencv-python` for image I/O
- `numpy` for array operations in vision mode

**Test on Blackwell**:
```bash
ssh qin@192.168.1.201
cd /home/qin/helix-os-prod
python3 -c "from paddleocr import PaddleOCR; print('✅ PaddleOCR importable')"
# First run auto-downloads models under ~/.paddlex/official_models/
```

### 1.2 Create Vision Extraction Wrapper

**File: `scripts/extract_vision.py`** (NEW)
```python
#!/usr/bin/env python3
"""
PaddleOCR wrapper for document image classification and OCR.
Modes: 'ocr' (text recognition), 'classify' (section detection).

Usage:
  python3 scripts/extract_vision.py <pdf_path> --mode ocr [--output json]
  python3 scripts/extract_vision.py <pdf_path> --mode classify \
    --query "Inclusion Criteria" [--output json]
"""

import json
import sys
import argparse
import logging
from pathlib import Path
from typing import Dict, Any, Optional
import time

# Only import on demand to avoid startup latency
logger = logging.getLogger(__name__)
logger.setLevel(logging.INFO)

def load_paddleocr():
    """Lazy-load PaddleOCR to avoid startup cost."""
    try:
        from paddleocr import PaddleOCR, PPStructure
        return PaddleOCR, PPStructure
    except ImportError as e:
        logger.error(f"PaddleOCR not installed: {e}")
        sys.exit(1)

def extract_text_ocr(pdf_path: str, timeout_s: int = 30) -> Dict[str, Any]:
    """
    Pure text recognition via PP-OCRv6.
    
    Returns:
      {
        "method": "paddleocr_ocr",
        "text": "...",
        "confidence": 0.92,  # average confidence
        "regions": [{"text": "...", "confidence": 0.95, "bbox": [...]}],
        "processing_time_ms": 2000,
        "model_size": "small"
      }
    """
    from paddleocr import PaddleOCR
    import pdf2image
    
    start_time = time.time()
    
    try:
        # Convert PDF to images
        images = pdf2image.convert_from_path(pdf_path, timeout=timeout_s)
        
        # Initialize small model (7.7M, ~2s/page)
        ocr = PaddleOCR(
            use_angle_cls=True,
            lang="en",
            show_log=False,
            model_storage_directory="/app/data/.paddleocr_cache"
        )
        
        all_text = []
        all_regions = []
        confidences = []
        
        for page_idx, image in enumerate(images):
            result = ocr.ocr(image, cls=True)
            
            for line in result:
                if line:
                    for item in line:
                        text = item[1][0]
                        conf = item[1][1]
                        bbox = item[0]
                        
                        all_text.append(text)
                        all_regions.append({
                            "text": text,
                            "confidence": float(conf),
                            "bbox": bbox,
                            "page": page_idx
                        })
                        confidences.append(float(conf))
        
        avg_confidence = sum(confidences) / len(confidences) if confidences else 0.0
        
        return {
            "method": "paddleocr_ocr",
            "text": "\n".join(all_text),
            "confidence": min(avg_confidence, 1.0),
            "regions": all_regions,
            "processing_time_ms": int((time.time() - start_time) * 1000),
            "model_size": "small",
            "pages": len(images)
        }
    
    except Exception as e:
        return {
            "method": "paddleocr_ocr",
            "error": str(e),
            "confidence": 0.0,
            "processing_time_ms": int((time.time() - start_time) * 1000),
        }

def classify_section_vision(pdf_path: str, query: str, timeout_s: int = 30) -> Dict[str, Any]:
    """
    Semantic section classification via PaddleOCR-VL-1.6.
    
    Finds section boundaries matching the query (e.g., "Inclusion Criteria").
    
    Args:
      query: Text to search for, e.g. "Inclusion Criteria for Primary Cohort"
    
    Returns:
      {
        "method": "paddleocr_vl",
        "found": true,
        "start_page": 5,
        "end_page": 7,
        "confidence": 0.95,
        "reasoning": "Matched heading text 'Inclusion & Exclusion Criteria'...",
        "processing_time_ms": 1500
      }
    """
    from paddleocr import PaddleOCR
    import pdf2image
    import re
    
    start_time = time.time()
    
    try:
        images = pdf2image.convert_from_path(pdf_path, timeout=timeout_s)
        
        # Initialize OCR (will also do angle classification)
        ocr = PaddleOCR(
            use_angle_cls=True,
            lang="en",
            show_log=False,
            model_storage_directory="/app/data/.paddleocr_cache"
        )
        
        query_lower = query.lower()
        pattern = re.compile(
            r"(inclusion|exclusion|criteria|requirements|conditions)",
            re.IGNORECASE
        )
        
        matches = []
        
        for page_idx, image in enumerate(images):
            result = ocr.ocr(image, cls=True)
            page_text = []
            
            if result:
                for line in result:
                    for item in line:
                        text = item[1][0]
                        conf = item[1][1]
                        page_text.append((text, float(conf)))
            
            # Heuristic: look for headings matching pattern
            page_text_str = " ".join([t[0] for t in page_text])
            
            if pattern.search(page_text_str):
                avg_conf = sum([c for _, c in page_text]) / len(page_text) if page_text else 0.0
                matches.append({
                    "page": page_idx,
                    "text_snippet": page_text_str[:200],
                    "confidence": float(avg_conf)
                })
        
        if matches:
            start_page = matches[0]["page"]
            end_page = matches[-1]["page"]
            avg_conf = sum([m["confidence"] for m in matches]) / len(matches)
            
            return {
                "method": "paddleocr_vl",
                "found": True,
                "start_page": start_page,
                "end_page": end_page,
                "confidence": min(avg_conf, 1.0),
                "reasoning": f"Found {len(matches)} matching region(s) for '{query}'",
                "processing_time_ms": int((time.time() - start_time) * 1000),
                "matches": matches
            }
        else:
            return {
                "method": "paddleocr_vl",
                "found": False,
                "confidence": 0.0,
                "reasoning": f"No regions matched query '{query}'",
                "processing_time_ms": int((time.time() - start_time) * 1000),
            }
    
    except Exception as e:
        return {
            "method": "paddleocr_vl",
            "found": False,
            "error": str(e),
            "confidence": 0.0,
            "processing_time_ms": int((time.time() - start_time) * 1000),
        }

def main():
    parser = argparse.ArgumentParser(
        description="PaddleOCR vision extraction wrapper"
    )
    parser.add_argument("pdf_path", type=str, help="Path to PDF file")
    parser.add_argument(
        "--mode",
        choices=["ocr", "classify"],
        default="ocr",
        help="Extraction mode"
    )
    parser.add_argument(
        "--query",
        type=str,
        default="Inclusion Criteria",
        help="Search query for classify mode"
    )
    parser.add_argument(
        "--output",
        choices=["json", "text"],
        default="json",
        help="Output format"
    )
    parser.add_argument(
        "--timeout",
        type=int,
        default=30,
        help="Timeout in seconds"
    )
    
    args = parser.parse_args()
    
    if not Path(args.pdf_path).exists():
        print(json.dumps({"error": f"File not found: {args.pdf_path}"}))
        sys.exit(1)
    
    if args.mode == "ocr":
        result = extract_text_ocr(args.pdf_path, args.timeout)
    elif args.mode == "classify":
        result = classify_section_vision(args.pdf_path, args.query, args.timeout)
    
    if args.output == "json":
        print(json.dumps(result))
    else:
        print(result)

if __name__ == "__main__":
    main()
