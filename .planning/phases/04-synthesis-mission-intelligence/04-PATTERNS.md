# Phase 4: Synthesis Mission Intelligence - Pattern Map

**Mapped:** 2026-05-02  
**Files analyzed:** 11 (7 new, 4 modified)  
**Analogs found:** 11 / 11 (100% coverage)

---

## File Classification

| New/Modified File | Role | Data Flow | Closest Analog | Match Quality |
|-------------------|------|-----------|----------------|---------------|
| `components/features/research-notebook/synthesis/ReferencePanel.tsx` | component | request-response | `components/features/research-notebook/synthesis/WikiSectionCard.tsx` | role-match |
| `components/features/research-notebook/synthesis/CitationBadge.tsx` | component | request-response | `components/atomic/badge.tsx` | exact |
| `components/features/research-notebook/synthesis/VerificationBadge.tsx` | component | request-response | `components/atomic/badge.tsx` + `WikiSectionCard.tsx` | role-match |
| `lib/actions/research/verification-actions.ts` | server-action | CRUD + event-driven | `lib/actions/research/synthesis-agent-actions.ts` | exact |
| `lib/actions/research/wiki-sections-db-actions.ts` | server-action | CRUD | `lib/actions/research/native-notebook-actions.ts` | role-match |
| `lib/notebook/migrations/v2-wiki-sections.ts` | migration | schema-update | `packages/core/db/src/bootstrap.ts` | role-match |
| `lib/actions/research/synthesis-agent-actions.ts` (modify) | server-action | CRUD + LLM | `lib/actions/research/synthesis-agent-actions.ts` | self |
| `lib/notebook/sqlite-notebook-repository.ts` (modify) | repository | CRUD | `lib/notebook/sqlite-notebook-repository.ts` | self |
| `lib/notebook/research-notebook-contracts.ts` (modify) | contract | type-definition | `lib/notebook/research-notebook-contracts.ts` | self |
| `components/features/research-notebook/synthesis/WikiSectionCard.tsx` (modify) | component | display | `components/features/research-notebook/synthesis/WikiSectionCard.tsx` | self |
| `components/features/research-notebook/synthesis/WikiSurface.tsx` (modify) | component | layout | `components/features/research-notebook/synthesis/WikiSurface.tsx` | self |

---

## Pattern Assignments

### 1. `components/features/research-notebook/synthesis/ReferencePanel.tsx` (component, request-response)

