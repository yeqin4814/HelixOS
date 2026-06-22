# Slice 2 & 3: Section Classifier & Route Integration

## Slice 2: Heading Detection Classifier

### Option A: Heuristic Classifier (RECOMMENDED for Phase 15)

**File: `lib/server/protocol-section-classifier.ts`** (NEW)

```typescript
import { readFileSync } from "fs";

export interface SectionMatch {
  type: "inclusion" | "exclusion";
  startPage: number;
  endPage: number;
  confidence: number; // 0-1
  method: "heuristic" | "vl";
  reasoning: string;
}

export interface ClassificationResult {
  found: boolean;
  sections: SectionMatch[];
  overallConfidence: number;
  method: string;
  processingTimeMs: number;
}

const SECTION_PATTERNS = [
  // Inclusion Criteria
  /patient\s+inclusion\s*&\s*exclusion\s+criteria\s+for\s+primary\s+cohort/i,
  /inclusion\s+(&|and)\s+exclusion\s+criteria\s+for\s+primary\s+cohort/i,
  /^inclusion\s+criteria/im,
  /study\s+population.*inclusion\s+criteria/is,
  
  // Exclusion Criteria (separate)
  /^exclusion\s+criteria/im,
  /major\s+exclusion\s+criteria/i,
];

/**
 * Heuristic classifier: Parse extracted markdown + heading structure
 * to locate inclusion/exclusion sections.
 *
 * Input: Docling-extracted markdown with heading levels
 * Output: {found, sections, confidence, method}
 *
 * Works well when:
 * - Born-digital PDFs (standard heading hierarchy)
 * - English-language protocols
 * - Conventional section naming
 *
 * Fails when:
 * - Scanned PDFs without OCR
 * - Non-standard section headers
 * - Merged I&E sections with bullets only
 */
export async function classifyViaHeuristic(
  markdownContent: string,
  pageCount: number,
  doclingMetadata?: { sections?: Array<{ title: string; startPage: number; endPage: number }> }
): Promise<ClassificationResult> {
  const startTime = performance.now();

  try {
    const lines = markdownContent.split("\n");
    const sections: SectionMatch[] = [];
    const lines_with_pages = attachPageNumbers(lines, pageCount);

    // Search for inclusion & exclusion section headers
    for (let i = 0; i < lines_with_pages.length; i++) {
      const { text, pageNumber } = lines_with_pages[i];
      const textLower = text.toLowerCase();

      // Check for inclusion criteria header
      if (/^#+\s*(inclusion|patient\s+inclusion)/i.test(text)) {
        const startPage = pageNumber;
        const endPage = findNextSectionPage(lines_with_pages, i, pageCount);
        sections.push({
          type: "inclusion",
          startPage,
          endPage,
          confidence: 0.9, // High confidence for explicit heading
          method: "heuristic",
          reasoning: `Found heading: "${text.substring(0, 50)}"`,
        });
      }

      // Check for exclusion criteria header
      if (/^#+\s*(exclusion|patient\s+exclusion)/i.test(text)) {
        const startPage = pageNumber;
        const endPage = findNextSectionPage(lines_with_pages, i, pageCount);
        sections.push({
          type: "exclusion",
          startPage,
          endPage,
          confidence: 0.9,
          method: "heuristic",
          reasoning: `Found heading: "${text.substring(0, 50)}"`,
        });
      }
    }

    const overallConfidence = sections.length > 0 ? 0.85 : 0.0;

    return {
      found: sections.length > 0,
      sections,
      overallConfidence,
      method: "heuristic",
      processingTimeMs: Math.round(performance.now() - startTime),
    };
  } catch (error) {
    return {
      found: false,
      sections: [],
      overallConfidence: 0.0,
      method: "heuristic_error",
      processingTimeMs: Math.round(performance.now() - startTime),
    };
  }
}

/**
 * Fallback: PaddleOCR-VL for semantic section detection.
 * Used when heuristic confidence < 0.7 or document is scanned.
 */
export async function classifyViaPaddleOCRVL(
  pdfPath: string,
  query: string = "Inclusion Criteria for Primary Cohort"
): Promise<ClassificationResult> {
  const startTime = performance.now();

  try {
    // Spawn the Python wrapper
    const { spawn } = await import("child_process");
    const result = await new Promise<ClassificationResult>((resolve, reject) => {
      let stdout = "";
      let stderr = "";

      const proc = spawn("python3", [
        "scripts/extract_vision.py",
        pdfPath,
        "--mode",
        "classify",
        "--query",
        query,
        "--output",
        "json",
      ]);

      const timeout = setTimeout(() => {
        proc.kill();
        reject(new Error("PaddleOCR-VL timed out after 30s"));
      }, 30000);

      proc.stdout.on("data", (data) => {
        stdout += data.toString();
      });

      proc.stderr.on("data", (data) => {
        stderr += data.toString();
      });

      proc.on("close", (code) => {
        clearTimeout(timeout);
        if (code === 0) {
          try {
            const parsed = JSON.parse(stdout);
            if (parsed.found) {
              resolve({
                found: true,
                sections: [
                  {
                    type: "inclusion",
                    startPage: parsed.start_page,
                    endPage: parsed.end_page,
                    confidence: parsed.confidence,
                    method: "vl",
                    reasoning: parsed.reasoning,
                  },
                ],
                overallConfidence: parsed.confidence,
                method: "paddleocr_vl",
                processingTimeMs: parsed.processing_time_ms,
              });
            } else {
              resolve({
                found: false,
                sections: [],
                overallConfidence: 0.0,
                method: "paddleocr_vl",
                processingTimeMs: parsed.processing_time_ms,
              });
            }
          } catch (e) {
            reject(new Error(`Failed to parse PaddleOCR output: ${e}`));
          }
        } else {
          reject(new Error(`Python extraction failed (${code}): ${stderr}`));
        }
      });
    });

    return result;
  } catch (error: any) {
    console.error("[Protocol Classifier] PaddleOCR-VL error:", error.message);
    return {
      found: false,
      sections: [],
      overallConfidence: 0.0,
      method: "paddleocr_vl_error",
      processingTimeMs: Math.round(performance.now() - startTime),
    };
  }
}

// Helper: Attach page numbers to lines using simple heuristic
function attachPageNumbers(
  lines: string[],
  totalPages: number
): Array<{ text: string; pageNumber: number }> {
  const linesPerPage = Math.ceil(lines.length / Math.max(totalPages, 1));
  return lines.map((text, idx) => ({
    text,
    pageNumber: Math.min(Math.floor(idx / linesPerPage), totalPages - 1),
  }));
}

// Helper: Find the page where the next section starts
function findNextSectionPage(
  lines_with_pages: Array<{ text: string; pageNumber: number }>,
  currentIdx: number,
  totalPages: number
): number {
  // Look ahead for the next heading (or end of document)
  for (let i = currentIdx + 1; i < lines_with_pages.length; i++) {
    if (/^#+\s/.test(lines_with_pages[i].text)) {
      return lines_with_pages[i].pageNumber;
    }
  }
  return totalPages - 1;
}
```

