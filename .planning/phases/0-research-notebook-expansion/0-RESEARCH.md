# Research: Expanding the Research Notebook Module

> **Phase:** Cross-cutting (informs Phases 2–7)  
> **Mode:** Ecosystem  
> **Confidence:** High (verified against multiple sources and official docs)  
> **Date:** 2026-04-07

---

## Executive Summary

The Research Notebook module (branded "Second Brain") already has a strong foundation:
- SOLID-refactored component architecture (~38 components)
- Native SQLite persistence (better-sqlite3) with 3 migration files
- Knowledge Graph extraction with semantic relationship types
- Wiki compounding (LLM-synthesized sections) with Librarian Agent
- GhostBrainInterface as the primary UI surface
- Dual view mode: Wiki (scrollable markdown sections) + Graph (force-directed visualization)
- Vault Sync (filesystem export for agent access)

This research identifies **6 expansion vectors** mapped to the existing roadmap phases, with prescriptive recommendations for each.

---

## 1. Standard Stack

### Current Stack (Confirmed Working)
| Layer | Technology | Status |
|-------|-----------|--------|
| Framework | Next.js 14+ (App Router) | ✅ Production |
| UI | React 18, Framer Motion, Lucide | ✅ Production |
| State | React hooks + Context (ResearchGraphProvider) | ✅ Production |
| Persistence | better-sqlite3, server actions | ✅ Production |
| Graph Viz | ResearchGraphSurface (custom canvas) | ✅ Production |
| LLM | Clinivisa / Ollama (local inference) | ✅ Production |
| Search | Discovery actions (multi-strategy) | ✅ Production |
| KG Extraction | kg-extractor.ts (LLM-based) | ✅ Production |

### Recommended Additions for Expansion
| Capability | Use | Tool |
|-----------|-----|------|
| Document Ingestion (PDF) | **Docling** (IBM) | Layout-aware, table-faithful, Markdown output. Replaces pdf-parse for scientific docs. |
| Document Ingestion (Word) | **mammoth** | Already in requirements. Excellent for .docx → HTML/MD. |
| Schema Migrations | **PRAGMA user_version** pattern | Already partially in init-db.ts. Formalize with atomic transactions. |
| Knowledge Graph Storage | **SQLite tables** (nodes + edges) | Store KG in SQLite, not just React state. Currently KG lives only in context. |
| Graph Visualization (3D) | **react-force-graph-3d** | Dynamic import with `ssr: false`. Upgrades current 2D surface. |
| Citation Tracking | **Custom provenance chain** in SQLite | Bidirectional source→finding→wiki linking. |
| Semantic Chunking | **LangChain text splitters** or custom | For ingested documents. Keep logical sections together. |

---

## 2. Architecture Patterns

### Pattern 1: Evidence Lifecycle Pipeline
```
INGEST → CHUNK → EMBED → DISCOVER → GROUND → SYNTHESIZE → COMPOUND → EXPORT
  │         │        │         │          │          │           │         │
  Docling   Semantic  Vector   Scout     Finding    KG Extract  Wiki     Vault
  Mammoth   Chunker   Store    Agents    Cards     Relationships Compound  Sync
```

**Key Insight:** The current architecture skips the first 3 steps (INGEST → CHUNK → EMBED). All findings today come from external search (discovery-actions.ts). The expansion should add **document-first** ingestion pathways.

### Pattern 2: Persistence-First KG (Critical Gap)
```
Current:  FindingCard[] → React Context (volatile) → KG extraction → Context edges
Target:   FindingCard[] → SQLite (durable) → KG extraction → SQLite edges → Context (read cache)
```

The Knowledge Graph currently lives **only in React Context** (`research-graph-context.tsx`). On page refresh, all relationship data is lost. This is the single biggest architectural gap.

**Fix:** Add `research_kg_edges` table:
```sql
CREATE TABLE research_kg_edges (
    id TEXT PRIMARY KEY,
    notebook_id TEXT NOT NULL,
    from_id TEXT NOT NULL,
    to_id TEXT NOT NULL,
    role TEXT NOT NULL, -- SemanticRole type
    context_snippet TEXT,
    confidence REAL DEFAULT 0.5,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (notebook_id) REFERENCES research_notebooks(id) ON DELETE CASCADE
);
```

