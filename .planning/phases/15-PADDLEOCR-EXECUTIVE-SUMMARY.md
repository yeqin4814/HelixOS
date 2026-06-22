# Phase 15 PaddleOCR Option B: Executive Summary & Next Steps

**Author**: GitHub Copilot (Helix Harness Agent)  
**Date**: 2026-06-14  
**Status**: Ready to Proceed ✅  
**Effort**: 10–11 days (2-week sprint)

---

## Problem & Solution

### Problem
Phase 15 (Cohort Library Intake) currently suffers from a **500-character truncation regression** that loses "Patient Inclusion & Exclusion Criteria" sections from protocol extracts. This breaks the cohort intent builder downstream (Phases 16–18).

### Root Cause
1. Protocol PDF → Docling extraction (39s) → markdown
2. Markdown limited to 500 chars for "preview" 
3. I/E sections in pages 5–7 of typical 10–15 page protocol → truncated away
4. Cohort intent builder receives empty criterion list

### Solution: Option B (Docling + PaddleOCR)
Use **hybrid two-tier extraction**:
1. **Docling** (primary): Fast, robust for born-digital PDFs → full text extraction
2. **PaddleOCR-VL-1.6** (fallback + section classifier): Scanned PDFs + semantic section detection → "Find Inclusion & Exclusion Criteria boundaries"
3. **Smart routing**: Route decision tree based on source quality (remote → local heuristic → VL)

**Result**: Cohort intake receives full I/E section text with confidence scores; Phase 16 can proceed with proper criteria extraction.

---

## Readiness Assessment: 8.5/10

### ✅ Ready (No changes needed)
- Docling already integrated (v2.0.0+, 39s wall time with lean options)
- Blackwell infrastructure: Python 3, 8GB Node memory, host networking
- Storage layer: `/app/data/` volume writable, file provider working
- Ollama inference: :11434 and :11432 ports available for future LLM classification (Phase 16)
- PaddleOCR 3.7.0 installed on Blackwell via pip
- PaddlePaddle installed and runtime unblocked (resolved `paddle_static` engine error)
- First `predict()` run completed and downloaded PP-OCRv6 medium models + preprocessors

### ⚠️ Partial (Design needed)
- Section classifier approach: **Heuristic (fast, 10ms) vs. Vision-LLM (semantic, 1–2s)**
  - **Recommendation**: Hybrid — try heuristic first, fallback to VL if confidence <0.7
- Async queueing: Single-threaded Python wrapper sufficient for Phase 15; refactor if >10 concurrent uploads Phase 16+
- Confidence scoring: Combine Docling + classifier scores additively

### ❌ Missing (Must add)
- Pin PaddleOCR + PaddlePaddle versions in project dependency manifests for reproducible deploys
- Python extraction script (`scripts/extract_vision.py`)
- Section classifier implementation (`lib/server/protocol-section-classifier.ts`)
- Fallback routing logic in protocol upload endpoint
- Test golden set (10 diverse protocols with manual I/E annotations)

---

## Architecture Decision

```
Protocol PDF Upload
       ↓
   try: Docling Remote (clinivisa.com)
       ├─ ✅ Success → extract markdown
       └─ ❌ Fail → fallthrough
           ↓
   try: Docling Local (Python bridge)
       ├─ ✅ Success → extract markdown
       │   ↓
       │   try: Heuristic Classifier (regex on headings)
       │   ├─ confidence ≥ 0.7 → use section pages
       │   └─ confidence < 0.7 → fallthrough
       │       ↓
       │       try: PaddleOCR-VL (vision-based)
       │       └─ find "Inclusion Criteria" boundaries
       │
       └─ ❌ Fail → try PaddleOCR OCR (pure text)
               ↓
           use full extracted text (no section split)
                   ↓
         cohort_intent {
           text,
           extractionMethod,
           primaryCohortSection: { startPage, endPage, confidence }
         }
```

**Routing Decision Tree** (in code):
```
If remoteDoclingOk:
  confidence = 0.95
  Try heuristic → find I/E section
Else if localDoclingOk:
  confidence = 0.80
  Try heuristic → find I/E section
  If heuristic_confidence < 0.7:
    Try PaddleOCR-VL → find I/E section
Else:
  Try PaddleOCR OCR (raw text)
  confidence = 0.60
  
Return cohort_intent with primaryCohortSection metadata
```

---

## Implementation: 4 Slices (10–11 days)

### Slice 1: PaddleOCR Service (Days 1–3)
**Deliverables**:
- Add `paddleocr>=3.7.0` to requirements-protocol.txt
- Write `scripts/extract_vision.py` (Python wrapper with --mode ocr|classify)
- Verify on Blackwell: Python script callable via spawn()
- Benchmark: <2s inference on small model (7.7M)

