# Phase 15 PaddleOCR Implementation Checklist

**Sprint**: June 14–28, 2026 (2 weeks)  
**Team**: 1 Backend Engineer + 1 QA  
**Status**: Ready to Kick Off 🚀

---

## Pre-Implementation (This Week)

### Design Approval Checklist
- [ ] Confirm hybrid heuristic + PaddleOCR-VL classifier approach
- [ ] Confirm single-threaded wrapper for Phase 15 (no async queue yet)
- [ ] Confirm weighted confidence formula: `0.7×docling + 0.3×classifier`
- [ ] Confirm page crop fallback if classifier fails
- [ ] Brief Phases 16–18 on cohort_intent schema changes

### Blackwell Prep Checklist
- [ ] SSH verify: `ssh qin@192.168.1.201`
- [ ] Disk verify: `df -h /app/data/` (need 1GB free)
- [ ] Python verify: `python3 --version` (expect 3.8+, have 3.11+)
- [ ] Network verify: `ping huggingface.co` (model download required)
- [ ] Docling verify: `cd /home/qin/helix-os-prod && python3 -c "import docling"`
- [ ] App status: `docker ps | grep helix` (app running on :8085)

### Test Data Prep Checklist
- [ ] Collect 10 diverse test protocols (3 oncology, 2 cardio, 2 metabolic, 2 rare, 1 malformed)
- [ ] Store in `tests/fixtures/protocols/golden-set/`
- [ ] Manually annotate I/E sections in spreadsheet: {protocol, start_page, end_page, criteria_count}
- [ ] Verify all are PDF format (no DOCX unless documented)

---

## Slice 1: PaddleOCR Local Service (3 days)

### Task 1.1: Update Dependencies
- [ ] Edit `infrastructure/requirements-protocol.txt`
  - Add: `paddleocr>=3.7.0`
  - Add: `paddlepaddle>=3.0.0`
  - Add: `opencv-python>=4.8.0`
  - Add: `pdf2image>=1.16.0` (for PDF→image conversion)
- [ ] Commit: `git add infrastructure/requirements-protocol.txt && git commit -m "feat: add PaddleOCR dependencies for Phase 15 protocol extraction"`

### Task 1.1a: Runtime Bootstrap Status (already completed manually)
- [x] `pip install paddleocr --break-system-packages`
- [x] `pip install paddlepaddle --break-system-packages`
- [x] Resolved runtime error: `Engine 'paddle_static' is unavailable because dependency 'paddlepaddle' is not installed`
- [x] First `predict()` run executed and model assets downloaded
- [x] Verified model cache path: `~/.paddlex/official_models/`

### Task 1.2: Write Python Wrapper
- [ ] Create `scripts/extract_vision.py` (use template from implementation guide)
- [ ] Implement `extract_text_ocr()` function (PP-OCRv6 text recognition)
- [ ] Implement `classify_section_vision()` function (section boundary detection)
- [ ] Add CLI argument parsing (--mode ocr|classify, --query, --output json|text, --timeout)
- [ ] Add error handling for:
  - Missing PDF file
  - Timeout (30s default)
  - PDF parsing failure
  - Model download failure
- [ ] Test locally: `python3 scripts/extract_vision.py tests/fixtures/sample.pdf --mode ocr`
- [ ] Verify JSON output format matches spec
- [ ] Commit: `git add scripts/extract_vision.py && git commit -m "feat(ocr): add PaddleOCR vision extraction wrapper"`

### Task 1.3: Deploy to Blackwell
- [ ] SCP requirements file: `scp infrastructure/requirements-protocol.txt qin@192.168.1.201:~/helix-os-prod/infrastructure/`
- [ ] SCP wrapper script: `scp scripts/extract_vision.py qin@192.168.1.201:~/helix-os-prod/scripts/`
- [ ] SSH into Blackwell:
  ```bash
  ssh qin@192.168.1.201
  cd ~/helix-os-prod
  python3 -m pip install paddleocr paddlepaddle opencv-python pdf2image --upgrade
  ```