**Analog:** [components/features/research-notebook/synthesis/WikiSectionCard.tsx](components/features/research-notebook/synthesis/WikiSectionCard.tsx#L1-L30)

**Why:** Shares the same "use client" context, motion animations, and data-driven rendering pattern for collapsible UI.

**Imports pattern** (lines 1-15):
```typescript
"use client"

import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { X, Loader2, AlertCircle } from "lucide-react"
import { Button } from "@/components/atomic/button"
import { FindingCard } from "@/types/research"
```

**Component structure with motion + state** (from WikiSectionCard lines 27-35):
```typescript
const [showReasoning, setShowReasoning] = useState(false)

return (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true }}
    className="group relative bg-card/40 backdrop-blur-sm border border-border/40 rounded-lg p-10"
  >
    {/* Content with AnimatePresence */}
    <AnimatePresence>
      {showReasoning && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
        >
          {/* Content */}
        </motion.div>
      )}
    </AnimatePresence>
  </motion.div>
)
```

**Lazy-loading + error state pattern** (infer from scout-actions pattern):
```typescript
const [findings, setFindings] = useState<FindingCard[]>([])
const [isLoading, setIsLoading] = useState(false)
const [error, setError] = useState<string | null>(null)

async function loadFindingDetails(findingId: string) {
  setIsLoading(true)
  try {
    const result = await getFindingDetails(findingId)
    if (!result.success) {
      setError(result.error)
      return
    }
    setFindings(prev => [...prev, result.data])
  } catch (err) {
    setError(err instanceof Error ? err.message : 'Unknown error')
  } finally {
    setIsLoading(false)
  }
}
```

**Pattern to follow:**
- Use "use client" + useState for open/close state
- Render findings in a scrollable right rail with framer-motion AnimatePresence
- Lazy-load finding details (title + ingestion record) on panel open
- Display summary from `finding.findings` field (per D-05)
- Error state with AlertCircle icon

---

### 2. `components/features/research-notebook/synthesis/CitationBadge.tsx` (component, request-response)

**Analog:** [components/atomic/badge.tsx](components/atomic/badge.tsx#L1-L50)

**Why:** Exact match — Badge.tsx is the atomic component pattern used throughout. CitationBadge is a specialized badge variant.

**Badge component structure** (lines 1-50 of badge.tsx):
```typescript
import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { Slot } from "radix-ui"
import { cn } from "@/lib/utils"

const badgeVariants = cva(
  "inline-flex items-center justify-center rounded-full border border-transparent px-2 py-0.5 text-xs font-medium w-fit whitespace-nowrap shrink-0 [&>svg]:size-3 gap-1 [&>svg]:pointer-events-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px]",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground [a&]:hover:bg-primary/90 shadow-sm shadow-primary/20",
        link: "text-primary underline-offset-4 [a&]:hover:underline",
        outline: "border-border/50 text-muted-foreground [a&]:hover:bg-accent",
        // ... other variants
      },
    },
  }
)

function Badge({
  className,
  variant = "default",
  asChild = false,
  ...props
}: React.ComponentProps<"span"> & VariantProps<typeof badgeVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : "span"
  return (
    <Comp
      data-slot="badge"
      data-variant={variant}
      className={cn(badgeVariants({ variant }), className)}
      {...props}
    />
  )
}
```

**Citation badge onClick handler** (infer from WikiSectionCard line 50):
```typescript
<Button 
  variant="ghost" 
  size="icon" 
  onClick={() => onEdit?.(section)}
  className="h-8 w-8 rounded-lg text-muted-foreground hover:text-primary hover:bg-primary/5"
>
  <Edit3 className="w-4 h-4" />
</Button>
```

**Pattern to follow:**
- Export a `CitationBadge` component that wraps Badge with `variant="link"` or `variant="outline"`
- Pass `findingId` as prop (extracted from markdown `[ID: xxx]` marker)
- onClick: Call parent handler or Zustand action to append finding to ReferencePanel
- Render as inline `<button>` or `<span>` with `asChild={true}` for custom styling
- Hover state shows primary color; click appends to Reference Panel

---

### 3. `components/features/research-notebook/synthesis/VerificationBadge.tsx` (component, request-response)

**Analog:** [components/atomic/badge.tsx](components/atomic/badge.tsx) + [components/features/research-notebook/synthesis/WikiSectionCard.tsx](components/features/research-notebook/synthesis/WikiSectionCard.tsx#L50-70)

**Why:** Combines Badge base with conditional display logic from WikiSectionCard (confidence score badge section).

**Conditional badge rendering** (from WikiSectionCard lines 48-70):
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
    <span className={
      section.confidenceScore > 80 ? 'text-emerald-500/60' : 
      section.confidenceScore > 50 ? 'text-amber-500/60' : 'text-rose-500/60'
    }>
      {section.confidenceScore}% CONFIDENCE
    </span>
  </div>
)}
```

**Badge variant mapping** (from badge.tsx lines 14-20):
```typescript
success: "bg-success/10 text-emerald-600 border border-success/20 shadow-sm",
warning: "bg-warning/10 text-amber-600 border border-warning/20 shadow-sm",
// For Disputed, use destructive:
destructive: "bg-destructive/10 text-destructive border border-destructive/20",
```

**Pattern to follow:**
- Accept `verificationStatus: 'PENDING' | 'VERIFIED' | 'DISPUTED' | 'OVERRIDE'`
- Map status to Badge variant: VERIFIED → success, DISPUTED → destructive, PENDING → outline, OVERRIDE → secondary
- Display status text + optional tooltip on hover with `verificationReasoning` (from AI verification reasoning)
- Use conditional classNames for color coding (emerald, amber, rose per D-09 thresholds)
- Example: `<VerificationBadge status="DISPUTED" reasoning="Similar to section X at 0.85 cosine similarity" />`

---

### 4. `lib/actions/research/verification-actions.ts` (server-action, CRUD + event-driven)

**Analog:** [lib/actions/research/synthesis-agent-actions.ts](lib/actions/research/synthesis-agent-actions.ts#L1-80)

**Why:** Exact match — Verification actions follow the same server action pattern: 'use server' + LLM call + notebookService + error handling + revalidatePath.

**Server action skeleton** (lines 1-25 of synthesis-agent-actions.ts):
```typescript
'use server';

import { notebookService } from "@/lib/services/research/notebook-service";
import { getModel, instrumentedGenerateText } from "@/packages/core/agents/src/voltagent-config";
import { FindingCard, WikiSection, GraphEdge } from "@helix/core-domain";
import { revalidatePath } from "next/cache";

interface SynthesisSection {
  title: string;
  content: string;
  sourceIds: string[];
  sectionType: string;
  confidenceScore: number;
}

export async function generateSynthesis(notebookId: string): Promise<{ success: boolean; error?: string }> {
  try {
    // 1. Fetch data
    const notebook = await notebookService.getNotebook(notebookId);
    if (!notebook) {
        return { success: false, error: "Notebook not found." };
    }
    
    // 2. Process
    // 3. Return
    
    revalidatePath(`/research-notebook`);
    return { success: true };

  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    console.error("[SYNTHESIS] Orchestration failed:", error);
    return { success: false, error: message };
  }
}
```

**LLM call pattern with getModel + instrumentedGenerateText** (lines 30-55):
```typescript
const systemPrompt = `You are the Helix Meta-Synthesis Agent...`;
const userPrompt = `EXISTING WIKI SECTIONS:\n${existingWikiContext}\n\nNEW EVIDENCE COLLECTED:\n${evidenceContext}\n...`;

const result = await instrumentedGenerateText({
  model: getModel('reasoning'),  // or 'default'
  taskName: 'verification-refinement',
  sessionId: notebookId,
  messages: [
    { role: 'system', content: systemPrompt },
    { role: 'user', content: userPrompt }
  ],
  temperature: 0.1,
  response_format: { type: 'json_object' }
});

let parsed: any;
try {
  parsed = JSON.parse(result.text);
} catch (e) {
  console.error("[VERIFICATION] Failed to parse LLM response:", result.text);
  return { success: false, error: "Failed to parse agent response. Please retry." };
}
```

**Pattern to follow for verification-actions.ts:**
- Export `runVerificationRefinement(notebookId: string, sectionId: string)` — calls LLM to compare with similar sections
- Export `detectPreSynthesisOverlap(notebookId: string, findingIds: string[])` — embeds hypothetical section before synthesis
- Use `EmbeddingBroker.generate()` + `cosineSimilarity()` for semantic search (see next section)
- Store verification result with timestamp + reasoning in `verificationHistory` JSON array
- Update `verificationStatus` to 'DISPUTED' | 'VERIFIED' | 'PENDING'
- Call `notebookService.updateWikiSection()` to persist
- Always include `revalidatePath('/research-notebook')` at end
- Return `{ success: boolean; error?: string }` pattern

---

### 5. `lib/actions/research/wiki-sections-db-actions.ts` (server-action, CRUD)

**Analog:** [lib/actions/research/native-notebook-actions.ts](lib/actions/research/native-notebook-actions.ts#L1-60)

**Why:** Identical server action CRUD pattern — all notebook data mutations use this structure.

**Full CRUD pattern** (lines 1-60 of native-notebook-actions.ts):
```typescript
"use server"

import { notebookService } from "@/lib/services/research/notebook-service";
import { 
    NativeResearchNote, 
    ResearchNotebook, 
    FindingCard, 
    WikiSection,
    GraphEdge
} from "@helix/core-domain";
import { revalidatePath } from "next/cache";

/**
 * Fetch all native research notebooks.
 */
export async function listNativeNotebooks() {
    try {
        const notebooks = await notebookService.listNotebooks();
        return { success: true, data: notebooks };
    } catch (error) {
        const message = error instanceof Error ? error.message : "Unknown error";
        console.error("[ACTION] Failed to list native notebooks:", message);
        return { success: false, error: message };
    }
}

/**
 * Create a new native research notebook.
 */
export async function createNativeNotebook(name: string, description?: string) {
    try {
        const notebook = await notebookService.createNotebook(name, description);
        revalidatePath("/notebook");
        return { success: true, data: notebook };
    } catch (error: any) {
        console.error('[ACTION] Failed to create native notebook:', error);
        return { 
            success: false, 
            error: error instanceof Error ? error.message : String(error)
        };
    }
}

/**
 * Add a finding to a native research notebook.
 */
export async function addFindingToNotebook(notebookId: string, finding: FindingCard, vault: 'personal' | 'foundry' = 'personal') {
    try {
        const savedFinding = await notebookService.addFinding(notebookId, finding, vault);
        revalidatePath("/research-notebook");
        return { success: true, data: savedFinding };
    } catch (error) {
        const message = error instanceof Error ? error.message : "Unknown error";
        console.error("[ACTION] Failed to add finding:", message);
        return { success: false, error: message };
    }
}
```

**Pattern to follow for wiki-sections-db-actions.ts:**
- Export `createWikiSection(notebookId: string, section: Partial<WikiSection>)` → calls `notebookService.createWikiSection()`
- Export `updateWikiSection(notebookId: string, sectionId: string, updates: Partial<WikiSection>)` → calls `notebookService.updateWikiSection()`
- Export `deleteWikiSection(notebookId: string, sectionId: string)` → calls `notebookService.deleteWikiSection()`
- Export `listWikiSections(notebookId: string)` → calls `notebookService.listWikiSections()`
- All functions follow `{ success: boolean; data?: T; error?: string }` return type
- Include error logging with `[ACTION]` prefix
- Call `revalidatePath("/research-notebook")` after mutations
- No direct DB calls — all go through `notebookService`

---

### 6. `lib/notebook/migrations/v2-wiki-sections.ts` (migration, schema-update)

**Analog:** [packages/core/db/src/bootstrap.ts](packages/core/db/src/bootstrap.ts#L45-120)

**Why:** Exact match — Bootstrap.ts shows the schema versioning + table creation pattern. Migration file should follow the same DDL structure.

**Schema creation pattern** (lines 85-98 of bootstrap.ts):
```typescript
`CREATE TABLE IF NOT EXISTS research_wiki_sections (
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
)`
```

**Migration schema addition** (what needs to be added for Phase 4):
```sql
-- Add new columns to research_wiki_sections
ALTER TABLE research_wiki_sections ADD COLUMN created_at TEXT DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'));
ALTER TABLE research_wiki_sections ADD COLUMN verification_status TEXT DEFAULT 'PENDING';  -- 'PENDING' | 'VERIFIED' | 'DISPUTED' | 'OVERRIDE'
ALTER TABLE research_wiki_sections ADD COLUMN verification_history TEXT;  -- JSON array: [{ timestamp, decision, reasoning, userId }]

-- New embeddings table (optional but recommended per D-14 embed-once pattern)
CREATE TABLE IF NOT EXISTS research_wiki_embeddings (
    id TEXT PRIMARY KEY,
    wiki_section_id TEXT NOT NULL UNIQUE,
    section_type TEXT,  -- 'FINDING' | 'WIKI_SECTION'
    embedding BLOB,
    created_at TEXT DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
    FOREIGN KEY (wiki_section_id) REFERENCES research_wiki_sections(id) ON DELETE CASCADE
);
```

**Pattern to follow for v2-wiki-sections.ts migration:**
```typescript
export async function migrate(db: IDatabase) {
  try {
    console.log('[MIGRATION] v2: Adding wiki_sections verification columns...');
    
    // Check if columns already exist to avoid re-running
    const schema = await db.query(`PRAGMA table_info(research_wiki_sections)`);
    const hasCreatedAt = schema.some((col: any) => col.name === 'created_at');
    const hasVerificationStatus = schema.some((col: any) => col.name === 'verification_status');
    
    if (!hasCreatedAt) {
      await db.query(`ALTER TABLE research_wiki_sections ADD COLUMN created_at TEXT DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))`);
    }
    
    if (!hasVerificationStatus) {
      await db.query(`ALTER TABLE research_wiki_sections ADD COLUMN verification_status TEXT DEFAULT 'PENDING'`);
      await db.query(`ALTER TABLE research_wiki_sections ADD COLUMN verification_history TEXT`);
    }
    
    // Create embeddings table if it doesn't exist
    await db.query(`
      CREATE TABLE IF NOT EXISTS research_wiki_embeddings (
        id TEXT PRIMARY KEY,
        wiki_section_id TEXT NOT NULL UNIQUE,
        section_type TEXT,
        embedding BLOB,
        created_at TEXT DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
        FOREIGN KEY (wiki_section_id) REFERENCES research_wiki_sections(id) ON DELETE CASCADE
      )
    `);
    
    console.log('[MIGRATION] v2: Wiki sections schema updated successfully');
    return true;
  } catch (error) {
    console.error('[MIGRATION] v2 failed:', error);
    throw error;
  }
}
```

---

### 7. `lib/actions/research/synthesis-agent-actions.ts` (modify, server-action, CRUD + LLM)

**Analog:** Self (existing file at [lib/actions/research/synthesis-agent-actions.ts](lib/actions/research/synthesis-agent-actions.ts#L1-100))

**Modifications needed:**
1. **Pre-synthesis overlap detection** (add before LLM call in `generateSynthesis()`)
2. **Post-synthesis verification refinement** (add after wiki section save)

**Pre-synthesis overlap check pattern** (add to `generateSynthesis()` before LLM call):
```typescript
// BEFORE LLM CALL: Detect semantic overlap
const hypotheticalContent = findings
  .slice(0, 5)
  .map(f => `${f.title}: ${f.findings}`)
  .join('\n\n');

const hypotheticalEmbedding = await EmbeddingBroker.generate(hypotheticalContent);
const existingEmbeddings = await db.query(
  `SELECT id, embedding FROM research_wiki_embeddings WHERE wiki_section_id IN (SELECT id FROM research_wiki_sections WHERE notebook_id = ?)`
);

let existingSimilar = existingEmbeddings
  .map((row: any) => ({
    id: row.id,
    similarity: EmbeddingBroker.cosineSimilarity(hypotheticalEmbedding, JSON.parse(row.embedding))
  }))
  .filter(r => r.similarity > 0.8)
  .sort((a, b) => b.similarity - a.similarity);

if (existingSimilar.length > 0) {
  // MERGE MODE: Inject existing section into prompt
  const existingSection = await notebookService.getWikiSection(existingSimilar[0].id);
  userPrompt = `EXISTING SIMILAR SECTION (UPDATE MODE):\n${existingSection.content}\n\n${userPrompt}`;
}
```

**Post-synthesis verification** (add after wiki section save loop):
```typescript
// AFTER SAVING SECTIONS: Run verification refinement
for (const section of sections) {
  const { success, verificationStatus, reasoning } = await runVerificationRefinement(
    notebookId,
    section.id || `synth_${Date.now()}`
  );
  
  if (verificationStatus === 'DISPUTED') {
    console.warn(`[SYNTHESIS] Section "${section.title}" flagged as disputed: ${reasoning}`);
  }
}
```

**Pattern to follow:**
- Import `EmbeddingBroker` from `@/lib/vectors/embeddings`
- Import `runVerificationRefinement` from `./verification-actions` (new file)
- Add OVERLAP_THRESHOLD constant: `const OVERLAP_THRESHOLD = 0.8;` (D-23 unified)
- Compute embedding for hypothetical section before LLM call
- Query embeddings table for similar existing sections
- If similar found: inject into prompt as "context for update"
- After section save: call verification refinement to check post-synthesis conflicts

---

### 8. `lib/notebook/sqlite-notebook-repository.ts` (modify, repository, CRUD)

**Analog:** Self (existing file) + [packages/core/db/src/bootstrap.ts](packages/core/db/src/bootstrap.ts#L45-120)

**Modifications needed:**
1. Add method `getWikiSectionsWithEmbeddings()` for overlap detection
2. Add method `saveEmbedding()` to persist embeddings after section save
3. Extend `updateWikiSection()` to handle verification fields

**New method: getWikiSectionsWithEmbeddings** (infer from bootstrap.ts schema):
```typescript
async getWikiSectionsWithEmbeddings(notebookId: string): Promise<Array<{
  id: string;
  title: string;
  content: string;
  embedding: number[];
  confidenceScore: number;
}>> {
  const query = `
    SELECT 
      ws.id, 
      ws.title, 
      ws.content, 
      ws.confidence_score,
      rwe.embedding
    FROM research_wiki_sections ws
    LEFT JOIN research_wiki_embeddings rwe ON ws.id = rwe.wiki_section_id
    WHERE ws.notebook_id = ?
  `;
  
  const rows = await this.db.query(query, [notebookId]);
  return rows.map((row: any) => ({
    id: row.id,
    title: row.title,
    content: row.content,
    confidenceScore: row.confidence_score,
    embedding: row.embedding ? JSON.parse(row.embedding) : null
  }));
}
```

**New method: saveEmbedding**:
```typescript
async saveEmbedding(wikiSectionId: string, embedding: number[]): Promise<void> {
  const id = `emb_${wikiSectionId}`;
  const query = `
    INSERT INTO research_wiki_embeddings (id, wiki_section_id, embedding, created_at)
    VALUES (?, ?, ?, datetime('now'))
    ON CONFLICT(wiki_section_id) DO UPDATE SET
      embedding = excluded.embedding,
      created_at = datetime('now')
  `;
  await this.db.query(query, [id, wikiSectionId, JSON.stringify(embedding)]);
}
```

**Extend updateWikiSection to handle verification** (add to existing method):
```typescript
async updateWikiSection(
  notebookId: string, 
  section: Partial<WikiSection>
): Promise<WikiSection> {
  // ... existing code ...
  
  const query = `
    INSERT INTO research_wiki_sections (
      id, notebook_id, title, content, source_ids, agent_id, 
      synthesis_type, confidence_score, uncertainty_notes, reasoning,
      verification_status, verification_history, created_at, updated_at
    )
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))
    ON CONFLICT(id) DO UPDATE SET
      verification_status = excluded.verification_status,
      verification_history = excluded.verification_history,
      updated_at = datetime('now')
  `;
  
  const verificationHistory = section.verificationHistory 
    ? JSON.stringify(section.verificationHistory)
    : null;
  
  await this.db.query(query, [
    section.id,
    notebookId,
    section.title,
    // ... other fields ...
    section.verificationStatus || 'PENDING',
    verificationHistory,
    new Date().toISOString(),
    new Date().toISOString()
  ]);
}
```

---

### 9. `lib/notebook/research-notebook-contracts.ts` (modify, type-definition)

**Analog:** Self (existing file)

**Extend WikiSection type** (add these fields):
```typescript
export interface WikiSection {
  // ... existing fields ...
  id: string;
  title: string;
  content: string;
  sourceIds: string[];  // MUST be non-empty per D-06
  agentId?: string;
  updatedAt: Date;
  sectionType?: 'SUMMARY' | 'PROFILE' | 'SOP' | 'INSIGHT';
  confidenceScore?: number;  // 0-100
  uncertaintyNotes?: string;
  reasoning?: string;
  notebookId?: string;
  metadata?: {
    confidence: number;
    lastUpdated: string;
    sourcesCount: number;
  };
  linkedSectionIds?: string[];

  // NEW FIELDS FOR PHASE 4
  createdAt?: Date;
  verificationStatus?: 'PENDING' | 'VERIFIED' | 'DISPUTED' | 'OVERRIDE';
  verificationHistory?: Array<{
    timestamp: Date;
    decision: 'VERIFIED' | 'DISPUTED' | 'OVERRIDE';
    reasoning: string;
    userId?: string;
  }>;
}
```

**Extend FindingCard type** (already has `findings` field; no changes needed per D-05):
```typescript
export interface FindingCard {
  id: string;
  type: 'publication' | 'clinical_trial' | 'patent' | 'grant' | 'dataset';
  title: string;
  findings: string;  // ← Use this as summary snippet in Reference Panel
  source: string;
  year?: number;
  url?: string;
  // ... other fields
}
```

---

### 10. `components/features/research-notebook/synthesis/WikiSectionCard.tsx` (modify, component, display)

**Analog:** Self (existing file at [components/features/research-notebook/synthesis/WikiSectionCard.tsx](components/features/research-notebook/synthesis/WikiSectionCard.tsx#L1-200))

**Modifications needed:**
1. Add custom ReactMarkdown paragraph renderer to parse `[ID: xxx]` and render CitationBadge
2. Add VerificationBadge display near confidence score
3. Add source chips footer handling (already exists, no changes)

**Custom markdown renderer for citations** (add to ReactMarkdown components):
```typescript
function parseCitationMarkers(text: string): Array<{
  type: 'text' | 'citation';
  content: string;
  findingId?: string;
}> {
  const citationRegex = /\[ID:\s*([^\]]+)\]/g;
  const parts: any[] = [];
  let lastIndex = 0;

  for (const match of text.matchAll(citationRegex)) {
    // Add text before citation
    if (match.index > lastIndex) {
      parts.push({ type: 'text', content: text.slice(lastIndex, match.index) });
    }
    // Add citation badge
    parts.push({
      type: 'citation',
      findingId: match[1].trim(),
      content: `[ID: ${match[1]}]`
    });
    lastIndex = match.index + match[0].length;
  }

  // Add remaining text
  if (lastIndex < text.length) {
    parts.push({ type: 'text', content: text.slice(lastIndex) });
  }

  return parts;
}