### Pattern 3: Multi-Source Ingestion Hub
```
┌─────────────────────────────────────────────┐
│          UnifiedIngestionHub                 │
├─────────────┬──────────────┬────────────────┤
│ Scout Mode  │  Upload Mode │  URL Mode      │
│ (Search API)│  (PDF/DOCX)  │  (Web Scrape)  │
├─────────────┴──────────────┴────────────────┤
│          Normalization Layer                 │
│   (All sources → FindingCard + NativeNote)   │
└─────────────────────────────────────────────┘
```

### Pattern 4: Citation Provenance Chain
```
Source Document (PDF/URL)
  └── Extracted Segment (chunk with page/paragraph ref)
        └── Finding Card (grounded in segment)
              └── Wiki Section (synthesized from findings)
                    └── Cross-references (bidirectional links)
```

Every claim in a Wiki Section traces back to specific pages/paragraphs in source documents.

---

## 3. Don't Hand-Roll

| Problem | Use Instead | Why |
|---------|------------|-----|
| PDF table extraction | Docling or Camelot | Multi-column scientific layouts break with basic regex/pdf-parse |
| Word doc parsing | mammoth | Preserves structure, headings, lists |
| Vector similarity | Existing LLM context or lightweight embedding (e.g., `@xenova/transformers`) | Don't build custom similarity from scratch |
| SQLite migration runner | PRAGMA user_version + db.transaction() | Don't build a custom migration framework |
| Force-directed graph | react-force-graph-3d | Don't build custom WebGL graph renderer |
| Markdown rendering | react-markdown + rehype plugins | Already in WikiSectionCard — keep it |
| Toast/notification | sonner (already used) | Don't add another notification library |

---

## 4. Common Pitfalls

### Pitfall 1: KG Data Volatility
**Risk:** Knowledge Graph relationships only exist in React Context. Page refresh = data loss.  
**Mitigation:** Persist all edges to SQLite. Load from DB on mount. Context is a read cache only.  
**Confidence:** 🔴 Critical — must fix before any KG expansion

### Pitfall 2: PDF Ingestion Oversimplification
**Risk:** Using `pdf-parse` for clinical/scientific PDFs will scramble multi-column layouts and destroy table structure.  
**Mitigation:** Use Docling (IBM) which is specifically designed for scientific document layout analysis. Falls back gracefully.  
**Confidence:** 🟡 High — verified against latest comparisons (2025)

### Pitfall 3: Citation Amnesia
**Risk:** Wiki sections claim "based on findings" but don't track which specific text segments from which documents support which claims.  
**Mitigation:** Implement the `sourceIds` field already defined in WikiSection type. Add `segment_ref` (page number / paragraph hash) to FindingCard for deep linking.  
**Confidence:** 🟡 High — WikiSection already has `sourceIds: string[]` but it's sparsely populated

### Pitfall 4: Schema Migration Fragility
**Risk:** Current init-db.ts runs all migrations on every startup. Adding new migrations could break existing data.  
**Mitigation:** Use PRAGMA user_version to track applied migrations. Only run new ones.  
**Confidence:** 🟢 Medium — current approach works for small schema but won't scale

### Pitfall 5: Graph Performance at Scale
**Risk:** Force-directed graphs become unusable above ~500 nodes without clustering.  
**Mitigation:** Implement node clustering by topic/type. Use `d3-force` engine parameters. Limit visible subgraph with user filters.  
**Confidence:** 🟡 High — well-documented limitation of force-directed layouts

### Pitfall 6: GhostBrainInterface Monolith Creep
**Risk:** GhostBrainInterface.tsx is already 512 lines. Adding ingestion, graph improvements, and citation UI will bloat it further.  
**Mitigation:** Continue the SOLID decomposition. Each expansion vector should add new components, not extend GhostBrainInterface.  
**Confidence:** 🟢 Medium — existing component extraction pattern is established

---

## 5. Code Examples

