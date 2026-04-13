# Integration Architecture: PubMed, Med MCP & Internal Docs

## Executive Summary

The Research Notebook already has **PubMed and Med MCP tools configured**. This document designs:
1. How to **abstract** these sources behind a clean interface
2. How to **integrate internal documentation search**
3. How to **add trusted web resource discovery**
4. How to maintain **SOLID principles** while plugging new sources
5. A **roadmap** to convert the current discovery-actions into a pluggable system

---

## 1. Current State: What's Already Built

### Existing MCP Tools ✅

**Medical MCP** (`lib/agents/tools/medical-mcp.ts`)
- `medicalSearch()` - Multi-source search (PubMed, Cochrane, ClinicalTrials.gov, Google Scholar)
- `searchClinicalTrials()` - ClinicalTrials.gov search
- `getDrugDetailsByLabel()` - FDA drug labeling
- `getHealthStats()` - WHO statistics

**PubMed Tools** (`lib/agents/tools/pubmed.ts`)
- `pubmedSearch()` - Search PubMed for PMIDs
- `fetchPubMedDetails()` - Get title, abstract, journal, authors for PMIDs
- `fetchPubMedFullText()` - Retrieve Open Access full text via PMC

**Orchestration** (`lib/agents/discovery/librarian-graph.ts`)
- LangGraph state machine with multiple discovery nodes
- Planning node that routes to appropriate search tools
- Separate nodes for PubMed, trials, WHO, drug info, and Medical MCP

### Current Discovery Flow ✅

```
User query
  ↓
oracleSearch() in discovery-actions.ts
  ↓
Parallel execution:
  ├── pubmedSearch() → PMIDs → fetchPubMedDetails() → FindingCard[]
  ├── searchClinicalTrials() → ClinicalTrials.gov records → FindingCard[]
  └── [WHO stats and drug info available but underutilized]
  ↓
Results aggregated, relevance scored, returned to UI
```

### What's Missing ❌

1. **Abstraction Layer**: Sources are hardcoded in `discovery-actions.ts`
2. **Internal Doc Search**: No way to search internal documentation
3. **Trusted Web Resources**: No concept of validated external sources
4. **Source Registry**: Can't easily add/remove/configure sources
5. **SOLID Compliance**: Tightly coupled to specific tools

---

## 2. Proposed Architecture: Abstract Research Source Interface

### 2.1 Core Abstraction Layer

```typescript
// lib/services/research-source/types.ts

export type ResearchSourceType = 
  | 'pubmed' 
  | 'clinical_trials' 
  | 'internal_docs' 
  | 'fda_drug_labels'
  | 'who_statistics'
  | 'trusted_web'

export type TrustLevel = 'trusted' | 'curated' | 'user-submitted'

export interface ResearchSourceMetadata {
  id: ResearchSourceType
  name: string
  description: string
  icon?: string
  trustLevel: TrustLevel
  rateLimit?: {
    requestsPerMinute: number
    cacheHours: number
  }
  enabled: boolean
}

/**
 * Abstract interface for any research data source.
 * Implementations: PubMedSource, MedicalMcpSource, InternalDocSource, WebSource
 */
export interface IResearchSource {
  // Metadata
  getMetadata(): ResearchSourceMetadata
  
  // Search
  search(query: string, filters?: SearchFilters): Promise<FindingCard[]>
  
  // Retrieval
  getById(sourceId: string): Promise<FindingCard | null>
  
  // Optional: Rich fetch (full text, related articles, etc.)
  enrichFinding?(finding: FindingCard): Promise<Partial<FindingCard>>
  
  // Health check
  isHealthy(): Promise<boolean>
}

export interface SearchFilters {
  limit?: number
  offset?: number
  yearFrom?: number
  yearTo?: number
  language?: string
  sortBy?: 'relevance' | 'recency' | 'authority'
  [key: string]: any
}
```

### 2.2 Source Implementations

#### A. PubMed Source