- [ ] Wait for model auto-download (first run may take 2–3 min for PP-OCRv6 small model)
- [ ] Verify: `python3 scripts/extract_vision.py tests/fixtures/sample.pdf --mode ocr --output json | head -20`
- [ ] Check cache location: `ls -la ~/.paddlex/official_models/` (models should be there)
- [ ] Restart app container: `docker-compose -f docker-compose.blackwell.yml restart app`

### Task 1.4: Benchmark & Verify
- [ ] Run latency test:
  ```bash
  time python3 scripts/extract_vision.py tests/fixtures/protocols/golden-set/protocol-1.pdf --mode ocr
  # Expect: ~2–4s wall time
  ```
- [ ] Run on 3 test protocols: measure avg, min, max latency
- [ ] Verify JSON output structure:
  ```json
  {
    "method": "paddleocr_ocr",
    "text": "...",
    "confidence": 0.92,
    "regions": [...],
    "processing_time_ms": 2000
  }
  ```
- [ ] Check memory usage (should be <500MB peak)
- [ ] Document in `.planning/phases/SLICE-1-COMPLETION.md`:
  - Latency benchmark results
  - Model size on disk
  - Any issues encountered + resolutions

### Task 1.5: Git Hygiene
- [ ] Create topic branch (optional): `git checkout -b feat/paddleocr-slice-1`
- [ ] All commits follow pattern: `feat(ocr): ...`
- [ ] No debug files committed (no `.pyc`, `__pycache__/`, etc.)
- [ ] Run linter if applicable: `npm run lint:py` (if configured)

**Acceptance Criteria**:
- [ ] `scripts/extract_vision.py` callable via spawn("python3", ...) with JSON output
- [ ] Latency <2s on small model, <500MB peak memory
- [ ] Model caches available in `~/.paddlex/official_models/` on Blackwell
- [ ] No errors on golden set sample protocols

---

## Slice 2: Section Classifier (2 days)

### Task 2.1: Write Heuristic Classifier
- [ ] Create `lib/server/protocol-section-classifier.ts`
- [ ] Implement `classifyViaHeuristic()` function:
  - Parse markdown heading hierarchy
  - Match regex: `/(inclusion|exclusion).*criteria/i`
  - Return: `{found, sections[], overallConfidence, method}`
  - Error handling: malformed markdown, missing page count
