# Backlinking & Graph Visualization System Design

## Overview

The Research Notebook's graph system needs to be enhanced to support:
1. **Bidirectional backlinking** between wiki sections (like Obsidian wiki links)
2. **Enhanced graph visualization** with multiple view modes
3. **Evidence traceability** from wiki sections back to findings
4. **Cross-notebook relationship discovery** for holistic knowledge graphs

---

## 1. Current State Assessment

### What Already Exists

**Graph Infrastructure** ✅
- `ResearchGraph` context manages nodes (findings) and edges (semantic relationships)
- `KnowledgeRelationship` with 7 semantic roles (baseline, extension, critique, etc.)
- Persistent storage in SQLite via `kg-actions.ts`
- Automatic extraction on finding addition via `kg-extractor.ts`
- Three visualization components (ResearchGraph, ResearchGraphSurface, ResearchGraphView)

**Current Node Types**
```
Findings (FindingCard)
├── Publications
├── Clinical Trials
├── Patents
├── Grants
└── Datasets
```

**Current Relationship Types** (SemanticRole)
- baseline, extension, critique, contrast, support, prerequisite, implementation, contradiction

### What's Missing

**Wiki Section Backlinking** ❌
- `WikiSection.linkedSectionIds` exists but is unused in UI
- No UI controls to create/view links between wiki sections
- No bidirectional link updates (adding A→B doesn't auto-add B→A in UI)
- No graph visualization of wiki-to-wiki connections

**Cross-Type Relationships** ⚠️
- Graph only shows finding-to-finding edges (KnowledgeRelationship)
- Wiki sections appear in some visualizations but as isolated nodes
- No edges between findings and wiki sections they're cited in
- No edges between wiki sections themselves

**Navigation Features** ⚠️
- Graph view exists but backlinking navigation is minimal
- Clicking a wiki section doesn't highlight related sections
- No "breadcrumb" or "link context" display
- Limited focus/detail modes for complex graphs

---

## 2. Enhanced Data Model for Backlinking

### New Types to Add

```typescript
// types/research.ts - Add to WikiSection

export interface WikiSection {
  // ... existing fields ...
  
  // BACKLINKING: Links to other wiki sections
  linkedSectionIds?: string[]              // Currently exists, unused
  
  // NEW: Bidirectional link metadata
  backlinkedFrom?: string[]                // Sections that link to this one
  linkMetadata?: {
    [targetSectionId: string]: {
      context?: string                     // Where in text the link appears
      createdAt: Date
      type: 'REFERENCES' | 'EXTENDS' | 'CONTRADICTS' | 'SYNTHESIZES'
    }
  }
}

// types/research-kg.ts - Add wiki section relationship type

export type WikiLinkType = 
  | 'REFERENCES'      // Section A cites findings used in Section B
  | 'EXTENDS'         // Section B extends theory/method in Section A
  | 'CONTRADICTS'     // Sections contradict each other
  | 'SYNTHESIZES'     // Section B synthesizes multiple ideas from Section A
  | 'PREREQUISITE'    // Section A must be understood before Section B

export interface WikiLinkEdge {
  id: string
  fromSectionId: string
  toSectionId: string
  type: WikiLinkType
  context?: string                    // Text snippet showing link
  createdAt: Date
  updatedAt: Date
}

// types/research-kg.ts - Enhance to include wiki relationships

export interface ResearchGraph {
  nodes: {
    findings: FindingCard[]
    wikiSections: WikiSection[]
  }
  edges: {
    findingToFinding: KnowledgeRelationship[]
    wikiToWiki: WikiLinkEdge[]
    findingToWiki: FindingToWikiEdge[]    // New
  }
  lastExtractionAt: Date
  metadata?: {
    beamWidth?: number
    innovationPoints?: string[]
  }
}

// New: Edges from findings to wiki sections that cite them
export interface FindingToWikiEdge {
  id: string
  findingId: string
  wikiSectionId: string
  citationContext?: string          // How it's cited
  confidenceWeight: number          // How strongly it supports the wiki section
  createdAt: Date
}
```

---

## 3. Backlinking Features

### 3.1 Wiki Section Editor Enhancements

**Markdown Link Syntax** (Obsidian-style):
```markdown
## Disease Mechanism

The [[target disease mechanism]] involves several pathways...

This is supported by evidence from [[relevant findings]].

Contrast with [[alternative hypothesis]].
```

**Link Creation UI**:
- As user types `[[`, show autocomplete of:
  - Other wiki sections in current notebook
  - Findings by title
  - Entities extracted from findings
- Clicking suggestion inserts wiki link
- Backlinks panel shows who links to this section

### 3.2 Backlinks Panel

Display in right sidebar when viewing a wiki section:
```
Backlinks (3)
├── Drug Efficacy Profile → links here via [[mechanism]]
├── Safety Analysis → mentions in evidence synthesis
└── Regulatory Strategy → prerequisite reading

Unlinked Mentions (2)
├── "mechanism" appears in Trial Design but not linked
└── "target" appears in biomarker profile but not linked
```

### 3.3 Link Types with Visual Indicators

When creating a link, user selects type:
- **REFERENCES**: "This section cites findings about..."
- **EXTENDS**: "This section extends the theory in..."
- **CONTRADICTS**: "This section offers alternative view to..."
- **SYNTHESIZES**: "This section synthesizes multiple ideas from..."
- **PREREQUISITE**: "Understanding requires first reading..."

Each type has distinct visual in graph (color, arrow style, label).

---

## 4. Graph Visualization Enhancements

### Current Components

| Component | Purpose | Uses |
|-----------|---------|------|
| `ResearchGraph.tsx` | 2D force graph with react-force-graph-2d | Basic navigation |
| `ResearchGraphSurface.tsx` | Advanced with focus mode and legend | Main display |
| `ResearchGraphView.tsx` | ReactFlow-based with nodes + edges | Semantic network |

### Proposed View Modes

#### 4.1 **Global Knowledge Map** (Current)
- All findings + all wiki sections
- All finding-finding edges
- All wiki-wiki edges
- All finding→wiki edges
- Node colors: Primary (wiki), Indigo (findings)
- Edge colors by type (baseline, extension, etc.)

#### 4.2 **Focused Evidence Trail** (New)
- Start from a wiki section
- Show only:
  - The wiki section (center)
  - Findings it cites (one ring)
  - Wiki sections that cite those findings (second ring)
  - Relationships between all three
- Highlight citation paths with directionality

#### 4.3 **Backlinking Tree** (New)
- Tree/hierarchical view of wiki section relationships
- Root = selected section
- Children = sections it links to
- Parents = sections linking to it
- Similar to Roam Research's outline view

#### 4.4 **Evidence Provenance** (New)
- Show a finding → "how it's used" → wiki sections
- Animated flow from source → synthesis
- Shows confidence decay along path
- Useful for "ground truth" verification

#### 4.5 **Semantic Clusters** (New)
- Group findings by shared semantic role (extension cluster, baseline cluster, etc.)
- Show inter-cluster connections
- Collapse/expand clusters for overview/detail

### Implementation: Enhanced ResearchGraphSurface

```typescript
interface GraphViewMode = 
  | 'GLOBAL'              // All nodes, all edges
  | 'FOCUSED_TRAIL'       // From wiki section out
  | 'BACKLINK_TREE'       // Hierarchical wiki relationships
  | 'EVIDENCE_FLOW'       // Finding → synthesis flow
  | 'SEMANTIC_CLUSTERS'   // Grouped by relationship role

interface EnhancedGraphProps {
  viewMode: GraphViewMode
  focusedSectionId?: string     // For FOCUSED_TRAIL mode
  showFindingLabels?: boolean
  showWikiLabels?: boolean
  highlightPath?: string[]       // Node IDs to highlight
  confidenceThreshold?: number   // Hide edges below this
}
```

---

## 5. User Workflows

### Workflow 1: Create Backlinkage

```
User viewing "Drug Mechanism" wiki section
→ In editor, types: "Contrast with [[Alternative Mechanism]]"
→ System shows autocomplete
→ User selects "Alternative Mechanism" section
→ System inserts: [[Alternative Mechanism|CONTRADICTS]]
→ Link appears bidirectionally in graph
→ Both sections now show backlinks
```

### Workflow 2: Follow Evidence Trail

```
User viewing "Clinical Efficacy" wiki section
→ Clicks "Show Evidence Trail" button
→ Graph zooms to FOCUSED_TRAIL mode
→ Center: "Clinical Efficacy" section
→ Ring 1: 5 findings it cites
→ Ring 2: 2 other wiki sections citing same findings
→ User can click any finding to see abstract
→ Can follow trail to understand reasoning
```

### Workflow 3: Discover Related Research

```
User viewing "Disease Mechanism" wiki section
→ Looks at Backlinks panel
→ Sees "Biomarker Discovery" section links here
→ Clicks to navigate to Biomarker section
→ Graph switches focus to new section
→ Can now see relationships from biomarker perspective
```

### Workflow 4: Build Research Map

```
User creating new notebook on "Drug Safety"
→ Gradually adds findings and creates wiki sections
→ Each wiki section naturally links to related sections
→ Over time, backlinking creates a knowledge map
→ User can "zoom out" to see full graph
→ Identify gaps, clusters, and key concepts
```

---

## 6. Implementation Roadmap

### Phase 1: Data Layer (Week 1)
- [ ] Extend WikiSection type with link metadata
- [ ] Create WikiLinkEdge and FindingToWikiEdge types
- [ ] Add SQLite schema for wiki links
- [ ] Update CRUD actions in `native-notebook-actions.ts`

### Phase 2: Editor Integration (Week 2)
- [ ] Create WikiLinkInput component for markdown link syntax
- [ ] Implement `[[...]]` autocomplete
- [ ] Add link type selector UI
- [ ] Backlinks panel component

### Phase 3: Graph Enhancements (Week 2-3)
- [ ] Update ResearchGraphSurface to show wiki-wiki edges
- [ ] Implement view mode switching (Global, Focused, etc.)
- [ ] Add visual indicators for link types
- [ ] Focus mode with evidence trail highlighting

### Phase 4: Navigation Features (Week 3)
- [ ] Breadcrumb navigation between linked sections
- [ ] Related sections sidebar
- [ ] Citation context display (show excerpt where link appears)
- [ ] Deep link support (URL-based graph navigation)

### Phase 5: Advanced Visualization (Week 4)
- [ ] Semantic cluster grouping
- [ ] Evidence flow animation
- [ ] Interactive legend with filtering
- [ ] Export graph as image/SVG

---

## 7. Technical Design Decisions

### Why Add Wiki-Wiki Edges Separately?

**Rationale**: Wiki sections have different semantics than findings
- Findings are immutable facts from sources
- Wiki sections are human-created syntheses
- Link types differ (findings relate via semantic roles, wiki sections relate via meaning)
- Performance: Finding-finding extraction is O(n²), wiki-wiki links are user-created

### Why Not Just Use linkedSectionIds?

**Current Problem**: `linkedSectionIds` is a one-way list
- Adding A→B doesn't create B→A
- No metadata about link type or context
- Can't show link in editor (no syntax/position info)
- Not suitable for graph visualization

**Solution**: Use WikiLinkEdge with full relationship metadata

### Graph Storage Architecture

```
SQLite Tables:
├── research_notebooks
├── findings
├── wiki_sections
├── kg_edges (finding-finding, via KnowledgeRelationship)
├── wiki_links (wiki-wiki, via WikiLinkEdge)        [NEW]
└── finding_wiki_links (finding-wiki, via FindingToWikiEdge)  [NEW]
```

Performance consideration:
- Denormalize `finding_wiki_links` from wiki section sourceIds
- One edge per citation, computed on wiki synthesis

### UI State Management

Extend `research-graph-context.tsx`:
```typescript
interface ResearchGraphContextType {
  // ... existing ...
  
  // Wiki link operations
  addWikiLink: (edge: WikiLinkEdge) => Promise<void>
  removeWikiLink: (id: string) => Promise<void>
  
  // Backlink queries
  getBacklinks: (sectionId: string) => WikiLinkEdge[]
  getFindingCitations: (findingId: string) => FindingToWikiEdge[]
  
  // Visualization
  viewMode: GraphViewMode
  setViewMode: (mode: GraphViewMode) => void
  focusedSectionId: string | null
  setFocusedSectionId: (id: string | null) => void
}
```

---

## 8. Integration with Existing Components

### ObsidianShell Updates
- Add backlinks panel in right pane
- Surface link creation UI in editor
- Wire graph viewMode switching to toolbar buttons

### WikiSection Editor Updates
- Markdown link parsing (e.g., `[[Section Name|LINK_TYPE]]`)
- Autocomplete on `[[`
- Visual rendering of links (clickable, colored by type)

### ResearchGraphSurface Updates
- Accept new graph structure with wiki-wiki edges
- Implement view mode filtering
- Add legend for wiki link types

---

## 9. Example Graph Structure After Implementation

```
Notebook: "Diabetes Drug Efficacy"

Nodes:
├── FINDING: PubMed-2024-001 (Publication A)
├── FINDING: NCT-123456 (Clinical Trial)
├── FINDING: Patent-XYZ
├── WIKI: Drug Mechanism (synthesizes above)
├── WIKI: Safety Profile (extends Drug Mechanism)
└── WIKI: Clinical Strategy (prerequisite: Drug Mechanism + Safety)

Edges:
├── Finding-Finding:
│   ├── Pub-A --support--> Trial (trial validates pub)
│   └── Patent --extension--> Pub-A (implementation of theory)
│
├── Wiki-Wiki:
│   ├── Drug Mechanism --EXTENDS--> Safety Profile
│   └── Safety Profile --PREREQUISITE--> Clinical Strategy
│
└── Finding-Wiki:
    ├── Pub-A --cites--> Drug Mechanism (0.9 strength)
    ├── Trial --cites--> Drug Mechanism (0.85 strength)
    ├── Pub-A --cites--> Safety Profile (0.6 strength)
    └── Patent --cites--> Clinical Strategy (0.7 strength)
```

---

## 10. Success Metrics

✅ **Backlinking**
- User can create wiki-wiki links with 1 click
- Backlinks panel shows all links to a section
- Links are bidirectional and update in real-time

✅ **Graph Visualization**
- Graph renders 100+ nodes smoothly
- View mode switching is instant
- Focus mode highlights evidence trails clearly

✅ **Navigation**
- Users can follow links between sections in graph
- Citation context is visible on hover
- Breadcrumb shows path through linked sections

✅ **Discovery**
- Graph clusters identify related research areas
- Users discover unexpected connections via graph
- Evidence provenance is always traceable