```typescript
// lib/services/research-source/sources/pubmed-source.ts

export class PubMedSource implements IResearchSource {
  getMetadata(): ResearchSourceMetadata {
    return {
      id: 'pubmed',
      name: 'PubMed',
      description: 'National Library of Medicine biomedical literature',
      trustLevel: 'trusted',
      rateLimit: { requestsPerMinute: 3, cacheHours: 24 },
      enabled: true
    }
  }

  async search(query: string, filters?: SearchFilters): Promise<FindingCard[]> {
    const pmidResults = await pubmedSearch.execute({
      query,
      maxResults: filters?.limit || 30
    })
    
    const pmids = pmidResults.pmids.slice(0, filters?.limit || 30)
    const details = await fetchPubMedDetails.execute({ pmids })
    
    return details.papers.map(paper => ({
      id: paper.pmid,
      sourceId: paper.pmid,
      type: 'publication',
      title: paper.title,
      authors: paper.authors?.join(', '),
      source: paper.journal || 'PubMed',
      year: new Date(paper.pubDate).getFullYear(),
      findings: paper.abstract || '',
      entities: extractEntities(paper.abstract), // NLP extraction
      url: `https://pubmed.ncbi.nlm.nih.gov/${paper.pmid}`,
      relevance: 0.85,
      analytics: {
        impactFactor: estimateImpactFactor(paper.journal),
        citations: 0 // Could fetch from Semantic Scholar API
      }
    }))
  }

  async getById(pmid: string): Promise<FindingCard | null> {
    const details = await fetchPubMedDetails.execute({ pmids: [pmid] })
    if (!details.papers[0]) return null
    return // ... same mapping as search()
  }

  async enrichFinding(finding: FindingCard): Promise<Partial<FindingCard>> {
    if (!finding.sourceId) return {}
    
    // Fetch full text if available
    const fullText = await fetchPubMedFullText.execute({ 
      pmid: finding.sourceId 
    })
    
    return {
      findings: fullText?.text || finding.findings
    }
  }

  async isHealthy(): Promise<boolean> {
    try {
      await fetch('https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi?db=pubmed&term=test&retmax=1&retmode=json')
      return true
    } catch { return false }
  }
}
```

#### B. Clinical Trials Source

```typescript
// lib/services/research-source/sources/clinical-trials-source.ts

export class ClinicalTrialsSource implements IResearchSource {
  getMetadata(): ResearchSourceMetadata {
    return {
      id: 'clinical_trials',
      name: 'ClinicalTrials.gov',
      description: 'U.S. clinical study registry and results database',
      trustLevel: 'trusted',
      rateLimit: { requestsPerMinute: 5, cacheHours: 12 },
      enabled: true
    }
  }

  async search(query: string, filters?: SearchFilters): Promise<FindingCard[]> {
    const results = await medicalMcp.searchClinicalTrials.execute({
      query,
      limit: filters?.limit || 15
    })
    
    return results.map(trial => ({
      id: trial.nctId,
      sourceId: trial.nctId,
      type: 'clinical_trial',
      title: trial.title,
      source: 'ClinicalTrials.gov',
      year: new Date(trial.enrollmentDate).getFullYear(),
      findings: trial.description || trial.briefSummary,
      entities: extractEntities(trial.briefSummary),
      nctId: trial.nctId,
      status: trial.recruitmentStatus,
      url: `https://clinicaltrials.gov/study/${trial.nctId}`,
      relevance: 0.80
    }))
  }

  // ... similar getById, enrichFinding, isHealthy ...
}
```

#### C. Internal Documentation Source (NEW)

```typescript
// lib/services/research-source/sources/internal-docs-source.ts

export class InternalDocsSource implements IResearchSource {
  private db: Database  // Reference to SQLite database
  
  constructor(database: Database) {
    this.db = database
  }

  getMetadata(): ResearchSourceMetadata {
    return {
      id: 'internal_docs',
      name: 'Internal Documentation',
      description: 'Organization internal research docs, SOPs, regulatory guidance',
      trustLevel: 'curated',
      rateLimit: { requestsPerMinute: 100, cacheHours: 1 },
      enabled: true
    }
  }