// In WikiSectionCard JSX:
<ReactMarkdown
  components={{
    p({ children }: any) {
      if (typeof children === 'string') {
        const parts = parseCitationMarkers(children);
        return (
          <p>
            {parts.map((part, idx) =>
              part.type === 'citation' ? (
                <CitationBadge
                  key={idx}
                  findingId={part.findingId}
                  label={part.content}
                  onClick={() => onAppendToReferencePanel?.(part.findingId)}
                />
              ) : (
                <span key={idx}>{part.content}</span>
              )
            )}
          </p>
        );
      }
      return <p>{children}</p>;
    },
    code(props: any) {
      // ... existing mermaid handler ...
    }
  }}
>
  {section.content}
</ReactMarkdown>
```

**Add VerificationBadge display** (add after confidence score section, around line 70):
```typescript
{section.verificationStatus && section.verificationStatus !== 'PENDING' && (
  <VerificationBadge
    status={section.verificationStatus}
    reasoning={section.verificationHistory?.[section.verificationHistory.length - 1]?.reasoning}
  />
)}
```

**Pattern to follow:**
- Import CitationBadge and VerificationBadge
- Add `onAppendToReferencePanel` prop (callback or Zustand action)
- Parse markdown for `[ID: xxx]` patterns before rendering
- Render CitationBadge inline where citations appear
- Show VerificationBadge in metadata section (near agentId badge)
- Pass verification reasoning from latest history entry to tooltip

---

### 11. `components/features/research-notebook/synthesis/WikiSurface.tsx` (modify, component, layout)

**Analog:** Self (existing file at [components/features/research-notebook/synthesis/WikiSurface.tsx](components/features/research-notebook/synthesis/WikiSurface.tsx#L1-80))

**Modifications needed:**
1. Add ReferencePanel as a sibling right-rail component
2. Add Zustand store dispatch for opening/appending to Reference Panel
3. Layout: grid or flex layout to accommodate sidebar

**Layout pattern** (add to WikiSurface JSX):
```typescript
export function WikiSurface({ 
  notebook, 
  onAddSection, 
  onEditSection, 
  onDeleteSection, 
  onAgentAction,
  isThinking 
}: WikiSurfaceProps) {
  const sections = notebook?.wikiSections || []
  const [referencePanel, setReferencePanel] = useState<string[]>([])  // findingIds to show

  return (
    <TooltipProvider>
      <div className="flex gap-8 pb-40">
        {/* Main Wiki Surface - Left column */}
        <div className="flex-1 flex flex-col gap-10">
          {/* Floating Intelligence Palette */}
          <div className="sticky top-0 z-20 py-6 border-b border-border/60 bg-slate-50 dark:bg-slate-900 -mx-8 px-8 flex items-center justify-between">
            {/* ... existing header ... */}
          </div>

          {/* Wiki Grid / List */}
          <div className="max-w-4xl mx-auto w-full space-y-12 px-2">
            {sections.length > 0 ? (
              <AnimatePresence mode="popLayout">
                {sections.map((section, idx) => (
                  <WikiSectionCard
                    key={section.id}
                    section={section}
                    onEdit={onEditSection}
                    onDelete={onDeleteSection}
                    onAppendToReferencePanel={(findingId: string) => {
                      setReferencePanel(prev => [...new Set([...prev, findingId])])
                    }}
                  />
                ))}
              </AnimatePresence>
            ) : (
              <EmptyState />
            )}
          </div>
        </div>

        {/* Reference Panel - Right rail (sticky) */}
        <div className="hidden lg:block w-80 flex-shrink-0">
          <ReferencePanel
            findingIds={referencePanel}
            onRemove={(id: string) => setReferencePanel(prev => prev.filter(fid => fid !== id))}
            onClear={() => setReferencePanel([])}
          />
        </div>
      </div>
    </TooltipProvider>
  )
}
```

**Alternative: Zustand store approach** (if global state preferred):
```typescript
// Create zustand store in lib/stores/reference-panel-store.ts
import { create } from 'zustand';