### Example 1: Persisting KG Edge on Extraction
```typescript
// lib/actions/research/kg-actions.ts
"use server"
import { getDb } from "./init-db"

export async function persistKGEdge(
  notebookId: string,
  edge: { fromId: string; toId: string; role: string; confidence: number; contextSnippet?: string }
) {
  const db = getDb()
  const id = crypto.randomUUID()
  db.prepare(`
    INSERT INTO research_kg_edges (id, notebook_id, from_id, to_id, role, confidence, context_snippet)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(id, notebookId, edge.fromId, edge.toId, edge.role, edge.confidence, edge.contextSnippet || null)
  return { success: true, id }
}
```

### Example 2: Docling-based PDF Ingestion
```typescript
// lib/actions/research/ingestion-actions.ts (expansion)
"use server"
import { exec } from "child_process"
import { promisify } from "util"

const run = promisify(exec)

export async function ingestPDF(filePath: string): Promise<{ segments: Array<{ text: string; pageNum: number; type: string }> }> {
  // Docling CLI outputs structured Markdown with page markers
  const { stdout } = await run(`python -m docling convert "${filePath}" --output-format markdown`)
  
  // Parse the structured output into segments
  const segments = parseDoclingOutput(stdout)
  return { segments }
}
```

### Example 3: Schema Migration with PRAGMA user_version
```typescript
// lib/actions/research/init-db.ts (upgrade)
import Database from "better-sqlite3"
import { readFileSync } from "fs"
import { join } from "path"

const MIGRATIONS = [
  { version: 1, file: "001_research_notebook.sql" },
  { version: 2, file: "002_some_other.sql" },
  { version: 3, file: "003_research_wiki.sql" },
  { version: 4, file: "004_research_kg_edges.sql" },
]

function runMigrations(db: Database.Database) {
  const currentVersion = db.pragma("user_version", { simple: true }) as number
  
  const pending = MIGRATIONS.filter(m => m.version > currentVersion)
  if (pending.length === 0) return
  
  const migrate = db.transaction(() => {
    for (const m of pending) {
      const sql = readFileSync(join(__dirname, "migrations", m.file), "utf8")
      db.exec(sql)
      db.pragma(`user_version = ${m.version}`)
    }
  })
  
  migrate()
}
```

### Example 4: react-force-graph-3d Integration
```typescript
// components/research-notebook/ResearchGraph3D.tsx
"use client"
import dynamic from "next/dynamic"
import { GraphData } from "@/types/research"

const ForceGraph3D = dynamic(() => import("react-force-graph-3d"), { ssr: false })

interface Props {
  data: GraphData
  onNodeClick: (id: string) => void
}