  async search(query: string, filters?: SearchFilters): Promise<FindingCard[]> {
    // Full-text search against internal_documents table
    const docs = await this.db
      .selectFrom('internal_documents')
      .selectAll()
      .where((eb) => {
        return eb('title', 'like', `%${query}%`)
          .or('content', 'like', `%${query}%`)
          .or('tags', 'like', `%${query}%`)
      })
      .limit(filters?.limit || 20)
      .execute()
    
    return docs.map(doc => ({
      id: `internal_${doc.id}`,
      sourceId: doc.id,
      type: 'internal_document',
      title: doc.title,
      authors: doc.author || 'Internal',
      source: 'Internal Docs',
      year: new Date(doc.createdAt).getFullYear(),
      findings: doc.content.substring(0, 1000),  // Summary
      entities: extractEntities(doc.content),
      url: `/docs/${doc.id}`,
      relevance: calculateTfIdfRelevance(query, doc.content),
      analytics: {
        citations: await this.getCitationCount(doc.id)
      }
    }))
  }

  // ... getById, enrichFinding, isHealthy ...
}
```

#### D. Trusted Web Resources Source (FUTURE)

```typescript
// lib/services/research-source/sources/trusted-web-source.ts

export class TrustedWebSource implements IResearchSource {
  private trustedDomains = [
    'fda.gov',
    'ema.europa.eu',
    'nice.org.uk',
    'bioarxiv.org',
    'medrxiv.org',
    'cochrane.org',
    'who.int',
    'cms.gov'
  ]

  getMetadata(): ResearchSourceMetadata {
    return {
      id: 'trusted_web',
      name: 'Trusted Web Resources',
      description: 'Validated regulatory and academic web sources',
      trustLevel: 'trusted',
      rateLimit: { requestsPerMinute: 2, cacheHours: 48 },
      enabled: false  // TODO: Enable when implementation complete
    }
  }

  async search(query: string, filters?: SearchFilters): Promise<FindingCard[]> {
    // Search across validated domains using Google Custom Search or similar
    const results = await searchTrustedDomains(query, this.trustedDomains)
    
    return results.map(result => ({
      id: `web_${result.id}`,
      sourceId: result.url,
      type: 'web_resource',
      title: result.title,
      source: new URL(result.url).hostname,
      year: new Date(result.lastModified).getFullYear(),
      findings: result.snippet,
      entities: extractEntities(result.snippet),
      url: result.url,
      relevance: result.score
    }))
  }

  // ... getById, enrichFinding, isHealthy ...
}
```

### 2.3 Source Registry & Manager

```typescript
// lib/services/research-source/source-registry.ts

export class ResearchSourceRegistry {
  private sources: Map<ResearchSourceType, IResearchSource> = new Map()
  private configuration: Map<ResearchSourceType, boolean> = new Map()

  register(source: IResearchSource) {
    const metadata = source.getMetadata()
    this.sources.set(metadata.id, source)
    this.configuration.set(metadata.id, metadata.enabled)
  }

  getSource(id: ResearchSourceType): IResearchSource | undefined {
    return this.sources.get(id)
  }

  getAllSources(): IResearchSource[] {
    return Array.from(this.sources.values())
      .filter(s => this.configuration.get(s.getMetadata().id) !== false)
  }

  enableSource(id: ResearchSourceType) {
    this.configuration.set(id, true)
  }

  disableSource(id: ResearchSourceType) {
    this.configuration.set(id, false)
  }

  async searchAll(
    query: string,
    filters?: SearchFilters
  ): Promise<{ source: ResearchSourceType, findings: FindingCard[] }[]> {
    const sources = this.getAllSources()
    
    // Parallel search across all enabled sources
    const results = await Promise.allSettled(
      sources.map(async (source) => ({
        source: source.getMetadata().id,
        findings: await source.search(query, filters)
      }))
    )

    return results
      .filter(r => r.status === 'fulfilled')
      .map(r => (r as PromiseFulfilledResult<any>).value)
  }
}

// Global registry instance
export const researchSourceRegistry = new ResearchSourceRegistry()