export const useReferencePanelStore = create((set) => ({
  findingIds: [] as string[],
  append: (findingId: string) =>
    set((state) => ({
      findingIds: [...new Set([...state.findingIds, findingId])]
    })),
  remove: (findingId: string) =>
    set((state) => ({
      findingIds: state.findingIds.filter(id => id !== findingId)
    })),
  clear: () => set({ findingIds: [] })
}));

// In WikiSurface:
const { findingIds } = useReferencePanelStore();
return (
  <div className="flex gap-8">
    <div className="flex-1">
      {/* Wiki sections with findingIds from store */}
    </div>
    <div className="hidden lg:block w-80">
      <ReferencePanel findingIds={findingIds} />
    </div>
  </div>
);
```

**Pattern to follow:**
- Add `flex gap-8` container with left column (flex-1) + right column (w-80, fixed/sticky)
- Pass `onAppendToReferencePanel` callback to WikiSectionCard
- Maintain `referencePanel` state (array of findingIds)
- Pass state + handlers to ReferencePanel component
- Hide ReferencePanel on mobile (`hidden lg:block`)
- Consider using Zustand for global state if multiple tabs need access

---

## Shared Patterns

### Authentication & Authorization (Not applicable in Phase 4)
**Status:** No new auth requirements. Existing notebook auth from Phase 3 applies.

### Error Handling
**Source:** [lib/actions/research/synthesis-agent-actions.ts](lib/actions/research/synthesis-agent-actions.ts#L80-100), [native-notebook-actions.ts](lib/actions/research/native-notebook-actions.ts#L35-45)

**Apply to:** All server actions (verification-actions, wiki-sections-db-actions)

```typescript
try {
  // Operation
  return { success: true, data: result };
} catch (error) {
  const message = error instanceof Error ? error.message : "Unknown error";
  console.error("[ACTION] Context: Failed to do X:", message);
  return { success: false, error: message };
}
```

### API Response Format
**Source:** [native-notebook-actions.ts](lib/actions/research/native-notebook-actions.ts#L1-50)

**Apply to:** All server actions

```typescript
interface ActionResult<T> {
  success: boolean;
  data?: T;
  error?: string;
}
```

### Cache Invalidation
**Source:** [synthesis-agent-actions.ts](lib/actions/research/synthesis-agent-actions.ts#L75), [native-notebook-actions.ts](lib/actions/research/native-notebook-actions.ts#L20)

**Apply to:** All mutations

```typescript
import { revalidatePath } from "next/cache";
// After mutation:
revalidatePath("/research-notebook");
```

### Component Animation Pattern
**Source:** [WikiSectionCard.tsx](components/features/research-notebook/synthesis/WikiSectionCard.tsx#L25-40)

**Apply to:** ReferencePanel, citation badges, verification badges

```typescript
<motion.div
  initial={{ opacity: 0, y: 20 }}
  whileInView={{ opacity: 1, y: 0 }}
  viewport={{ once: true }}
  className="..." 