---

## Slice 3: Protocol Upload Route Integration

### Updated Upload Route with Fallback Logic

Feature flags now used for safe rollout in `app/api/protocol/upload/route.ts`:

- `PADDLEOCR_PROTOCOL_FALLBACK_ENABLED=true`
  - Enables local OCR fallback via `scripts/extract_vision.py --mode ocr` for `.pdf` files when remote Docling fails.
- `PADDLEOCR_PROTOCOL_CLASSIFY_ENABLED=true`
  - Enables best-effort section classification via `scripts/extract_vision.py --mode classify` and includes `section_classification` in API response.

When either flag is false, existing behavior is preserved.

**File: `app/api/protocol/upload/route.ts`** (MODIFIED)

Key changes:
1. Add classifier invocation after Docling extraction
2. Route decision tree: remote Docling → heuristic classifier → PaddleOCR-VL fallback
3. Page crop request for I/E section extraction
4. Return enriched cohort_intent with section metadata

```typescript
// At the top, add imports:
import {
  classifyViaHeuristic,
  classifyViaPaddleOCRVL,
  SectionMatch,
  ClassificationResult,
} from "@/lib/server/protocol-section-classifier";

// Inside POST function, after Docling extraction succeeds:

// 5. CLASSIFIER: Detect "Inclusion Criteria" section
console.log(`[Protocol Upload API] Running section classifier...`);

let sectionClassification: ClassificationResult | null = null;

// Try heuristic first (fast, 10–50ms)
if (text && markdown) {
  sectionClassification = await classifyViaHeuristic(markdown, pageCount || 10);
  
  // If heuristic low confidence, try PaddleOCR-VL (slow, 1–2s)
  if (
    sectionClassification.overallConfidence < 0.7 &&
    tempFilePath
  ) {
    console.log(
      `[Protocol Upload API] Heuristic confidence ${sectionClassification.overallConfidence.toFixed(2)} < 0.7. Trying PaddleOCR-VL...`
    );
    const vlResult = await classifyViaPaddleOCRVL(tempFilePath);
    if (vlResult.found && vlResult.overallConfidence > sectionClassification.overallConfidence) {
      sectionClassification = vlResult;
    }
  }
}

// 6. PAGE CROP: Extract I/E section via Docling
let croppedText = text; // fallback to full text
if (sectionClassification?.found && sectionClassification.sections.length > 0) {
  const primarySection = sectionClassification.sections[0];
  console.log(
    `[Protocol Upload API] Extracting pages ${primarySection.startPage}–${primarySection.endPage}...`
  );
  
  // Re-run Docling on cropped page range
  try {
    const cropResult = await extractPageRange(
      protocolId,
      primarySection.startPage,
      primarySection.endPage
    );
    if (cropResult.success) {
      croppedText = cropResult.markdown;
    }
  } catch (cropError: any) {
    console.warn(
      "[Protocol Upload API] Page crop failed, using full text:",
      cropError.message
    );
  }
}

// 7. BUILD ENRICHED COHORT INTENT
const enrichedCohortIntentPayload = buildCohortIntentPayload({
  protocolId,
  protocolTitle: state.title || file.name,
  description: state.description,
  pico: state.pico || null,
  tasks,
  extractionMethod: method,
  sourceFileName: file.name,
  sourcePreview: croppedText || text, // Use cropped I/E section if available
  // NEW: Add section classification data
  primaryCohortSection: sectionClassification?.found
    ? {
        startPage: sectionClassification.sections[0].startPage,
        endPage: sectionClassification.sections[0].endPage,
        classificationMethod: sectionClassification.method,
        classificationConfidence: sectionClassification.overallConfidence,
        classificationTime: sectionClassification.processingTimeMs,
      }
    : null,
});

// ... rest of function (orchestrator, artifact upsert, etc.)
```