// Initialize with built-in sources
researchSourceRegistry.register(new PubMedSource())
researchSourceRegistry.register(new ClinicalTrialsSource())
researchSourceRegistry.register(new InternalDocsSource(db))
researchSourceRegistry.register(new TrustedWebSource())
```

---

## 3. Refactored Discovery Flow

### Before (Current)
```
useDiscoveryScout()
  → handleSearch()
    → oracleSearch() [hardcoded to PubMed + Med MCP]
      → pubmedSearch() + searchClinicalTrials()
        → aggregate results
          → return FindingCard[]
```

### After (Proposed)
```
useDiscoveryScout()
  → handleSearch(query, sourceFilter?)
    → researchSourceRegistry.searchAll(query)
      ├─ PubMedSource.search()
      ├─ ClinicalTrialsSource.search()
      ├─ InternalDocsSource.search()
      └─ [TrustedWebSource.search() if enabled]
        → aggregate + score across sources
          → return { source, findings }[]
```

### Updated Server Action

```typescript
// lib/actions/research/discovery-actions.ts - REFACTORED

export async function oracleSearch(query: {
  query: string
  mission_id?: string
  metadata?: any
}) {
  logger.info(`[ORACLE] Discovery scout: ${query.query}`)

  try {
    // Get enabled sources
    const sources = researchSourceRegistry.getAllSources()
    
    // Multi-source parallel search
    const searchResults = await Promise.allSettled(
      sources.map(source =>
        source.search(query.query, {
          limit: query.metadata?.limit || 30,
          sortBy: mapMissionToSort(query.mission_id)
        })
      )
    )

    // Aggregate findings
    const findings: FindingCard[] = []
    searchResults.forEach((result, idx) => {
      if (result.status === 'fulfilled') {
        findings.push(...result.value)
      } else {
        logger.warn(`Source ${idx} search failed: ${result.reason}`)
      }
    })

    // Score and sort findings
    const scored = scoreFindings(findings, query.mission_id)
    
    return {
      success: true,
      findings: scored.slice(0, query.metadata?.limit || 50)
    }
  } catch (error) {
    logger.error(`[ORACLE] Search failed: ${error}`)
    return { success: false, error: String(error) }
  }
}
```

---

## 4. Hook Updates for Multi-Source Discovery

```typescript
// lib/hooks/use-discovery-scout.ts - UPDATED

export function useDiscoveryScout() {
  const [results, setResults] = useState<Array<{
    source: ResearchSourceType
    findings: FindingCard[]
  }>>([])
  const [isSearching, setIsSearching] = useState(false)
  const [activeSourcesFilter, setActiveSourcesFilter] = useState<ResearchSourceType[]>([
    'pubmed',
    'clinical_trials',
    'internal_docs'
  ])

  const handleSearch = async (query: string) => {
    try {
      setIsSearching(true)
      setResults([])
      
      const result = await oracleSearch({ query })
      
      if (result.success) {
        setResults(result.findings || [])
        return result.findings
      } else {
        throw new Error(result.error)
      }
    } catch (err: any) {
      sonnerToast.error(`Discovery failed: ${err.message}`)
      return []
    } finally {
      setIsSearching(false)
    }
  }

  return {
    results,           // Now returns grouped by source
    setResults,
    isSearching,
    handleSearch,
    activeSourcesFilter,
    setActiveSourcesFilter
  }
}
```

---

## 5. UI Integration Points

### 5.1 Discovery UI Updates

The Discovery pane in ObsidianShell should show:
- **Source selector tabs**: PubMed | Trials | Internal Docs | Web
- **Results grouped by source** with visual indicators
- **Trust badge** on each finding (trusted/curated/user-submitted)
- **Source attribution** clearly visible

### 5.2 Example Grouped Results Display

```typescript
// Current flat list:
// [Publication A, Trial B, Publication C, ...]