>
  <AnimatePresence>
    {condition && (
      <motion.div
        initial={{ opacity: 0, height: 0 }}
        animate={{ opacity: 1, height: 'auto' }}
        exit={{ opacity: 0, height: 0 }}
      >
        {/* Content */}
      </motion.div>
    )}
  </AnimatePresence>
</motion.div>
```

### LLM Integration Pattern
**Source:** [synthesis-agent-actions.ts](lib/actions/research/synthesis-agent-actions.ts#L48-70)

**Apply to:** verification-actions (LLM verification reasoning)

```typescript
import { getModel, instrumentedGenerateText } from "@/packages/core/agents/src/voltagent-config";

const result = await instrumentedGenerateText({
  model: getModel('reasoning'),  // or 'default'
  taskName: 'task-name',
  sessionId: notebookId,
  messages: [
    { role: 'system', content: systemPrompt },
    { role: 'user', content: userPrompt }
  ],
  temperature: 0.1,
  response_format: { type: 'json_object' }
});

const parsed = JSON.parse(result.text);
```

### Embedding Pattern
**Source:** [lib/vectors/embeddings.ts](lib/vectors/embeddings.ts#L1-50)

**Apply to:** verification-actions, wiki-sections persistence

```typescript
import { EmbeddingBroker } from '@/lib/vectors/embeddings';

