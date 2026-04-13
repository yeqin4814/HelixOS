# Research Notebook Conceptual Hierarchy Design

## Overview

The Research Notebook system adopts Obsidian's vault/notebook/note paradigm, adapted for scientific research in Helix OS. This hierarchy enables users to organize evidence, synthesize findings, and generate research insights systematically.

---

## 1. Vault Concept

**Definition**: A user's complete research workspace and knowledge library.

**Current Implementation**: Implicit (single active user per session)

**Characteristics**:
- Contains all notebooks, findings, wiki sections, and relationships
- Represents the totality of a researcher's knowledge base
- Provides global search/discovery across all evidence
- Maintains a unified knowledge graph of semantic relationships

**Responsibilities**:
- Coordinate discovery across multiple data sources (Oracle, PubMed, internal docs, web)
- Maintain global relationship graph
- Track research history and evidence lineage
- Support export/backup of entire workspace

**Future State**:
```
Vault
├── activeNotebook: ResearchNotebook
├── notebooks: ResearchNotebook[]
├── globalGraph: KnowledgeGraph  // All KG edges across all notebooks
├── search: (query) => FindingCard[]  // Searches across all sources
└── sources: IResearchSource[]  // PubMed, Oracle, internal docs, web
```

---

## 2. Notebook Concept

**Definition**: A bounded collection of research focused on a specific topic, hypothesis, or project.

**Current Implementation**: `ResearchNotebook` in `types/research.ts`

**Characteristics**:
- Thematic grouping (e.g., "Diabetes Drug Efficacy", "COVID-19 Variants", "Gene Therapy Safety")
- Contains findings, notes, wiki sections, and local KG relationships
- Has metadata (creation date, description, intent manifest)
- Generates synthesized insights and strategic briefs

**Structure**:
```typescript
ResearchNotebook {
  id: string                          // Unique identifier
  name: string                        // "Diabetes Drug Efficacy"
  description?: string                // Research scope/intent
  intentManifest?: string             // AI-generated research direction
  
  // Evidence Layer
  findings: FindingCard[]             // Collected from external sources
  nativeNotes: NativeResearchNote[]   // Manual user notes
  
  // Synthesis Layer
  wikiSections: WikiSection[]         // AI-synthesized knowledge
  
  // Graph Layer
  graphData: GraphData {
    nodes: GraphNode[]                // Findings + Wiki sections
    links: GraphEdge[]                // Semantic relationships
  }
  
  createdAt: Date
}
```

**Lifecycle**:
1. **Creation**: User starts new research project
2. **Discovery**: Search and add findings from external sources
3. **Organization**: Create native notes, annotate findings
4. **Synthesis**: Generate wiki sections from evidence
5. **Insights**: Extract strategic briefs and hypotheses
6. **Sharing**: Export findings and synthesis

---

## 3. Note Concept (Three Types)

The notebook contains three distinct note types, each with specific purposes:

### 3.1 Native Research Note
**Purpose**: User's own notes, annotations, and observations

**Current Implementation**: `NativeResearchNote` in `types/research.ts`

```typescript
NativeResearchNote {
  id: string
  notebookId: string
  
  // Content
  title: string
  content: string                     // Markdown support
  
  // Source Tracking
  sourceType: 'upload' | 'url' | 'manual'
  sourceLabel?: string                // User's label
  sourceUrl?: string                  // Link to original
  fileName?: string                   // For uploaded files
  mimeType?: string                   // PDF, DOCX, etc.
  
  // Metadata
  nativeMetadata?: Record<string, unknown>  // User-defined tags, etc.
  createdAt: Date
  updatedAt: Date
}
```

**Use Cases**:
- Manual research notes ("Interesting finding about X mechanism")
- Uploaded research papers or documents
- Web article clippings
- Experimental observations
- Personal hypotheses

---

### 3.2 Evidence Finding Card
**Purpose**: Structured external evidence from curated sources