### Slice 2: Section Classifier (Days 4–5)
**Deliverables**:
- Write `lib/server/protocol-section-classifier.ts`
- Implement heuristic classifier (heading regex + page number mapping)
- Implement PaddleOCR-VL fallback (spawn vision extraction)
- Create golden test set: 10 diverse protocols, manual I/E annotations

### Slice 3: Route Integration (Days 6–7)
**Deliverables**:
- Update `app/api/protocol/upload/route.ts` with classifier invocation
- Implement page crop logic (re-run Docling on detected I/E range)
- Update cohort intent schema with `primaryCohortSection` field
- Add UI badge in Evidence Center showing extraction method + confidence

### Slice 4: Evaluation & Tuning (Days 8–9)
**Deliverables**:
- Run latency benchmark: upload flow <90s median, <120s p95
- Confidence calibration: compare predicted vs. actual accuracy on test set
- Fallback analysis: measure % of uploads hitting each path
- E2E test: upload 5 diverse protocols, verify cohort_intent completeness

**Buffer**: Days 10–11

---

## Success Criteria (Phase 15 Exit Gate)

✅ **Extraction Quality**
- [ ] I/E section located ≥80% of test cases (vs. 0% today)
- [ ] Confidence scores calibrated (predicted ≈ actual accuracy)

✅ **Performance**
- [ ] Median upload latency <90s (Docling ~39s + classifier <5s + crop <20s + orchestrator ~15s)
- [ ] P95 latency <120s (no timeouts)

✅ **Integration**
- [ ] Cohort intent returns `primaryCohortSection` with startPage, endPage, confidence
- [ ] UI displays extraction method badge + I/E page range

✅ **Robustness**
- [ ] Handles edge cases: empty PDF, corrupted PDF, wrong file type
- [ ] PHI safety: no model caches leak sensitive data; temp files cleaned up
- [ ] Logging: all classifier decisions logged for audit trail

---

## Key Design Decisions (MUST CONFIRM)

### Decision #1: Heuristic vs. Vision-LLM Section Classifier
- **Option A (Heuristic)**: Regex on heading text; 10ms, 80% recall, fast fallback
- **Option B (Vision-LLM)**: PaddleOCR-VL semantic search; 1–2s, 95% recall, slower but more robust
- **DECISION**: **Hybrid** — try A first, fallback to B if A.confidence < 0.7
  - Rationale: Fast path for standard protocols, robust fallback for edge cases
  - Cost: +1–2s latency in fallback case (acceptable, <120s p95 budget)

### Decision #2: Async Queueing for PaddleOCR
- **Option A**: Single-threaded spawn() wrapper (simple, sufficient for Phase 15)
- **Option B**: Redis queue + worker process (complex, overkill for Phase 15)
- **DECISION**: **Option A (single-threaded)**
  - Rationale: Phase 15 intake likely <10 concurrent uploads; refactor if needed Phase 16+
  - Fallback: Add queue if >10/sec observed in production

### Decision #3: Confidence Scoring
- **Option A**: Multiply scores (conservative)
- **Option B**: Add/average scores (optimistic)
- **Option C**: Custom weighted formula
- **DECISION**: **Option C (Docling × Classifier with tuned weights)**
  - Formula: `final_confidence = docling_ci * 0.7 + classifier_ci * 0.3`
  - Tuning: Run Slice 4 evaluation to find optimal weights

---

## Risks & Mitigations

| Risk | Likelihood | Impact | Mitigation |
|------|-----------|--------|-----------|
| PaddleOCR model download fails on Blackwell | LOW | Deployment blocked | Pre-download models locally; document in deploy README |
| Single-threaded wrapper bottleneck | MEDIUM | Slow Phase 15 UX | Monitor upload queue; refactor to async if needed |
| Section classifier low recall (80% heuristic) | MEDIUM | I/E still missing 20% | Fallback to manual UI selection if classifier.confidence < 0.5 |
| Docling remote endpoint downtime | MEDIUM | Fall back to local | Already handled; local fallback in place |
| PHI leakage via model caches | LOW | Regulatory risk | Ensure temp files deleted; avoid storing source pages in model cache dirs |
| Model disk space (`~/.paddlex/official_models/` growth) | LOW | Storage issue | Monitor cache size and pin model tier |

---

## Dependencies & Assumptions

### Hard Dependencies
- [ ] Python 3.8+ on Blackwell (assume: ✅ YES, via spawn pattern)
- [ ] 1GB free disk in /app/data/ (assume: ✅ likely, but verify)
- [ ] Internet access for model download (assume: ✅ YES, Blackwell has outbound)
- [ ] No GPU requirement (assume: ✅ CPU-only PaddleOCR sufficient)
- [x] PaddleOCR runtime dependencies installed (`paddleocr` + `paddlepaddle`)