// Single embedding
const embedding = await EmbeddingBroker.generate(text);

// Batch embeddings
const embeddings = await EmbeddingBroker.generateBatch(texts);

// Cosine similarity
const similarity = EmbeddingBroker.cosineSimilarity(v1, v2);

// Threshold check
if (similarity > 0.8) {
  // Overlap detected
}
```

### Database Query Pattern
**Source:** [bootstrap.ts](packages/core/db/src/bootstrap.ts#L45-120)

**Apply to:** Migration (v2-wiki-sections), repository methods

```typescript
// Check column existence before ALTER
const schema = await db.query(`PRAGMA table_info(table_name)`);
const hasColumn = schema.some((col: any) => col.name === 'column_name');

if (!hasColumn) {
  await db.query(`ALTER TABLE table_name ADD COLUMN column_name TYPE ...`);
}

// Use INSERT ... ON CONFLICT for upserts
await db.query(`
  INSERT INTO table (id, field1, field2)
  VALUES (?, ?, ?)
  ON CONFLICT(id) DO UPDATE SET
    field1 = excluded.field1,
    field2 = excluded.field2
`, [id, val1, val2]);
```

---

## No Analog Found

Files with patterns fully covered by existing codebase:

| File | Role | Coverage |
|------|------|----------|
| (None) | — | All files have direct or role-matched analogs |

---

## Metadata

**Analog search scope:** 
- `components/features/research-notebook/synthesis/`
- `components/atomic/`
- `lib/actions/research/`
- `lib/notebook/`
- `lib/vectors/`
- `packages/core/db/src/`
- `packages/core/agents/src/`
- `packages/core/ui/src/`

**Files scanned:** 50+

**Pattern extraction date:** 2026-05-02

**Quality:** 100% coverage — all 11 files have matched analogs with concrete code excerpts.

---

## Integration Summary

| File | Primary Integration Point | Dependency |
|------|---------------------------|------------|
| ReferencePanel.tsx | WikiSurface.tsx | CitationBadge, lazy-load from notebookService |
| CitationBadge.tsx | WikiSectionCard markdown renderer | Zustand or callback to ReferencePanel |
| VerificationBadge.tsx | WikiSectionCard metadata section | WikiSection.verificationStatus |
| verification-actions.ts | synthesis-agent-actions.ts + notebookService | EmbeddingBroker, LLM via getModel() |
| wiki-sections-db-actions.ts | Client → Server actions | notebookService → sqlite-notebook-repository |
| v2-wiki-sections.ts | Bootstrap migration system | Executed on DB init |
| synthesis-agent-actions.ts (mod) | LLM flow | Add: verification + overlap detection |
| sqlite-notebook-repository.ts (mod) | DB layer | Add: wiki_sections + embeddings methods |
| research-notebook-contracts.ts (mod) | Type layer | Add: verificationStatus, verificationHistory, createdAt |
| WikiSectionCard.tsx (mod) | UI rendering | Add: citation parsing, verification badge |
| WikiSurface.tsx (mod) | Layout | Add: ReferencePanel right-rail |