// After refactoring (grouped):
// {
//   pubmed: {
//     source: "PubMed",
//     findings: [Publication A, Publication C, ...],
//     count: 42
//   },
//   clinical_trials: {
//     source: "ClinicalTrials.gov",
//     findings: [Trial B, Trial D, ...],
//     count: 8
//   },
//   internal_docs: {
//     source: "Internal Docs",
//     findings: [SOP X, Guidance Y, ...],
//     count: 3
//   }
// }
```

---

## 6. Database Schema for Internal Docs

```sql
-- Internal documentation storage
CREATE TABLE IF NOT EXISTS internal_documents (
  id TEXT PRIMARY KEY,
  notebookId TEXT NOT NULL,
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  summary TEXT,
  
  -- Metadata
  author TEXT,
  docType VARCHAR(50),  -- 'SOP', 'Guidance', 'Protocol', 'Whitepaper'
  tags TEXT,  -- JSON array of tags
  
  -- Audit trail
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  FOREIGN KEY (notebookId) REFERENCES research_notebooks(id) ON DELETE CASCADE
)

-- Full-text search index
CREATE VIRTUAL TABLE internal_documents_fts USING fts5(
  title, content, summary, tokenize = 'porter'
)
```

---

## 7. Configuration & Feature Flags

```typescript
// lib/config/research-sources.ts

export const RESEARCH_SOURCE_CONFIG = {
  pubmed: {
    enabled: true,
    priority: 1,
    apiKey: process.env.NCBI_API_KEY,
    cacheDuration: 24 * 60 * 60  // 24 hours
  },
  
  clinical_trials: {
    enabled: true,
    priority: 2,
    apiKey: undefined,  // No API key needed
    cacheDuration: 12 * 60 * 60  // 12 hours
  },
  
  internal_docs: {
    enabled: true,
    priority: 3,
    database: process.env.DATABASE_URL,
    cacheDuration: 1 * 60 * 60  // 1 hour
  },
  
  fda_drug_labels: {
    enabled: true,
    priority: 4,
    source: 'medical-mcp',
    cacheDuration: 48 * 60 * 60  // 48 hours
  },
  
  trusted_web: {
    enabled: false,  // TODO: Enable when ready
    priority: 5,
    domains: [
      'fda.gov', 'ema.europa.eu', 'nice.org.uk',
      'bioarxiv.org', 'medrxiv.org', 'cochrane.org'
    ],
    cacheDuration: 7 * 24 * 60 * 60  // 1 week
  }
} as const
```

---

## 8. Implementation Roadmap

### Phase 1: Abstraction & Refactoring (Week 1-2)
- [ ] Create `IResearchSource` interface
- [ ] Extract `PubMedSource` class from existing tools
- [ ] Extract `ClinicalTrialsSource` class from Med MCP
- [ ] Create `ResearchSourceRegistry`
- [ ] Update `discovery-actions.ts` to use registry

**Files to create:**
- `lib/services/research-source/types.ts`
- `lib/services/research-source/source-registry.ts`
- `lib/services/research-source/sources/pubmed-source.ts`
- `lib/services/research-source/sources/clinical-trials-source.ts`

**Files to refactor:**
- `lib/actions/research/discovery-actions.ts`
- `lib/hooks/use-discovery-scout.ts`

### Phase 2: Internal Documentation Support (Week 2-3)
- [ ] Design `internal_documents` table schema
- [ ] Create `InternalDocsSource` implementation
- [ ] Add full-text search index
- [ ] Create admin UI for doc upload/management
- [ ] Integrate into discovery workflow

**Files to create:**
- `lib/services/research-source/sources/internal-docs-source.ts`
- `lib/actions/research/internal-docs-actions.ts`
- `components/research/internal-doc-uploader.tsx`

### Phase 3: UI Integration (Week 3)
- [ ] Update `DiscoveryFeedControls` to show source tabs
- [ ] Group results by source in discovery pane
- [ ] Add trust level badges
- [ ] Add source attribution
- [ ] Source filtering in search

**Files to update:**
- `components/notebook/tabs/DiscoverTab.tsx`
- `components/notebook/discovery/DiscoveryFeedControls.tsx`
- `components/notebook/discovery/FindingCard.tsx`

### Phase 4: Trusted Web Resources (Week 4)
- [ ] Design domain validation system
- [ ] Implement `TrustedWebSource`
- [ ] Add URL scraping/parsing
- [ ] Rate limiting & caching
- [ ] Trust scoring algorithm

**Files to create:**
- `lib/services/research-source/sources/trusted-web-source.ts`

### Phase 5: Advanced Features (Week 4+)
- [ ] Source health monitoring dashboard
- [ ] Citation tracking across sources
- [ ] Duplicate detection (same paper in multiple sources)
- [ ] Search analytics
- [ ] Caching layer optimization

---

## 9. SOLID Principles: How This Design Achieves Them

| Principle | How Achieved |
|-----------|------------|
| **Single Responsibility** | Each `IResearchSource` implementation handles ONE source type only |
| **Open/Closed** | New sources can be added by implementing `IResearchSource` without modifying existing code |
| **Liskov Substitution** | All sources follow same contract; swappable without breaking discovery |
| **Interface Segregation** | `IResearchSource` only exposes methods needed by consumers (search, getById, enrich) |
| **Dependency Inversion** | Discovery depends on `IResearchSource` abstraction, not concrete tools |

---

## 10. Examples: Adding a New Source

**Example: Add Europe PMC Source**

```typescript
// lib/services/research-source/sources/europe-pmc-source.ts