**Current Implementation**: `FindingCard` in `types/research.ts`

```typescript
FindingCard {
  id: string
  sourceId?: string                   // ID from external source (PubMed, clinical trial)
  
  // Metadata
  type: 'publication' | 'clinical_trial' | 'patent' | 'grant' | 'dataset'
  title: string
  authors?: string
  source: string                      // Journal, registry, etc.
  year?: number
  url?: string
  
  // Clinical Context
  nctId?: string                      // NCT identifier for trials
  status?: string                     // Trial status: Active, Completed, etc.
  
  // Content & Analysis
  findings: string                    // Summary of findings
  entities: string[]                  // Extracted entities (genes, diseases, drugs)
  relevance: number                   // Score 0-1
  
  // Intelligence
  analytics?: ResearchAnalytics {
    citations?: number
    impactFactor?: number
    methodology?: string
    confidence?: number
    weights: {
      recency: number
      authority: number
      semantic_fit: number
      clinical_impact: number
    }
  }
  
  createdAt?: Date
}
```

**Characteristics**:
- Immutable (sourced from external authority)
- Standardized fields for comparison
- Rich metadata for filtering/ranking
- Trackable to original source

**Use Cases**:
- PubMed publications
- ClinicalTrials.gov entries
- Patent filings
- Research grants
- Public datasets

---

### 3.3 Wiki Section
**Purpose**: Synthesized knowledge derived from evidence

**Current Implementation**: `WikiSection` in `types/research.ts`

```typescript
WikiSection {
  id: string
  
  // Content
  title: string
  content: string                     // Markdown with citations
  sectionType?: 'SUMMARY' | 'PROFILE' | 'SOP' | 'INSIGHT'
  
  // Evidence Tracking
  sourceIds: string[]                 // Links to FindingCard IDs
  
  // Synthesis Metadata
  agentId?: string                    // Which synthesis agent created this
  confidence: number                  // 0-1 synthesis confidence
  uncertaintyNotes?: string           // Known gaps or disputes
  
  // Relationships
  linkedSectionIds?: string[]         // Links to other wiki sections (backlinking)
  
  // Audit Trail
  metadata?: {
    confidence: number
    lastUpdated: string
    sourcesCount: number
  }
  updatedAt: Date
}
```

**Section Types**:
- **SUMMARY**: Overview of a topic based on multiple sources
- **PROFILE**: Detailed entity profile (drug, disease, mechanism)
- **SOP**: Standard operating procedure synthesized from best practice findings
- **INSIGHT**: Strategic insight or novel connection across sources

**Characteristics**:
- Generated by AI synthesis (but human-editable)
- Maintains citation linkage to source findings
- Supports backlinking to other wiki sections
- Tracks confidence and uncertainty
- Versioned (audit trail)

**Use Cases**:
- Mechanistic understanding of drug targets
- Disease profile summaries
- Clinical trial inclusion/exclusion rationales
- Safety signal analyses
- Regulatory guidance interpretations

---

## 4. Hierarchical Relationships

```
Vault (Entire Research Workspace)
│
├── ResearchNotebook #1 (Diabetes Drug Efficacy)
│   │
│   ├── FindingCard[] (Evidence from sources)
│   │   ├── Publication from PubMed
│   │   ├── Clinical Trial from ClinicalTrials.gov
│   │   └── Patent from USPTO
│   │
│   ├── NativeResearchNote[] (User notes)
│   │   ├── Manual note: "Consider mechanism X"
│   │   ├── Uploaded PDF: research paper
│   │   └── Web clipping: regulatory guidance
│   │
│   ├── WikiSection[] (Synthesized knowledge)
│   │   ├── PROFILE: Drug X mechanism
│   │   ├── SUMMARY: Current clinical efficacy
│   │   ├── SOP: Trial design rationale
│   │   └── INSIGHT: Unexpected drug-disease interaction
│   │
│   └── GraphData (Relationships)
│       ├── Nodes: All findings + wiki sections
│       └── Edges: REFERENCES, SIMILAR, EVIDENCE_FOR, etc.
│
├── ResearchNotebook #2 (COVID-19 Variants)
│   └── (same structure as above)
│
└── GlobalGraph (KG relationships across all notebooks)
    ├── Cross-notebook connections
    └── Global knowledge synthesis
```

