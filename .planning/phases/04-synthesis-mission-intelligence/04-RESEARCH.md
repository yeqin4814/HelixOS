# Phase 4: Synthesis Mission Intelligence (Validation) - Research

**Researched:** 2026-05-02
**Domain:** AI-driven wiki section validation, citation traceability, semantic overlap detection
**Confidence:** HIGH

## Summary

Phase 4 extends the existing synthesis pipeline with validation, citation traceability, and confidence scoring. The infrastructure is largely in place: WikiSection type exists in the domain, the SQLite schema has a `research_wiki_sections` table, and embeddings support is already available via the `EmbeddingBroker` class. The primary work involves:

1. **Schema migration** — Add `verificationStatus` and `verificationHistory` (JSON) columns to `research_wiki_sections` table
2. **Embedding persistence** — Compute and store embeddings for findings and wiki sections; implement cosine similarity search
3. **Reference Panel UI** — Add a collapsible right-side rail to WikiSurface.tsx; parse `[ID: xxx]` markers in markdown via custom ReactMarkdown renderer
4. **Verification refinement loop** — New server action to run semantic overlap detection pre-synthesis and post-synthesis verification with user override UI
5. **Migration system** — Use the existing `Migrator` class to version-bump the schema

**Primary recommendation:** Follow the existing patterns in `synthesis-agent-actions.ts` and `sql-notebook-repository.ts`. The embedding broker and cosine similarity functions are ready; focus is on orchestration and UI integration.

## Architectural Responsibility Map

| Capability | Primary Tier | Secondary Tier | Rationale |
|------------|-------------|----------------|-----------|
| Embedding computation + storage | Backend (API) | — | Expensive computation; must happen server-side on wiki section save |
| Semantic similarity search | Backend (API) | — | Vector operations; called during synthesis refinement |
| Citation anchor parsing | Frontend (Browser) | — | Markdown rendering; client-side react-markdown custom component |
| Reference Panel rendering | Frontend (Browser) | — | DOM manipulation; lazy-loads from SQLite when user opens |
| Verification status UI badges | Frontend (Browser) | — | Display layer; reads WikiSection.verificationStatus from API |
| Verification history persistence | Backend (Database) | — | SQL writes; Migrator applies schema changes |
| Scout refinement orchestration | Backend (Server Action) | — | Calls LLM for verification; updates DB with results |

## Current WikiSection Schema

### TypeScript Type (from `packages/core/domain/src/research/entities.ts`)

```typescript
export interface WikiSection {
    id: string
    title: string
    content: string
    sourceIds: string[]  // MUST be non-empty per D-06
    agentId?: string
    updatedAt: Date
    sectionType?: 'SUMMARY' | 'PROFILE' | 'SOP' | 'INSIGHT'
    confidenceScore?: number  // 0-1 or 0-100 (normalize on save)
    uncertaintyNotes?: string
    reasoning?: string
    notebookId?: string
    metadata?: {
        confidence: number
        lastUpdated: string
        sourcesCount: number
    }
    linkedSectionIds?: string[]
}
```

**Missing from type for Phase 4:**
- `verificationStatus` — 'PENDING' | 'VERIFIED' | 'DISPUTED' | 'OVERRIDE'
- `verificationHistory` — `Array<{ timestamp: Date, decision: string, reasoning: string, userId?: string }>`
- `createdAt` — only `updatedAt` exists

### SQLite Table (from `packages/core/db/src/bootstrap.ts` line 79)

```sql
CREATE TABLE IF NOT EXISTS research_wiki_sections (
    id TEXT PRIMARY KEY,
    notebook_id TEXT NOT NULL,
    title TEXT NOT NULL,
    content TEXT NOT NULL,
    source_ids TEXT,                  -- JSON array stored as string
    agent_id TEXT,
    synthesis_type TEXT DEFAULT 'SUMMARY',
    confidence_score REAL DEFAULT 1.0,
    uncertainty_notes TEXT,
    reasoning TEXT,
    updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
    FOREIGN KEY (notebook_id) REFERENCES research_notebooks(id) ON DELETE CASCADE
)
```