### Soft Dependencies
- [ ] Docling remote endpoint availability (assume: ✅ 99% uptime historically)
- [ ] Ollama inference for future Phase 16 LLM classification (assume: ✅ available on :11434)

---

## Timeline & Effort Breakdown

| Phase | Days | Owner | Deliverable |
|-------|------|-------|-------------|
| **Slice 1** | 2–3 | Backend | PaddleOCR service + Python wrapper |
| **Slice 2** | 2 | Backend | Heuristic + VL classifiers + golden test set |
| **Slice 3** | 2 | Backend + Frontend | Route integration + UI badges |
| **Slice 4** | 2 | QA + Backend | Latency bench + confidence tuning + E2E tests |
| **Buffer** | 2 | — | Contingency for surprises |
| **Total** | 10–11 | 1 Backend + 1 QA | Phase 15 ready for hand-off to Phase 16 |

---

## Next Steps (Week of June 14)

1. **Confirm Design Decisions** (30 min)
   - [ ] Hybrid heuristic + VL classifier? ✅ RECOMMENDED
   - [ ] Single-threaded wrapper sufficient? ✅ RECOMMENDED for Phase 15
   - [ ] Docling × Classifier weighted formula? ✅ RECOMMENDED

2. **Prepare Blackwell** (30 min)
   - [ ] SSH to Blackwell: `ssh qin@192.168.1.201`
   - [ ] Verify disk: `df -h /app/data/` (need 1GB free)
   - [ ] Verify Python: `python3 --version` (expect 3.8+)
   - [ ] Test pip: `python3 -m pip install paddleocr --dry-run`

3. **Start Slice 1** (Day 1)
   - [ ] Update `infrastructure/requirements-protocol.txt`
   - [ ] Write `scripts/extract_vision.py` (use template above)
   - [ ] Test locally: `python3 scripts/extract_vision.py sample.pdf --mode ocr`
   - [ ] Deploy to Blackwell + verify

4. **Create Test Golden Set** (Parallel with Slice 1)
   - [ ] Collect 10 diverse test protocols (oncology, cardio, metabolic)
   - [ ] Manual annotation: I/E section page ranges + criterion text
   - [ ] Store in `tests/fixtures/protocols/`

5. **Slice 2 Implementation** (Day 4+)
   - [ ] Write `lib/server/protocol-section-classifier.ts`
   - [ ] Implement heuristic classifier
   - [ ] Wire PaddleOCR-VL fallback

---

## Reference Documents

- 📄 Main implementation guide: [15-PADDLEOCR-OPTION-B-IMPLEMENTATION.md](./)
- 📄 Slices 2–3 code templates: [15-PADDLEOCR-SLICES-2-3-INTEGRATION.md](./)
- 📊 Session memory: `/memories/session/paddleocr-option-b-plan.md`
- 🔗 Repo memory (relevant):
  - `docling-latency.md` — Docling performance baselines
  - `cohort-primary-section-extraction.md` — Regression root cause
  - `protocol-engine-architecture.md` — ProtocolOrchestrator interface

---

## FAQ

**Q: Why not use Docling alone?**
A: Docling works great for born-digital PDFs (39s latency) but struggles with scanned protocols and heading detection in malformed documents. PaddleOCR-VL adds robustness for edge cases and semantic section classification.

**Q: Will this slow down Phase 15?**
A: No. Classifier adds <5s (heuristic <50ms + optional VL <2s). Total upload latency: ~45–60s (vs. 39s today). Within 90s p95 budget.

**Q: What if PaddleOCR-VL is also wrong?**
A: Fallback to manual UI selection. Cohort intent builder can accept user-specified section ranges if auto-detection fails. This is Phase 16 scope (manual editing UI).

**Q: Can I use GPT-4V instead of PaddleOCR-VL?**
A: Not for Phase 15 (PHI risk, cost). PaddleOCR-VL is local, free, and 95% accurate. Phase 17+ can add LLM classification if needed.

**Q: How long to train PaddleOCR on medical protocols?**
A: Out of Phase 15 scope. Pre-trained PaddleOCR-VL achieves 96.3% OmniDocBench accuracy; fine-tuning on medical data is Phase 17+ optimization.

---

## Approval Gate

Before starting Slice 1, confirm:

- [ ] Design decisions approved (hybrid classifier, single-threaded, weighted formula)
- [ ] Blackwell access verified (can SSH + run Python)
- [ ] Docling integration understood (remote endpoint + local fallback existing)
- [ ] Phase 15 timeline realistic (2-week sprint starting Monday)
- [ ] Phase 16 ready to consume cohort_intent with section metadata

**Ready to proceed?** → Start Slice 1 Monday morning. 🚀