- [ ] Implement `attachPageNumbers()` helper (attach page # to each line)
- [ ] Implement `findNextSectionPage()` helper (locate next heading)
- [ ] Test with golden set: expect 80%+ accuracy on born-digital PDFs
- [ ] Commit: `git add lib/server/protocol-section-classifier.ts && git commit -m "feat(classifier): add heuristic section detection for Phase 15"`

### Task 2.2: Write PaddleOCR-VL Fallback
- [ ] Add `classifyViaPaddleOCRVL()` function to same file
- [ ] Implement spawn() call to `scripts/extract_vision.py --mode classify`
- [ ] Add 30s timeout handling
- [ ] Parse JSON response from Python wrapper
- [ ] Convert to `ClassificationResult` interface
- [ ] Error handling: timeout, invalid PDF, no matches
- [ ] Test with scanned PDF sample: expect <2s latency
- [ ] Commit: `git add lib/server/protocol-section-classifier.ts && git commit -m "feat(classifier): add PaddleOCR-VL fallback for scanned documents"`

### Task 2.3: Create Test Harness
- [ ] Create `tests/unit/lib/server/protocol-section-classifier.test.ts`
- [ ] Test heuristic on golden set (10 protocols):
  - [ ] Test 1: Born-digital PDF with standard headings → expect found: true, confidence ≥0.85
  - [ ] Test 2: Scanned PDF → expect found: false or low confidence (heuristic fails)
  - [ ] Test 3: Malformed markdown → expect graceful error handling
  - [ ] Test 4: Missing "Inclusion Criteria" → expect found: false
- [ ] Run test suite: `npm run test lib/server/protocol-section-classifier.test.ts`
- [ ] Target F1 score ≥0.85 on golden set (heuristic only)
- [ ] Document results: `tests/CLASSIFIER-BENCHMARKS.md`
  - Precision, recall, F1 per document type
  - Latency per document
  - Confidence calibration

### Task 2.4: Git Commit
- [ ] Commit test file: `git add tests/unit/lib/server/protocol-section-classifier.test.ts`
- [ ] All tests passing: `npm run test`

**Acceptance Criteria**:
- [ ] `classifyViaHeuristic()` working, ≥85% F1 on golden set born-digital
- [ ] `classifyViaPaddleOCRVL()` callable, <2s latency, ≥90% detection rate on scanned PDFs
- [ ] Test suite passing with documented benchmark results
- [ ] No TypeScript errors: `npm run type-check`

---

## Slice 3: Route Integration (2 days)

### Task 3.1: Update Upload Endpoint
- [ ] Edit `app/api/protocol/upload/route.ts`
- [ ] Import classifiers: `import { classifyViaHeuristic, classifyViaPaddleOCRVL } from "..."`
- [ ] After Docling extraction (line ~93):
  - [ ] Add section classification invocation
  - [ ] Try heuristic first: `const heuristicResult = await classifyViaHeuristic(markdown, pageCount)`
  - [ ] If `heuristicResult.confidence < 0.7`, try VL: `const vlResult = await classifyViaPaddleOCRVL(tempFilePath)`
  - [ ] Use best result: `sectionClassification = vlResult.confidence > heuristicResult.confidence ? vlResult : heuristicResult`
- [ ] Add page crop logic:
  - [ ] If section found, invoke `extractPageRange(protocolId, startPage, endPage)`
  - [ ] Use cropped markdown for cohort intent preview
- [ ] Update cohort intent payload with section metadata
- [ ] Error handling: classifier timeouts, failures → use full text fallback
- [ ] Add logging: `console.log("[Upload] Classifier: ${method}, confidence: ${confidence}")`
- [ ] Commit: `git add app/api/protocol/upload/route.ts && git commit -m "feat(upload): integrate section classifier with fallback routing"`

### Task 3.2: Update Cohort Intent Schema
- [ ] Edit `lib/server/cohort-library-intent.ts`
- [ ] Add `primaryCohortSection` field to `cohortIntentPayloadSchema`:
  ```typescript
  primaryCohortSection: z.object({
    startPage: z.number().min(0),
    endPage: z.number().min(0),
    classificationMethod: z.enum(["heuristic", "vl", "manual"]),
    classificationConfidence: z.number().min(0).max(1),
    classificationTime: z.number().min(0)
  }).optional()
  ```
- [ ] Test schema: create sample payload with/without `primaryCohortSection`
- [ ] Commit: `git add lib/server/cohort-library-intent.ts && git commit -m "feat(schema): add section classification metadata to cohort intent"`

### Task 3.3: Update UI Display
- [ ] Edit `app/evidence-center/cohorts/page.tsx`
- [ ] Find extraction method badge section (~line 422)
- [ ] Add `ExtractionMethodBadge` component that displays:
  - [ ] Extraction method (Docling remote/local, PaddleOCR, Hybrid)
  - [ ] Confidence percentage
  - [ ] I/E page range if available: "I/E: pages 5–7"
- [ ] Test UI on local dev: `npm run dev` → upload protocol → check badge display
- [ ] Commit: `git add app/evidence-center/cohorts/page.tsx && git commit -m "feat(ui): display extraction method + I/E section info in Evidence Center"`

### Task 3.4: Integration Test
- [ ] Create `tests/integration/api/protocol-upload-classifier.test.ts`
- [ ] Test 1: Upload born-digital PDF → expect classifier response in cohort_intent
- [ ] Test 2: Upload scanned PDF → expect heuristic + VL response
- [ ] Test 3: Verify UI displays badge with correct info
- [ ] Run: `npm run test:integration -- protocol-upload-classifier`
- [ ] All passing

**Acceptance Criteria**:
- [ ] Upload route invokes classifier, handles both success + error cases
- [ ] Cohort intent schema includes section metadata
- [ ] UI displays extraction method badge + I/E page range
- [ ] Integration tests passing
- [ ] No TypeScript errors

---

## Slice 4: Evaluation & Tuning (2 days)

### Task 4.1: Latency Benchmark
- [ ] Write benchmark script: `scripts/benchmarks/protocol-extraction-latency.ts`
- [ ] Test on 10 golden set protocols:
  - [ ] Measure: Docling time + heuristic time + VL time (if fallback) + crop time + orchestrator time
  - [ ] Target: <90s median, <120s p95
  - [ ] Baseline (Docling alone): ~39s
  - [ ] Acceptable overhead (classifier): <10s
- [ ] Run 3 times per protocol, average
- [ ] Document: `tests/LATENCY-BENCHMARK.md`
  - Table: protocol, docling_ms, heuristic_ms, vl_ms, crop_ms, total_ms
  - Summary: median, p95, max

### Task 4.2: Confidence Calibration
- [ ] Extract confidence scores from classifier across 10 golden set protocols
- [ ] Compare predicted confidence vs. actual accuracy (F1):
  - Heuristic confidence: should correlate with F1 on born-digital
  - VL confidence: should correlate with F1 on scanned
- [ ] Plot: predicted vs. actual (scatter plot or histogram)
- [ ] Adjust weights if needed: `confidence = a×docling + b×classifier` (solve for a, b)
- [ ] Document: `tests/CONFIDENCE-CALIBRATION.md`

### Task 4.3: Fallback Analysis
- [ ] Run upload flow on all 10 golden set protocols
- [ ] Count how many hit each path:
  - Remote Docling successful: __%
  - Local Docling + heuristic successful: __%
  - Local Docling + VL fallback: __%
  - PaddleOCR OCR fallback: __%
- [ ] Identify which doc types fail each path
- [ ] Document: `tests/FALLBACK-ANALYSIS.md`

### Task 4.4: E2E Test
- [ ] Upload 5 diverse protocols end-to-end:
  - [ ] Protocol 1 (born-digital, oncology): verify cohort_intent.criteria populated
  - [ ] Protocol 2 (born-digital, cardio): verify section metadata present
  - [ ] Protocol 3 (scanned, metabolic): verify VL fallback triggered, results valid
  - [ ] Protocol 4 (malformed): verify graceful degradation, no crash
  - [ ] Protocol 5 (edge case): empty PDF or corrupted file
- [ ] Check UI: badge displayed, I/E pages shown (or "not found" gracefully)
- [ ] Run QA checklist: [see below]

### Task 4.5: QA Checklist

#### Functional Tests
- [ ] Protocol upload endpoint returns 200 on success
- [ ] Classifier runs in background, doesn't block response
- [ ] Cohort intent artifact created with correct schema
- [ ] Page crop successful on detected section
- [ ] Fallback paths all work (remote fail → local, heuristic fail → VL, all fail → full text)

#### Performance Tests
- [ ] Median upload latency <90s
- [ ] P95 latency <120s
- [ ] Memory stable (no leaks after 10 uploads)
- [ ] Classifier timeout (30s) respected, no hangs

#### Error Handling Tests
- [ ] Invalid file type (XLSX) → 400 Bad Request
- [ ] Corrupted PDF → graceful error, no crash
- [ ] Classifier crash → fallback to full text
- [ ] PaddleOCR timeout → fallback to heuristic result
- [ ] Remote Docling timeout → local fallback works

#### PHI Safety Tests
- [ ] No protocol data in logs (except sanitized debug)
- [ ] Temp files cleaned up after processing
- [ ] Model caches in /app/data/, not /tmp
- [ ] No screenshots or data leaked in error messages

#### UI Tests
- [ ] Badge displays on all 10 test protocols
- [ ] "Extraction method" text matches actual method
- [ ] Confidence % in range [0, 100]
- [ ] I/E page numbers sensible (startPage < endPage < totalPages)
- [ ] Badge gracefully omitted if no section found

### Task 4.6: Documentation
- [ ] Update README.md with PaddleOCR setup instructions:
  ```markdown
  ## Phase 15: Protocol Extraction with PaddleOCR
  
  PaddleOCR is installed automatically via `infrastructure/requirements-protocol.txt`.
  First run will download models (~500MB+) to `~/.paddlex/official_models/`.
  
  Verify: `python3 scripts/extract_vision.py <pdf> --mode ocr`
  ```
- [ ] Create `docs/PROTOCOL-EXTRACTION-ARCHITECTURE.md` documenting:
  - Extraction pipeline (Docling → heuristic → VL)
  - Confidence scoring model
  - Section detection algorithm
  - Fallback paths

### Task 4.7: Git Final Commit
- [ ] Commit all benchmark + test data: `git add tests/LATENCY-BENCHMARK.md tests/CONFIDENCE-CALIBRATION.md tests/FALLBACK-ANALYSIS.md docs/`
- [ ] Final commit: `git commit -m "test(phase15): add latency benchmarks, confidence calibration, fallback analysis, QA results"`
- [ ] Push to main or feature branch: `git push origin feat/paddleocr-option-b`

**Acceptance Criteria**:
- [ ] Latency benchmark: <90s median, <120s p95 ✅
- [ ] Confidence scores calibrated ✅
- [ ] Fallback analysis complete ✅
- [ ] All E2E tests passing ✅
- [ ] QA checklist ≥95% pass rate ✅
- [ ] Phase 15 ready for hand-off to Phase 16 ✅

---

## Post-Implementation (Week of June 28)

### Slice 5: Hand-off & Phase 16 Prep
- [ ] Merge feature branch to main (or create PR for review)
- [ ] Deploy to Blackwell staging: test end-to-end
- [ ] Brief Phase 16 team on cohort_intent schema changes
- [ ] Prepare Phase 16 work items:
  - [ ] Use `primaryCohortSection` metadata for criterion extraction
  - [ ] Implement manual section override UI (if classifier fails)
  - [ ] Extend to other section types (Study Design, Safety Endpoints, etc.)

---

## Sign-Off Template

When all slices complete, fill this out:

```markdown
# Phase 15 PaddleOCR Option B: COMPLETE ✅

**Completed By**: [Name]
**Date**: [Date]
**Effort**: [Actual days, vs. 10 estimated]

## Deliverables
- [x] PaddleOCR service running on Blackwell
- [x] Section classifier (heuristic + VL) working ≥85% F1
- [x] Upload route integrated with fallback routing
- [x] Cohort intent schema updated
- [x] UI badges displaying extraction method + confidence
- [x] Latency benchmarks <90s median ✅
- [x] All QA tests passing ✅

## Known Issues / Deferred
- [ ] None

## Phase 16 Pre-Reqs Met
- [x] Cohort intent includes primaryCohortSection metadata
- [x] Criterion extraction can use section boundaries
- [x] UI ready for manual override (Phase 16 scope)

## Signed Off
- Backend: ____________________
- QA: ________________________
```

---

## Useful Commands (Quick Reference)

```bash
# Blackwell access
ssh qin@192.168.1.201
cd ~/helix-os-prod

# Test PaddleOCR locally
python3 scripts/extract_vision.py tests/fixtures/protocols/golden-set/protocol-1.pdf --mode ocr

# Test classifier
npm run test lib/server/protocol-section-classifier.test.ts

# Run latency benchmark
npm run benchmark -- protocol-extraction-latency

# View Blackwell logs
docker-compose -f docker-compose.blackwell.yml logs app -f

# Restart app (if needed)
docker-compose -f docker-compose.blackwell.yml restart app

# Check model cache size
du -sh ~/.paddlex/official_models/

# SCP files to Blackwell
scp local-file qin@192.168.1.201:~/helix-os-prod/path/
```

---

**Ready to begin? → Start Slice 1 Monday morning!** 🚀

Questions? See executive summary or reach out to Harness team.