export function ResearchGraph3D({ data, onNodeClick }: Props) {
  return (
    <ForceGraph3D
      graphData={data}
      nodeLabel="label"
      nodeColor={(node: any) => node.type === "FINDING" ? "#6366f1" : "#10b981"}
      linkColor={(link: any) => link.type === "SEMANTIC_LATENT" ? "#f59e0b" : "#3b82f6"}
      linkWidth={(link: any) => (link.weight || 0.5) * 3}
      onNodeClick={(node: any) => onNodeClick(node.id)}
      backgroundColor="#0A0A0A"
    />
  )
}
```

---

## 6. Expansion Vectors Mapped to Roadmap

### Vector A → Phase 2 (UX Polish): Knowledge Graph Visualization Upgrade
- **What:** Replace current 2D canvas with react-force-graph-3d
- **What:** Add node clustering by topic/entity type  
- **What:** Add edge type color-coding with legend
- **Dependencies:** None (can start immediately)
- **Effort:** Medium

### Vector B → Phase 3 (Wiki Compounding): Persistent KG + Deep Wiki Links
- **What:** Persist KG edges to SQLite (fix critical data volatility)
- **What:** Make Wiki section → Finding → Source provenance bidirectional
- **What:** Add `linkedSectionIds` population (already in WikiSection type but unused)
- **Dependencies:** Phase 1 complete
- **Effort:** Medium

### Vector C → New Phase or Phase 2 Extension: Document Ingestion Pipeline
- **What:** Implement Docling-based PDF extraction (layout-aware)
- **What:** Implement mammoth-based Word extraction
- **What:** Normalize ingested content to FindingCard + NativeResearchNote
- **What:** Add batch upload progress UI in UnifiedIngestionHub
- **Dependencies:** None for backend; UI depends on Phase 2 polish
- **Effort:** Large

### Vector D → Phase 4 (Synthesis Mission Intelligence): Evidence Scouter
- **What:** AI-driven verification of discovered findings (fact-checking loop)
- **What:** Citation validation (do URLs resolve? do claims match source text?)
- **What:** Confidence scoring refinement based on source quality
- **Dependencies:** Vector B (persistence) + Vector C (ingestion)
- **Effort:** Large

### Vector E → Phase 5 (Scalable Scout Orchestration): Parallel Research
- **What:** Multiple concurrent discovery missions per notebook
- **What:** Background ingestion queue (process PDFs while user browses)
- **What:** Session-managed discovery with resume capability
- **Dependencies:** Vector C (ingestion) + solid persistence (Phase 3)
- **Effort:** Large

### Vector F → Phase 6 (Governance): Multi-User Research Isolation
- **What:** Per-user notebook isolation (persona-scoped SQLite or row-level)
- **What:** Audit logging for AI-generated wiki sections
- **What:** Export/share notebooks in standard formats
- **Dependencies:** All prior phases
- **Effort:** Large

---

## 7. Recommended Priority Order

```
1. ⚡ Fix KG Persistence       (Vector B — Critical gap, 2-3 hours)
2. 📄 Document Ingestion       (Vector C — Biggest user-facing expansion)
3. 🎨 Graph Viz Upgrade        (Vector A — High UX impact, medium effort)
4. 🔗 Citation Provenance      (Vector B++ — Regulatory requirement)
5. 🤖 Evidence Scouter         (Vector D — AI verification loop)
6. 🚀 Parallel Scout           (Vector E — Scale play)
7. 🏛️ Multi-User Governance    (Vector F — Enterprise requirement)
```

---

## 8. Technical Risks & Mitigations

| Risk | Impact | Mitigation |
|------|--------|------------|
| Docling requires Python runtime | Medium | Run as subprocess or microservice; Node.js ↔ Python bridge |
| react-force-graph-3d bundle size | Low | Dynamic import already mitigates |
| SQLite concurrency limits | Medium | Single-writer architecture (server actions serialize) |
| LLM token costs for KG extraction | Medium | Batch extraction; cache relationships |
| Schema migration data loss | High | PRAGMA user_version + transactions; always backup before migrate |

---

## 9. ✅ Decisions Locked (2026-04-07)

| Question | Decision | Rationale |
|----------|----------|-----------|
| PDF Library | **Node.js only** — `pdfjs-dist` for coordinate-aware extraction + LLM for table reconstruction | No Python dependency; existing `pdf-parse` v2 stays as lightweight fallback |
| Graph Viz | **Keep 2D** — ReactFlow (current) | No react-force-graph-3d; keep bundle lean |
| Cloud Sync | **Design for Turso/libSQL** | `IDatabase` interface + `RemoteDB` already exist; all new schema must be sync-safe |
| KG Persistence | ✅ **Done** — `research_kg_edges` table + server actions + context hydration | Implemented 2026-04-07 |

---

## 10. Implementation Notes (Post-Decision)

### PDF Ingestion Strategy (Node.js Only)
1. **Primary:** `pdfjs-dist` — access raw text items with x/y coordinates for layout reconstruction  
2. **Fallback:** `pdf-parse` v2 (already installed) — simple text extraction for non-scientific docs  
3. **Table Recovery:** Pass coordinate-clustered text regions to LLM for table structure reconstruction  
4. **Word Docs:** `mammoth` (already installed, already integrated) — no changes needed

### Cloud Sync Readiness Checklist
- [x] `IDatabase` abstraction with async API (`execute`, `query`, `batch`)
- [x] `RemoteDB` class using `@libsql/client` (Turso)
- [x] WAL mode enabled on LocalDB
- [x] `research_kg_edges` table uses standard SQL (no SQLite-specific extensions)
- [ ] Add `updated_at` + `sync_version` columns for conflict detection
- [ ] Add `deleted_at` soft-delete for sync tombstones
- [ ] Implement `@tursodatabase/sync` embedded replica pattern

### Remaining Priority Queue
```
1. ✅ KG Persistence        (DONE)
2. 📄 Document Ingestion    (NEXT — pdfjs-dist + semantic chunking)
3. 🔗 Citation Provenance   (Bidirectional source→finding→wiki chains)
4. 🤖 Evidence Scouter      (AI verification loop)
5. 🚀 Parallel Scout        (Scale play)
6. 🏛️ Multi-User Governance (Enterprise)
```