**Missing from table:**
- `verification_status TEXT DEFAULT 'PENDING'` 
- `verification_history TEXT` (JSON)
- `created_at TEXT` (only `updated_at` exists)
- `embedding_vector BLOB` (for storing computed embeddings, or separate table)

### Current SQLite Repository Implementation

Location: [packages/core/db/src/repositories/sql-notebook-repository.ts](packages/core/db/src/repositories/sql-notebook-repository.ts#L255)

The `updateWikiSection()` method uses `INSERT ... ON CONFLICT(id) DO UPDATE` pattern. The method already handles all current fields. **Action: Extend this method to populate new verification fields on insert; add `verificationStatus` type to mapWikiSection().**

## Embedding Strategy

### Existing Infrastructure [VERIFIED: codebase inspection]

**Location:** `lib/vectors/embeddings.ts`

The project has a ready-to-use `EmbeddingBroker` class with:

```typescript
export class EmbeddingBroker {
    static async generate(text: string): Promise<number[]>  // Single embedding
    static async generateBatch(texts: string[]): Promise<number[][]>  // Batch
    static cosineSimilarity(v1: number[], v2: number[]): number  // Similarity
}
```

**Model selection:** Via `getEmbeddingModel()` in `packages/core/agents/src/voltagent-config.ts`:
- **OpenAI:** `text-embedding-3-small` (default) — 1536 dims
- **Google Gemini:** `text-embedding-004` — 768 dims
- **Ollama (Clinivisa):** `nomic-embed-text:latest` (default) — configurable

**Configuration:**
```bash
OLLAMA_EMBEDDING_MODEL=nomic-embed-text:latest
OPENAI_EMBEDDING_MODEL=text-embedding-3-small
```

### Embed-Once Pattern [RECOMMENDED]

Per D-14, compute embeddings once on section creation/update and reuse for all similarity searches:

1. When `updateWikiSection()` saves a section → compute embedding of `content`
2. Store embedding in a new `research_wiki_embeddings` table (normalized):
   ```sql
   CREATE TABLE research_wiki_embeddings (
       id TEXT PRIMARY KEY,
       wiki_section_id TEXT NOT NULL UNIQUE,
       section_type TEXT,  -- 'FINDING' | 'WIKI_SECTION'
       embedding BLOB,     -- Better-sqlite3 can store binary
       created_at TEXT,
       FOREIGN KEY (wiki_section_id) REFERENCES research_wiki_sections(id)
   )
   ```
3. Pre-synthesis overlap check: fetch embeddings for all existing sections → compute cosine similarity with new section's embedding
4. Post-synthesis verification: same process for disputed findings

### Cosine Similarity Calculation [READY]

`EmbeddingBroker.cosineSimilarity()` handles this. Threshold: **0.8** (D-15, D-23 unified constant).

**Integration point:** New `detectSemanticOverlap()` server action in `lib/actions/research/synthesis-verification-actions.ts`.

## Reference Panel Implementation

### UI Structure

**Current:** WikiSurface.tsx (line 1) renders a vertical list of WikiSectionCard components.

**Change:** Add a `<ReferencePanel />` sibling component that:
1. Mounts in the layout (likely as a collapsible right rail using Tailwind's `w-80` or similar)
2. Stays fixed or sticky for the Synthesize tab
3. Lazy-loads finding records from SQLite when opened (per D-04)
4. Shows finding title + link to raw ingestion record (per D-03)

### [ID: xxx] Anchor Parsing [VERIFIED]

**Current ReactMarkdown usage:** WikiSectionCard.tsx already has custom renderers for `code` blocks (Mermaid support at line 157).

**Pattern to follow:**
```typescript
<ReactMarkdown components={{
  // Custom paragraph renderer to intercept [ID: xxx] markers
  p({ children }: any) {
    return <p>{children.map(renderCitationMarker)}</p>
  }
}}>
  {section.content}
</ReactMarkdown>

function renderCitationMarker(node: any) {
  // Detect [ID: xxx] in text nodes
  // Convert to <button onclick={openRefPanel}>[ID: xxx]</button>
}
```

### Data Flow

```
WikiSectionCard renders markdown content
  → Custom ReactMarkdown p/text renderer
    → Detects [ID: xxx] marker
      → <CitationBadge id="xxx" onClick={() => openRefPanel()} />
        → Triggers Zustand store to append finding to Reference Panel
          → ReferencePanel.tsx lazy-loads FindingCard + ingestion record
            → Displays: title + extraction text + page range (if available)
```

### FindingCard Schema

Location: `packages/core/domain/src/research/entities.ts` line 32

```typescript
export interface FindingCard {
    id: string
    type: 'publication' | 'clinical_trial' | 'patent' | 'grant' | 'dataset'
    title: string
    findings: string  // ← Use this as summary snippet per D-05
    source: string
    year?: number
    url?: string
    // ... other fields
}
```

**Action:** The `findings` field already contains the text suitable for Reference Panel display. No schema changes needed.

## Confidence Score Display [VERIFIED IN-PLACE]

### Current Implementation

**Location:** `components/features/research-notebook/synthesis/WikiSectionCard.tsx` line 50

The card already renders confidence score:
```typescript
{section.confidenceScore !== undefined && (
  <div className="flex items-center gap-2">
    <div className="w-16 h-1 rounded-full bg-muted/20 overflow-hidden">
      <div 
        className={`h-full transition-all ${
          section.confidenceScore > 80 ? 'bg-emerald-500' : 
          section.confidenceScore > 50 ? 'bg-amber-500' : 'bg-rose-500'
        }`}
        style={{ width: `${section.confidenceScore}%` }}
      />
    </div>
    <span className={/* color mapping */}>
      {section.confidenceScore}% CONFIDENCE
    </span>
  </div>
)}
```

**Mapping matches D-09 thresholds:**
- High ≥ 80 → emerald (green)
- Medium 50–79 → amber (yellow)
- Low < 50 → rose (red)

**Status:** ✓ No changes needed. Thresholds already match spec.

## Verification Refinement Loop (Post-Synthesis)

### Flow (D-12 through D-19)

1. **Trigger:** `updateWikiSection()` called → new section saved
2. **Run verification:** `runVerificationRefinement(notebookId, sectionId)` server action:
   - Fetch section + embedding
   - Query all existing sections with embeddings
   - Compute cosine similarity for each
   - If similarity > 0.8: mark as `Disputed` + store reasoning from LLM
   - Re-calculate confidenceScore using post-verification logic
   - Store verification decision in `verification_history` (JSON)
3. **UI response:** WikiSectionCard shows inline badge if `verificationStatus === 'Disputed'`
4. **User override:** Buttons: "Keep / Remove / Edit confidence" → updates verificationStatus to 'OVERRIDE'

### LLM Call for Verification Reasoning

**Pattern (per D-20):** Use configurable `getModel()` from `voltagent-config.ts`

```typescript
export async function runVerificationRefinement(notebookId: string, sectionId: string) {
  const section = await notebookService.getWikiSection(sectionId);
  const similarSections = await findSimilarSections(section.embedding, threshold=0.8);
  
  if (similarSections.length > 0) {
    const prompt = `You are verification agent. Section being reviewed:\n${section.content}\n\nSimilar existing sections: ${similarSections.map(s => s.content).join('\n\n')}\n\nIs this a duplicate or significant new insight?`;
    
    const result = await instrumentedGenerateText({
      model: getModel('default'),  // or 'reasoning' for complex decisions
      messages: [{ role: 'user', content: prompt }],
    });
    
    // Parse result → verificationStatus = 'DISPUTED' | 'VERIFIED'
    // Store: { timestamp, decision, reasoning }
  }
}
```

### Confidence Re-calculation

**Current logic:** `calculateFindingConfidence()` in `lib/actions/research/research-scoring.ts` line 1

Can be reused. After verification, apply additional penalty/boost:
- If `Disputed`: reduce confidence by 10%
- If verified against multiple sources: boost by 5%

## Semantic Overlap Detection (Pre-Synthesis)

### Flow (D-21 through D-22)

**Before** `generateSynthesis()` LLM call:
1. Detect new findings to synthesize
2. Compute embedding for hypothetical new section (aggregate of finding summaries)
3. Query existing sections with similarity > 0.8
4. If match found: inject existing section text into LLM prompt as "context for update"

**Pattern:**
```typescript
export async function detectPreSynthesisOverlap(
  notebookId: string, 
  findingIds: string[], 
  proposedTitle: string
) {
  const findingTexts = findings.map(f => f.findings).join(' ');
  const proposedEmbedding = await EmbeddingBroker.generate(findingTexts);
  
  const existingSimilar = await queryWikiSectionsByEmbedding(
    notebookId, 
    proposedEmbedding, 
    threshold=0.8
  );
  
  if (existingSimilar.length > 0) {
    return {
      mode: 'merge',
      existingSection: existingSimilar[0],
      // Pass to LLM: "Update this section with new evidence..."
    };
  }
  return { mode: 'create' };
}
```

## SQLite Migration System

### Existing Pattern [VERIFIED]

Location: `packages/core/db/src/migrator.ts` line 1

```typescript
export interface Migration {
    version: number
    name: string
    sql: string
}

export class Migrator {
    async migrate(migrations: Migration[]): Promise<MigrateResult>
}
```

Usage pattern in bootstrap.ts (line 456):
- Check if table exists
- If not, create batch
- Track applied versions in `_migrations` table

### Phase 4 Migration SQL

**File:** `packages/core/db/src/migrations/002-wiki-verification.sql`

```sql
-- Add verification columns to research_wiki_sections
ALTER TABLE research_wiki_sections 
ADD COLUMN verification_status TEXT DEFAULT 'PENDING';

ALTER TABLE research_wiki_sections 
ADD COLUMN verification_history TEXT;

ALTER TABLE research_wiki_sections 
ADD COLUMN created_at TEXT DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'));

-- New table for embeddings (optional: could also use BLOB column on wiki_sections)
CREATE TABLE IF NOT EXISTS research_wiki_embeddings (
    id TEXT PRIMARY KEY,
    wiki_section_id TEXT NOT NULL UNIQUE,
    section_type TEXT,
    embedding BLOB NOT NULL,
    created_at TEXT DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
    FOREIGN KEY (wiki_section_id) REFERENCES research_wiki_sections(id) ON DELETE CASCADE
);

-- Index for faster similarity searches (if using additional query table)
CREATE INDEX IF NOT EXISTS idx_wiki_embeddings_section ON research_wiki_embeddings(wiki_section_id);
```

**Version:** 2 (after Phase 3's initial schema creation at version 1)

**Integration:** Call `Migrator.migrate([...])` in factory.ts or bootstrap.ts initialization.

## Reference Implementation Files

### Type System Changes Required

**File:** `packages/core/domain/src/research/entities.ts` (line 52)

Add to `WikiSection` interface:
```typescript
export interface VerificationDecision {
    timestamp: Date
    decision: 'VERIFIED' | 'DISPUTED' | 'OVERRIDE'
    reasoning?: string
    userId?: string
}

export interface WikiSection {
    // ... existing fields ...
    verificationStatus?: 'PENDING' | 'VERIFIED' | 'DISPUTED' | 'OVERRIDE'
    verificationHistory?: VerificationDecision[]
    createdAt?: Date
}
```

### SQL Repository Changes

**File:** `packages/core/db/src/repositories/sql-notebook-repository.ts` (line 255)

Extend `updateWikiSection()`:
```typescript
async updateWikiSection(...) {
    // ... existing code ...
    
    // NEW: Compute embedding if content changed
    if (section.content && section.content !== existingSection?.content) {
        const embedding = await EmbeddingBroker.generate(section.content);
        // Store in research_wiki_embeddings table
    }
    
    // NEW: Populate verification fields with defaults
    const verificationStatus = section.verificationStatus || 'PENDING';
    const verificationHistory = section.verificationHistory || [];
    const createdAt = section.createdAt || new Date().toISOString();
    
    // Update INSERT statement to include new columns
}
```

### New Server Action: Verification Refinement

**File:** `lib/actions/research/synthesis-verification-actions.ts` (new)

```typescript
'use server'

import { notebookService } from '@/lib/services/research/notebook-service'
import { EmbeddingBroker } from '@/lib/vectors/embeddings'
import { getModel, instrumentedGenerateText } from '@/packages/core/agents/src/voltagent-config'

export async function runVerificationRefinement(
    notebookId: string,
    sectionId: string
): Promise<{
    success: boolean
    verificationStatus: string
    reasoning?: string
    error?: string
}> {
    try {
        // 1. Fetch section + compute embedding
        // 2. Query similar sections by embedding
        // 3. If similarity > 0.8: call LLM for reasoning
        // 4. Update verification_status + verification_history in DB
        // 5. Return result for UI update
    } catch (error) {
        // error handling
    }
}

export async function detectPreSynthesisOverlap(
    notebookId: string,
    proposedContent: string,
    threshold: number = 0.8
): Promise<{ overlapping: boolean; existingSection?: any }> {
    // Pre-synthesis overlap detection
}

export async function overrideVerificationDecision(
    notebookId: string,
    sectionId: string,
    decision: 'KEEP' | 'REMOVE' | 'EDIT_CONFIDENCE',
    newConfidence?: number
): Promise<{ success: boolean }> {
    // Handle user override
}
```

### UI Component: Citation Badge

**File:** `components/features/research-notebook/synthesis/CitationBadge.tsx` (new)

```typescript
'use client'

import { Badge } from '@/components/atomic/badge'

interface CitationBadgeProps {
  citationId: string
  onOpen: (id: string) => void
}

export function CitationBadge({ citationId, onOpen }: CitationBadgeProps) {
  return (
    <Badge
      variant="outline"
      className="cursor-pointer hover:bg-primary/10 hover:border-primary"
      onClick={() => onOpen(citationId)}
    >
      [ID: {citationId}]
    </Badge>
  )
}
```

**Usage in WikiSectionCard ReactMarkdown renderer:**
```typescript
// Detect [ID: xxx] in markdown and render as CitationBadge
```

### UI Component: Reference Panel

**File:** `components/features/research-notebook/synthesis/ReferencePanel.tsx` (new)

```typescript
'use client'

import { useState } from 'react'
import { FindingCard } from '@/types/research'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Link2 } from 'lucide-react'

interface ReferencePanelProps {
  isOpen: boolean
  onClose: () => void
  findings: FindingCard[]  // Lazy-loaded on open
}

export function ReferencePanel({ isOpen, onClose, findings }: ReferencePanelProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ x: 400, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: 400, opacity: 0 }}
          className="fixed right-0 top-0 w-80 h-screen bg-card border-l border-border/60 shadow-lg overflow-y-auto z-30"
        >
          {/* Header with close button */}
          {/* Finding cards with title + snippet */}
          {/* Links to raw ingestion records */}
        </motion.div>
      )}
    </AnimatePresence>
  )
}
```

## Testing Infrastructure

### Test Framework [VERIFIED]

**Setup:** `vitest.config.ts` (line 1)

```typescript
export default defineConfig({
  test: {
    environment: 'node',
    globals: true,
    include: ['tests/**/*.{test,spec}.{ts,tsx}', 'lib/**/*.test.{ts,tsx}'],
  },
})
```

### Existing Test Patterns

**Location:** `tests/unit/__tests__/synthesis-agent.test.ts` (line 1)

Uses:
- `describe / it` for grouping
- `beforeEach / afterEach` for setup
- `vi.fn()` for mocking
- Mock fetch globally

### Test Plan for Phase 4

**TDD-eligible components:**

1. **`EmbeddingBroker` usage** — Unit test cosine similarity with known vectors
   ```typescript
   it('should compute cosine similarity correctly', () => {
     const v1 = [1, 0, 0];
     const v2 = [0.8, 0.6, 0];
     expect(EmbeddingBroker.cosineSimilarity(v1, v2)).toBe(expected);
   });
   ```

2. **`detectPreSynthesisOverlap()` — Mock embedding calls + similarity threshold**
   ```typescript
   it('should detect overlap when similarity > 0.8', async () => {
     // Mock getWikiSectionEmbeddings()
     // Call detectPreSynthesisOverlap()
     // Assert result.overlapping === true
   });
   ```

3. **Verification decision persistence** — Mock SQLite calls
   ```typescript
   it('should store verification history as JSON', async () => {
     // Mock db.execute()
     // Call runVerificationRefinement()
     // Verify verification_history column contains { timestamp, decision, reasoning }
   });
   ```

4. **Markdown anchor parsing** — Unit test citation badge regex/component
   ```typescript
   it('should extract citation IDs from markdown [ID: xxx] format', () => {
     const text = 'Evidence suggests [ID: fnd_abc123] that...';
     expect(extractCitationIds(text)).toEqual(['fnd_abc123']);
   });
   ```

5. **Confidence thresholds** — Unit test badge color mapping
   ```typescript
   it('should assign High badge for confidence >= 80', () => {
     expect(getConfidenceBadge(0.85)).toBe('emerald');
   });
   ```

**Integration tests (smoke tests):**
- Full synthesis pipeline with verification hook
- Reference Panel lazy-load from DB

## Implementation Order (Recommended)

### Wave 1: Schema & Persistence (Day 1–2)
1. Update `WikiSection` type with `verificationStatus`, `verificationHistory`, `createdAt`
2. Create migration SQL (version 2)
3. Extend `sql-notebook-repository.ts` updateWikiSection() for new columns
4. Create research_wiki_embeddings table + migration

### Wave 2: Embedding Integration (Day 2–3)
1. Implement `detectPreSynthesisOverlap()` server action
2. Call it from `generateSynthesis()` before LLM (conditional merge mode)
3. Add embedding computation to updateWikiSection()
4. Unit tests for cosine similarity + overlap logic

### Wave 3: Verification Refinement Loop (Day 3–4)
1. Implement `runVerificationRefinement()` server action
2. Call it automatically on section save (async or sync per performance testing)
3. Store verification_history in DB
4. Add `overrideVerificationDecision()` action for user interaction

### Wave 4: UI Integration (Day 4–5)
1. Add CitationBadge component + ReactMarkdown renderer integration
2. Create ReferencePanel.tsx component
3. Add Zustand store for Reference Panel state (open/closed, findings list)
4. Extend WikiSurface.tsx to mount Reference Panel sibling
5. Add verification status badge + override buttons to WikiSectionCard

### Wave 5: Testing & Refinement (Day 5–6)
1. Unit tests for TDD-eligible components
2. Integration tests for full pipeline
3. Performance audit (embedding compute, DB queries)
4. Visual regression testing for badge colors + Reference Panel animations

## Integration Points (File Paths)

| Feature | File | Line | Action |
|---------|------|------|--------|
| WikiSection type + verificationStatus | `packages/core/domain/src/research/entities.ts` | 52 | Add interface fields |
| SQL repository | `packages/core/db/src/repositories/sql-notebook-repository.ts` | 255 | Extend updateWikiSection() |
| Migration system | `packages/core/db/src/bootstrap.ts` | 456 | Batch migration for new columns |
| Synthesis entry point | `lib/actions/research/synthesis-agent-actions.ts` | 1 | Call detectPreSynthesisOverlap() before LLM |
| Verification actions | `lib/actions/research/synthesis-verification-actions.ts` | (new) | Create new file |
| Wiki card display | `components/features/research-notebook/synthesis/WikiSectionCard.tsx` | 50 | Add verification badge rendering |
| Wiki surface layout | `components/features/research-notebook/synthesis/WikiSurface.tsx` | 1 | Add ReferencePanel sibling |
| Reference Panel component | `components/features/research-notebook/synthesis/ReferencePanel.tsx` | (new) | Create new file |
| Citation badge | `components/features/research-notebook/synthesis/CitationBadge.tsx` | (new) | Create new file |
| Embedding broker | `lib/vectors/embeddings.ts` | 1 | Already exists; reuse |
| Model config | `packages/core/agents/src/voltagent-config.ts` | 200 | Use getEmbeddingModel() |
| Tests | `tests/unit/__tests__/synthesis-verification.test.ts` | (new) | Create new test file |

## Known Risks & Landmines

### Risk 1: Embedding Dimension Mismatch [MEDIUM]
**Issue:** Different embedding models produce different vector dimensions (OpenAI: 1536, Google: 768, Ollama: varies).
**Mitigation:** Store metadata `embedding_dimension` in `research_wiki_embeddings` table. Validate dimension before cosine similarity.
**Detection:** Unit test with different models; verify dimension consistency on load.

### Risk 2: [ID: xxx] Parsing Edge Cases [MEDIUM]
**Issue:** Markdown special characters, nested brackets, edge cases in citation format.
**Mitigation:** Use regex with proper escaping. Test on synthetic wiki content with edge cases.
**Pattern:** `/\[ID:\s*([^\]]+)\]/g` — extract citation ID, validate format.

### Risk 3: Verification Loop Performance [MEDIUM]
**Issue:** Computing embeddings for every section + cosine similarity across all sections could be slow for large notebooks.
**Mitigation:** 
  - Async verification (don't block synthesis)
  - Batch embedding computation (queue)
  - Index embeddings table for faster lookup
  - Optional: defer to background job queue
**Monitoring:** Log embedding compute time; alert if > 5s.

### Risk 4: SQLite Vector Search Limitation [MEDIUM]
**Issue:** SQLite doesn't have native vector distance functions. Cosine similarity is done in memory (fetch all, compute in JS).
**Mitigation:** For phase 4, keep in-memory. If > 10K sections, consider migration to Pinecone/Milvus.
**Implementation:** Flag `research_wiki_sections.count()` in monitoring; alert if approaching threshold.

### Risk 5: Verification Status Conflicts [LOW]
**Issue:** User overrides verification decision while refinement loop is running.
**Mitigation:** Use optimistic locking (version field) or timestamp-based conflict detection.
**Pattern:** Check `updated_at` before update; fail if changed since load.

### Risk 6: BibTeX Export Inline Integration [LOW]
**Issue:** D-07 specifies "inline BibTeX export as part of wiki card markdown." How to render `.bib` code block?
**Mitigation:** Extend export service to generate BibTeX format inline in markdown; treat like code fence:
```markdown
\`\`\`bibtex
@article{smith2024,
  title={...},
  author={Smith, J.},
  ...
}
\`\`\`
```

### Risk 7: sourceIds Enforcement (D-06) [LOW]
**Issue:** TypeScript `sourceIds: string[]` must be non-empty. Runtime enforcement at save layer?
**Mitigation:** Add validation in `updateWikiSection()` before DB insert:
```typescript
if (!section.sourceIds || section.sourceIds.length === 0) {
  throw new Error('Wiki sections must cite at least one finding (sourceIds required)');
}
```

## Common Pitfalls

### Pitfall 1: Not Normalizing Confidence Score
**What goes wrong:** WikiSection.confidenceScore stored as 0-1, but LLM returns 1-100. Badge thresholds fail.
**Why it happens:** Inconsistent serialization between synthesis-agent-actions.ts and sql-notebook-repository.ts.
**Prevention:** Document the canonical format (0-1 for storage, convert on load). Unit test: 0.85 → emerald badge.

### Pitfall 2: Embedding Compute Called Too Frequently
**What goes wrong:** Embedding computation triggers on every keystroke (if using real-time sync).
**Why it happens:** No debounce/throttle on section updates.
**Prevention:** Debounce embedding compute to 2–3s after content change. Batch compute for multiple sections.

### Pitfall 3: Reference Panel Blocking Synthesis UI
**What goes wrong:** Opening Reference Panel causes jank (unresponsive synthesis cards).
**Why it happens:** Lazy-load query fetches all findings synchronously; blocks React render.
**Prevention:** Async fetch + skeleton loader. Use React.Suspense boundary.

### Pitfall 4: Verification History Explosion
**What goes wrong:** verification_history JSON grows unbounded; DB bloat.
**Why it happens:** Every manual override appends to history; no pruning.
**Prevention:** Keep last 10 decisions; archive older history if needed. Compression option.

## Environment & Dependencies

| Dependency | Status | Version | Notes |
|------------|--------|---------|-------|
| `ai` (Vercel SDK) | ✓ | 6.0.79 | generateText + embed already working |
| `@ai-sdk/openai` | ✓ | 3.0.26 | Embeddings support |
| `@ai-sdk/google` | ✓ | 3.0.22 | Gemini embeddings support |
| `better-sqlite3` | ✓ | (in @helix/db) | SQLite store; BLOB support for embeddings |
| `react-markdown` | ✓ | (existing) | Custom renderer support for citations |
| `framer-motion` | ✓ | (existing) | Reference Panel animations |
| Embedding model API | Requires config | — | OpenAI/Google/Ollama endpoint; configure via env |

## Validation Strategy

### Pre-Execution Checklist (Wave 0)
- [ ] Migration script tested on local DB (verify columns added)
- [ ] EmbeddingBroker.cosineSimilarity() unit test passes
- [ ] ReactMarkdown custom renderer detects [ID: xxx] correctly
- [ ] WikiSection type compiles with new fields
- [ ] SQL repository compiles with new columns

### Per-Task Commit
- [ ] Unit test for any new function (embedding, verification, citation parsing)
- [ ] Integration test: full synthesis + verification refinement pipeline
- [ ] Manual test: Reference Panel lazy-loads findings on click

### Phase Gate (Before `/gsd-verify-work`)
- [ ] All 6 deliverables functional
- [ ] E2E test: synthesize section → verify → override → confirm persistence
- [ ] Performance: embedding compute < 3s for 100 sections
- [ ] UI visual regression: badge colors, Reference Panel animations

## Security Considerations

### D-06 Enforcement: sourceIds Non-Empty [REQUIRED]
**Threat:** Sections with empty sourceIds break citation traceability; regulatory non-compliance.
**Control:** TypeScript type constraint + runtime validation in save layer.
```typescript
if (!section.sourceIds?.length) throw new Error('sourceIds required');
```

### Verification History Audit Trail [REQUIRED]
**Threat:** Untracked changes to verification status hide manipulation.
**Control:** Append-only JSON array; never delete, only append new decisions.
**Fields:** timestamp, decision, reasoning, userId (when available).

### Embedding Privacy [MEDIUM]
**Note:** Embeddings are computed on potentially sensitive clinical data. Consider:
- Embeddings stored only in local SQLite (not external service)
- If using OpenAI/Google API: ensure HIPAA/GDPR compliance is in place
- Option: use Ollama local embeddings to avoid sending data to external APIs

## Metadata

**Confidence breakdown:**
- Standard stack: **HIGH** — Embedding broker already implemented; SQL schema validated
- Architecture: **HIGH** — Migration system proven; server action patterns established
- Pitfalls: **MEDIUM** — Performance risk on large notebooks; edge cases in markdown parsing

**Research date:** 2026-05-02
**Valid until:** 2026-06-02 (30 days; re-verify embedding model availability + schema changes)

---

## RESEARCH COMPLETE