---

## Updated Cohort Intent Schema

**File: `lib/server/cohort-library-intent.ts`** (ADD to schema)

```typescript
const cohortIntentPayloadSchema = z.object({
  // ... existing fields ...
  
  // NEW: Section detection metadata
  primaryCohortSection: z
    .object({
      startPage: z.number().min(0),
      endPage: z.number().min(0),
      classificationMethod: z.enum(["heuristic", "vl", "manual"]),
      classificationConfidence: z.number().min(0).max(1),
      classificationTime: z.number().min(0),
    })
    .optional(),
});
```

---

## UI Integration (Evidence Center Cohorts)

**File: `app/evidence-center/cohorts/page.tsx`** (ADD display logic)

```typescript
// Show extraction method + section classification info
const ExtractionMethodBadge = ({ method, confidence, sectionInfo }) => {
  const methodLabel = {
    docling_remote: "Remote Docling",
    docling_local: "Local Docling",
    paddleocr_vl: "PaddleOCR-VL",
    hybrid: "Hybrid (Docling + PaddleOCR)",
  }[method] || "Unknown";

  return (
    <div className="flex items-center gap-2">
      <Badge variant="outline">{methodLabel}</Badge>
      {confidence && (
        <span className="text-xs text-gray-500">
          {Math.round(confidence * 100)}% confidence
        </span>
      )}
      {sectionInfo && (
        <span className="text-xs text-blue-600">
          I/E: pages {sectionInfo.startPage}–{sectionInfo.endPage}
        </span>
      )}
    </div>
  );
};
```

---

## Testing Slice 2–3

Create `tests/unit/lib/server/protocol-section-classifier.test.ts`:

```typescript
import { describe, it, expect } from "vitest";
import {
  classifyViaHeuristic,
  classifyViaPaddleOCRVL,
} from "@/lib/server/protocol-section-classifier";

describe("Protocol Section Classifier", () => {
  it("should find inclusion criteria heading via heuristic", async () => {
    const markdown = `
# Study Design

## Inclusion Criteria for Primary Cohort

- Age ≥18 years
- Diagnosed with Type 2 Diabetes

## Exclusion Criteria

- Pregnant
- Severe renal disease
    `.trim();

    const result = await classifyViaHeuristic(markdown, 5);
    expect(result.found).toBe(true);
    expect(result.sections.length).toBeGreaterThan(0);
    expect(result.sections[0].type).toBe("inclusion");
    expect(result.overallConfidence).toBeGreaterThan(0.8);
  });

  it("should handle scanned PDFs with low heuristic confidence", async () => {
    // This test would require a real scanned PDF
    // For now, test the fallback logic
    const result = await classifyViaHeuristic("...poorly formatted text...", 10);
    expect(result.found).toBe(false);
  });
});
```

---

## Slice 4: Acceptance Criteria

- [ ] Heuristic classifier finds I/E headings in 10/10 born-digital test protocols
- [ ] PaddleOCR-VL finds boundaries in 8/10 scanned test protocols
- [ ] Latency: heuristic <50ms, PaddleOCR-VL <2s per PDF
- [ ] Upload flow returns `sectionInfo` with `startPage`, `endPage`, `confidence` ≥80% of time
- [ ] UI displays extraction method badge + I/E page range
- [ ] No crashes on edge cases (empty PDF, corrupted PDF, wrong file type)