export class EuropePmcSource implements IResearchSource {
  getMetadata(): ResearchSourceMetadata {
    return {
      id: 'europe_pmc',
      name: 'Europe PMC',
      description: 'Open access European biomedical literature',
      trustLevel: 'trusted',
      enabled: true
    }
  }

  async search(query: string, filters?: SearchFilters): Promise<FindingCard[]> {
    const response = await fetch(
      `https://www.ebi.ac.uk/europepmc/webservices/rest/search?query=${encodeURIComponent(query)}&pageSize=${filters?.limit || 30}&format=json`
    )
    const data = await response.json()
    
    return data.resultList?.result?.map(article => ({
      id: `epmc_${article.id}`,
      sourceId: article.id,
      type: 'publication',
      title: article.title,
      authors: article.authorString,
      source: 'Europe PMC',
      year: article.pubYear,
      findings: article.abstractText || '',
      url: `https://europepmc.org/article/PMC/${article.id}`,
      relevance: 0.82
    })) || []
  }

  // ... rest of interface ...
}

// In initialization:
researchSourceRegistry.register(new EuropePmcSource())
```

That's it! No changes needed to discovery-actions, hooks, or UI.

---

## 11. Data Flow Diagram

```
User types query
        ↓
[useDiscoveryScout.handleSearch()]
        ↓
[oracleSearch()] server action
        ↓
[researchSourceRegistry.searchAll()]
        ├─→ [PubMedSource.search()] 
        │    ├─→ pubmedSearch.execute()
        │    └─→ fetchPubMedDetails.execute()
        │
        ├─→ [ClinicalTrialsSource.search()]
        │    └─→ medicalMcp.searchClinicalTrials.execute()
        │
        ├─→ [InternalDocsSource.search()]
        │    └─→ SQLite full-text search
        │
        └─→ [TrustedWebSource.search()]
             └─→ External APIs (when enabled)
        ↓
[scoreFindings()] - Weighted ranking
        ↓
Return grouped results
        ↓
[DiscoveryFeedControls] - Display with source tabs
        ↓
User can add finding to notebook
```

---

## 12. Success Criteria

✅ **Abstraction**
- Can add new source by implementing `IResearchSource`
- No changes to discovery-actions needed for new sources
- Sources are configurable (enable/disable)

✅ **Internal Docs**
- Internal documentation is searchable
- Results show trust level "curated"
- Can be filtered separately in UI

✅ **Multi-Source**
- Results grouped by source
- Each finding shows source attribution
- User can filter by trusted sources only

✅ **Backward Compatibility**
- Existing UI works without changes
- PubMed + Trials still default sources
- Gradual rollout of new sources

✅ **Performance**
- Parallel source searches (no sequential delays)
- Caching by source configuration
- FTS index on internal docs for fast search

✅ **Maintainability**
- Follows SOLID principles
- Clear responsibility boundaries
- Testable in isolation