---

## 5. Conceptual Workflows

### 5.1 Evidence Discovery Workflow
```
User starts notebook → Search PubMed/Oracle/Internal Docs
→ Browse findings in Discovery pane
→ Select relevant findings
→ Add to notebook
→ KG extracts relationships → Graph updates
```

### 5.2 Synthesis Workflow
```
Findings collected in notebook
→ User selects subset for synthesis
→ Hits "Synthesize" button
→ AI creates wiki section from findings
→ Wiki section appears with citations
→ User can edit/refine
```

### 5.3 Backlinking Workflow (Future)
```
Editor creates link to another wiki section: [[Disease Mechanism]]
→ Link appears as bidirectional
→ Graph shows connection
→ Can navigate related research
```

### 5.4 Evidence Annotation Workflow (Future)
```
User highlights text in wiki section → Adds annotation
→ Annotation linked to specific finding
→ Creates evidence trail
→ Exportable with citations
```

---

## 6. Integration Points with External Data Sources

### 6.1 Oracle Search (Current)
- Discovery scout searches internal oracle database
- Returns findings of type: publication, clinical_trial, dataset
- Metadata: relevance score, entities, analytics

### 6.2 PubMed (To Implement)
- Direct API integration for publications
- Returns structured FindingCard with:
  - PMID, title, authors, journal, year
  - Abstract (as findings text)
  - Extracted entities (genes, drugs, diseases)
  - Citation count, impact factor

### 6.3 Internal Documentation (To Implement)
- Search internal knowledge base
- Returns notes, SOPs, regulatory documents
- Link findings back to internal source

### 6.4 Trusted Web Resources (To Implement)
- Curated list of safe external sources
- FDA, EMA, NICE guidance documents
- Academic repositories (bioRxiv, medRxiv)
- Return structured findings with source validation

---

## 7. Key Design Principles

1. **Source Transparency**: Always know where evidence originated
2. **Evidence Traceability**: Wiki sections link back to findings
3. **Immutability of Sources**: FindingCard never changes (reflects original)
4. **Human Editable Synthesis**: Wiki sections can be refined by users
5. **Semantic Relationships**: Graph captures explicit and latent connections
6. **Progressive Disclosure**: Simple UI with advanced features available
7. **Research Reproducibility**: Full audit trail of decisions and sources

---

## 8. Type Safety & Type Extensions

Current types in `types/research.ts` are well-structured. Recommended additions:

```typescript
// For Vault concept
export interface ResearchVault {
  id: string
  userId: string
  notebooks: ResearchNotebook[]
  globalGraph: GraphData
  settings: VaultSettings
}

// For source abstraction
export type ResearchSourceType = 'oracle' | 'pubmed' | 'internal' | 'web'

export interface FindingMetadata extends FindingCard {
  sourceType: ResearchSourceType
  trustLevel: 'trusted' | 'curated' | 'user-submitted'
  discoveryDate: Date
  synthesisCount: number  // How many wiki sections cite this
}

// For evidence annotations (future)
export interface EvidenceAnnotation {
  id: string
  findingId: string
  wikiSectionId: string
  highlightText: string
  note?: string
  createdAt: Date
}
```

---

## 9. Next Steps

1. ✅ **Design vault/notebook/note hierarchy** (THIS STEP)
2. Plan backlinking and graph visualization system
3. Design integration architecture for PubMed and internal docs
4. Create abstract data source interface
5. Implement PubMed source adapter
6. Add evidence annotation system
7. Enhance UI for backlinking visualization

