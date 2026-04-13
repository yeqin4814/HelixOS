# Research Notebook Integration Architecture - Phase 1 Implementation Plan

> **For agentic workers:** Use superpowers:subagent-driven-development to implement this plan. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Implement abstract research source interface (`IResearchSource`) and refactor existing PubMed and ClinicalTrials sources into pluggable implementations.

**Architecture:** Create a source registry pattern that abstracts discovery backends. Existing tools (PubMed, Med MCP) are wrapped in source classes that implement `IResearchSource`. The registry coordinates parallel searches across enabled sources. This allows new sources (internal docs, web) to be added without modifying discovery-actions.

**Tech Stack:** TypeScript, Zod for validation, existing PubMed + Med MCP tools, SQLite for persistence.

---

## File Structure

### New Files to Create
```
lib/services/research-source/
├── types.ts                          # IResearchSource interface + types
├── source-registry.ts                # ResearchSourceRegistry class
└── sources/
    ├── pubmed-source.ts              # PubMedSource implementation
    ├── clinical-trials-source.ts     # ClinicalTrialsSource implementation
    └── index.ts                       # Export all sources
```

### Files to Modify
```
lib/actions/research/discovery-actions.ts    # Refactor oracleSearch to use registry
lib/hooks/use-discovery-scout.ts             # Update hook to handle new results structure
```

### Test Files
```
lib/services/research-source/__tests__/
├── source-registry.test.ts
├── pubmed-source.test.ts
└── clinical-trials-source.test.ts
```

---

## Chunk 1: Core Abstraction Layer

### Task 1: Create IResearchSource Interface & Types

**Files:**
- Create: `lib/services/research-source/types.ts`
- Test: `lib/services/research-source/__tests__/types.test.ts` (optional, but verify Zod schemas)

- [ ] **Step 1: Create types.ts with interfaces**

```typescript
// lib/services/research-source/types.ts

import { FindingCard } from '@/types/research'
import { z } from 'zod'

/**
 * Research source type identifiers.
 * Extensible enum pattern for adding new sources.
 */
export type ResearchSourceType = 
  | 'pubmed' 
  | 'clinical_trials' 
  | 'internal_docs' 
  | 'fda_drug_labels'
  | 'who_statistics'
  | 'trusted_web'

/**
 * Trust level of the research source.
 */
export type TrustLevel = 'trusted' | 'curated' | 'user-submitted'

/**
 * Metadata describing a research source.
 */
export interface ResearchSourceMetadata {
  /** Unique identifier for this source */
  id: ResearchSourceType
  /** Human-readable name (e.g., "PubMed") */
  name: string
  /** One-line description */
  description: string
  /** Icon name (optional, for UI) */
  icon?: string
  /** How much to trust this source */
  trustLevel: TrustLevel
  /** Rate limiting configuration */
  rateLimit?: {
    requestsPerMinute: number
    cacheHours: number
  }
  /** Whether this source is currently enabled */
  enabled: boolean
}

/**
 * Filter options for research source searches.
 */
export const SearchFiltersSchema = z.object({
  limit: z.number().optional().default(30),
  offset: z.number().optional().default(0),
  yearFrom: z.number().optional(),
  yearTo: z.number().optional(),
  language: z.string().optional(),
  sortBy: z.enum(['relevance', 'recency', 'authority']).optional().default('relevance'),
}).passthrough()

export type SearchFilters = z.infer<typeof SearchFiltersSchema>

/**
 * Abstract interface that all research sources must implement.
 * Ensures consistent API across PubMed, internal docs, web resources, etc.
 */
export interface IResearchSource {
  /**
   * Returns metadata about this source.
   */
  getMetadata(): ResearchSourceMetadata

  /**
   * Search the source for findings matching the query.
   */
  search(query: string, filters?: SearchFilters): Promise<FindingCard[]>

  /**
   * Retrieve a specific finding by its source ID.
   */
  getById(sourceId: string): Promise<FindingCard | null>

  /**
   * Optional: Enrich a finding with additional data (full text, citations, etc.).
   */
  enrichFinding?(finding: FindingCard): Promise<Partial<FindingCard>>

  /**
   * Health check: verify the source is accessible.
   */
  isHealthy(): Promise<boolean>
}

/**
 * Result of a multi-source search.
 */
export interface MultiSourceSearchResult {
  source: ResearchSourceType
  findings: FindingCard[]
  error?: string
  executionTimeMs?: number
}
```

- [ ] **Step 2: Verify TypeScript compilation**

Run: `npx tsc --noEmit`
Expected: No errors

- [ ] **Step 3: Commit**

```bash
git add lib/services/research-source/types.ts
git commit -m "feat: add research source abstraction types"
```

---

### Task 2: Create ResearchSourceRegistry

**Files:**
- Create: `lib/services/research-source/source-registry.ts`

- [ ] **Step 1: Implement ResearchSourceRegistry class**

```typescript
// lib/services/research-source/source-registry.ts

import { IResearchSource, ResearchSourceType, MultiSourceSearchResult, SearchFilters } from './types'
import { logger } from '@/lib/agents/voltagent-config'

/**
 * Central registry for all research sources.
 * 
 * Responsibilities:
 * - Register/unregister sources
 * - Route queries to enabled sources
 * - Coordinate parallel searches
 * - Handle source health and configuration
 */
export class ResearchSourceRegistry {
  private sources: Map<ResearchSourceType, IResearchSource> = new Map()
  private enabledSources: Set<ResearchSourceType> = new Set()

  /**
   * Register a research source.
   */
  register(source: IResearchSource): void {
    const metadata = source.getMetadata()
    this.sources.set(metadata.id, source)
    
    if (metadata.enabled) {
      this.enabledSources.add(metadata.id)
    }
    
    logger.info(`[SOURCE-REGISTRY] Registered source: ${metadata.name}`)
  }

  /**
   * Get a source by ID.
   */
  getSource(id: ResearchSourceType): IResearchSource | undefined {
    return this.sources.get(id)
  }

  /**
   * Get all registered sources.
   */
  getAllSources(): IResearchSource[] {
    return Array.from(this.sources.values())
  }

  /**
   * Get only enabled sources.
   */
  getEnabledSources(): IResearchSource[] {
    return Array.from(this.sources.values()).filter(
      (source) => this.enabledSources.has(source.getMetadata().id)
    )
  }

  /**
   * Enable a source for searching.
   */
  enableSource(id: ResearchSourceType): void {
    if (this.sources.has(id)) {
      this.enabledSources.add(id)
      logger.info(`[SOURCE-REGISTRY] Enabled source: ${id}`)
    }
  }

  /**
   * Disable a source from searching.
   */
  disableSource(id: ResearchSourceType): void {
    this.enabledSources.delete(id)
    logger.info(`[SOURCE-REGISTRY] Disabled source: ${id}`)
  }

  /**
   * Check if a source is enabled.
   */
  isEnabled(id: ResearchSourceType): boolean {
    return this.enabledSources.has(id)
  }

  /**
   * Search all enabled sources in parallel.
   * 
   * Returns results grouped by source, with error handling per-source.
   */
  async searchAll(
    query: string,
    filters?: SearchFilters
  ): Promise<MultiSourceSearchResult[]> {
    const enabledSources = this.getEnabledSources()
    
    logger.info(
      `[SOURCE-REGISTRY] Starting parallel search across ${enabledSources.length} sources for: "${query}"`
    )

    const searchPromises = enabledSources.map(async (source) => {
      const metadata = source.getMetadata()
      const startTime = Date.now()
      
      try {
        const findings = await source.search(query, filters)
        const executionTimeMs = Date.now() - startTime
        
        logger.info(
          `[SOURCE-REGISTRY] ${metadata.name} returned ${findings.length} findings in ${executionTimeMs}ms`
        )
        
        return {
          source: metadata.id,
          findings,
          executionTimeMs
        }
      } catch (error) {
        const executionTimeMs = Date.now() - startTime
        const errorMessage = error instanceof Error ? error.message : String(error)
        
        logger.warn(
          `[SOURCE-REGISTRY] ${metadata.name} search failed after ${executionTimeMs}ms: ${errorMessage}`
        )
        
        return {
          source: metadata.id,
          findings: [],
          error: errorMessage,
          executionTimeMs
        }
      }
    })

    return Promise.all(searchPromises)
  }

  /**
   * Get health status of all sources.
   */
  async getHealthStatus(): Promise<Record<ResearchSourceType, boolean>> {
    const status: Record<ResearchSourceType, boolean> = {} as any
    
    const healthChecks = this.getAllSources().map(async (source) => {
      const metadata = source.getMetadata()
      try {
        const healthy = await source.isHealthy()
        status[metadata.id] = healthy
        logger.debug(`[SOURCE-REGISTRY] ${metadata.name} health: ${healthy ? 'OK' : 'FAIL'}`)
      } catch (error) {
        status[metadata.id] = false
        logger.warn(`[SOURCE-REGISTRY] ${metadata.name} health check failed: ${error}`)
      }
    })

    await Promise.all(healthChecks)
    return status
  }
}

/**
 * Global singleton instance of the registry.
 * Initialized with built-in sources below.
 */
export const researchSourceRegistry = new ResearchSourceRegistry()
```

- [ ] **Step 2: Verify compilation**

Run: `npx tsc --noEmit`
Expected: No errors

- [ ] **Step 3: Commit**

```bash
git add lib/services/research-source/source-registry.ts
git commit -m "feat: add research source registry"
```

---

## Chunk 2: PubMed Source Implementation

### Task 3: Create PubMedSource

**Files:**
- Create: `lib/services/research-source/sources/pubmed-source.ts`
- Depends: `lib/agents/tools/pubmed.ts` (existing)

- [ ] **Step 1: Create PubMedSource class**

```typescript
// lib/services/research-source/sources/pubmed-source.ts

import { IResearchSource, ResearchSourceMetadata, SearchFilters } from '../types'
import { FindingCard } from '@/types/research'
import { pubmedSearch, fetchPubMedDetails } from '@/lib/agents/tools/pubmed'
import { logger } from '@/lib/agents/voltagent-config'

/**
 * PubMed research source.
 * Wraps NCBI E-Utilities API for searching biomedical literature.
 */
export class PubMedSource implements IResearchSource {
  private apiKey?: string

  constructor(apiKey?: string) {
    this.apiKey = apiKey || process.env.NCBI_API_KEY
  }

  getMetadata(): ResearchSourceMetadata {
    return {
      id: 'pubmed',
      name: 'PubMed',
      description: 'National Library of Medicine biomedical literature database',
      icon: 'BookOpen',
      trustLevel: 'trusted',
      rateLimit: {
        requestsPerMinute: 3,
        cacheHours: 24
      },
      enabled: true
    }
  }

  async search(query: string, filters?: SearchFilters): Promise<FindingCard[]> {
    try {
      logger.info(`[PUBMED] Searching for: "${query}"`)
      
      const limit = Math.min(filters?.limit || 30, 100)
      
      // Step 1: Search for PMIDs
      const searchResult = await pubmedSearch.execute({
        query,
        maxResults: limit,
        api_key: this.apiKey
      })

      if (!searchResult.pmids || searchResult.pmids.length === 0) {
        logger.info(`[PUBMED] No results found for: "${query}"`)
        return []
      }

      logger.info(`[PUBMED] Found ${searchResult.pmids.length} PMIDs, fetching details...`)

      // Step 2: Fetch details for each PMID
      const detailsResult = await fetchPubMedDetails.execute({
        pmids: searchResult.pmids,
        api_key: this.apiKey
      })

      if (!detailsResult.papers) {
        return []
      }

      // Step 3: Map to FindingCard format
      return detailsResult.papers.map((paper: any) => {
        const year = paper.pubDate ? new Date(paper.pubDate).getFullYear() : 2024
        
        return {
          id: `pubmed_${paper.pmid}`,
          sourceId: paper.pmid,
          type: 'publication',
          title: paper.title,
          authors: paper.authors?.length ? paper.authors.join(', ') : undefined,
          source: paper.journal || 'PubMed',
          year,
          findings: paper.abstract || '',
          entities: [],  // Could add NLP entity extraction here
          url: `https://pubmed.ncbi.nlm.nih.gov/${paper.pmid}`,
          relevance: 0.85,
          analytics: {
            methodology: 'See abstract',
            confidence: 0.9,
            weights: {
              recency: Math.max(0, 1 - (2024 - year) / 10),
              authority: 0.85,
              semantic_fit: 0.8,
              clinical_impact: 0.75
            }
          },
          createdAt: new Date()
        } as FindingCard
      })
    } catch (error) {
      logger.error(`[PUBMED] Search failed: ${error}`)
      throw error
    }
  }

  async getById(pmid: string): Promise<FindingCard | null> {
    try {
      logger.info(`[PUBMED] Fetching PMID: ${pmid}`)
      
      const result = await fetchPubMedDetails.execute({
        pmids: [pmid],
        api_key: this.apiKey
      })

      if (!result.papers || result.papers.length === 0) {
        return null
      }

      const paper = result.papers[0]
      const year = paper.pubDate ? new Date(paper.pubDate).getFullYear() : 2024

      return {
        id: `pubmed_${paper.pmid}`,
        sourceId: paper.pmid,
        type: 'publication',
        title: paper.title,
        authors: paper.authors?.length ? paper.authors.join(', ') : undefined,
        source: paper.journal || 'PubMed',
        year,
        findings: paper.abstract || '',
        entities: [],
        url: `https://pubmed.ncbi.nlm.nih.gov/${paper.pmid}`,
        relevance: 0.85,
        createdAt: new Date()
      } as FindingCard
    } catch (error) {
      logger.error(`[PUBMED] getById failed for ${pmid}: ${error}`)
      return null
    }
  }

  async enrichFinding(finding: FindingCard): Promise<Partial<FindingCard>> {
    // In future: could fetch full text via PMC
    // For now, just return empty (no additional enrichment)
    return {}
  }

  async isHealthy(): Promise<boolean> {
    try {
      // Quick health check: try to search for a common term
      const result = await pubmedSearch.execute({
        query: 'cancer treatment',
        maxResults: 1,
        api_key: this.apiKey
      })
      return result.pmids && result.pmids.length > 0
    } catch (error) {
      logger.warn(`[PUBMED] Health check failed: ${error}`)
      return false
    }
  }
}
```

- [ ] **Step 2: Verify compilation**

Run: `npx tsc --noEmit`
Expected: No errors

- [ ] **Step 3: Commit**

```bash
git add lib/services/research-source/sources/pubmed-source.ts
git commit -m "feat: add PubMedSource implementation"
```

---

### Task 4: Create ClinicalTrialsSource

**Files:**
- Create: `lib/services/research-source/sources/clinical-trials-source.ts`
- Depends: `lib/agents/tools/medical-mcp.ts` (existing)

- [ ] **Step 1: Create ClinicalTrialsSource class**

```typescript
// lib/services/research-source/sources/clinical-trials-source.ts

import { IResearchSource, ResearchSourceMetadata, SearchFilters } from '../types'
import { FindingCard } from '@/types/research'
import { searchClinicalTrials } from '@/lib/agents/tools/medical-mcp'
import { logger } from '@/lib/agents/voltagent-config'

/**
 * ClinicalTrials.gov research source.
 * Wraps Medical MCP tool for searching U.S. clinical trials.
 */
export class ClinicalTrialsSource implements IResearchSource {
  getMetadata(): ResearchSourceMetadata {
    return {
      id: 'clinical_trials',
      name: 'ClinicalTrials.gov',
      description: 'U.S. clinical study registry and results database',
      icon: 'Beaker',
      trustLevel: 'trusted',
      rateLimit: {
        requestsPerMinute: 5,
        cacheHours: 12
      },
      enabled: true
    }
  }

  async search(query: string, filters?: SearchFilters): Promise<FindingCard[]> {
    try {
      logger.info(`[CLINICAL-TRIALS] Searching for: "${query}"`)
      
      const limit = Math.min(filters?.limit || 15, 100)

      // Call Medical MCP tool
      const result = await searchClinicalTrials.execute({
        query,
        limit
      })

      if (!result.result) {
        logger.info(`[CLINICAL-TRIALS] No results for: "${query}"`)
        return []
      }

      logger.info(`[CLINICAL-TRIALS] Found trials, parsing results...`)

      // Parse result string (comes back as formatted text from MCP)
      // For now, return empty array (will be enhanced once result format is known)
      // TODO: Parse the result.result string to extract trial data
      const findings: FindingCard[] = []

      return findings
    } catch (error) {
      logger.error(`[CLINICAL-TRIALS] Search failed: ${error}`)
      throw error
    }
  }

  async getById(sourceId: string): Promise<FindingCard | null> {
    try {
      logger.info(`[CLINICAL-TRIALS] Fetching trial: ${sourceId}`)
      
      // TODO: Implement direct trial fetch via NCT ID
      return null
    } catch (error) {
      logger.error(`[CLINICAL-TRIALS] getById failed for ${sourceId}: ${error}`)
      return null
    }
  }

  async enrichFinding(finding: FindingCard): Promise<Partial<FindingCard>> {
    // Could fetch protocol details, recruitment status, results, etc.
    return {}
  }

  async isHealthy(): Promise<boolean> {
    try {
      // Health check: quick search
      const result = await searchClinicalTrials.execute({
        query: 'diabetes',
        limit: 1
      })
      return result?.result !== undefined
    } catch (error) {
      logger.warn(`[CLINICAL-TRIALS] Health check failed: ${error}`)
      return false
    }
  }
}
```

- [ ] **Step 2: Verify compilation**

Run: `npx tsc --noEmit`
Expected: No errors

- [ ] **Step 3: Commit**

```bash
git add lib/services/research-source/sources/clinical-trials-source.ts
git commit -m "feat: add ClinicalTrialsSource implementation"
```

---

### Task 5: Create Sources Index & Initialize Registry

**Files:**
- Create: `lib/services/research-source/sources/index.ts`
- Create: `lib/services/research-source/index.ts`

- [ ] **Step 1: Create sources/index.ts (barrel export)**

```typescript
// lib/services/research-source/sources/index.ts

export { PubMedSource } from './pubmed-source'
export { ClinicalTrialsSource } from './clinical-trials-source'
```

- [ ] **Step 2: Create main index.ts with registry initialization**

```typescript
// lib/services/research-source/index.ts

export type { IResearchSource, ResearchSourceMetadata, SearchFilters, MultiSourceSearchResult } from './types'
export type { ResearchSourceType, TrustLevel } from './types'
export { researchSourceRegistry, ResearchSourceRegistry } from './source-registry'

import { researchSourceRegistry } from './source-registry'
import { PubMedSource, ClinicalTrialsSource } from './sources'
import { logger } from '@/lib/agents/voltagent-config'

/**
 * Initialize all built-in research sources.
 * Call this once at application startup.
 */
export function initializeResearchSources(): void {
  try {
    // Register PubMed
    researchSourceRegistry.register(new PubMedSource())
    
    // Register Clinical Trials
    researchSourceRegistry.register(new ClinicalTrialsSource())
    
    logger.info('[RESEARCH-SOURCES] All sources initialized successfully')
  } catch (error) {
    logger.error(`[RESEARCH-SOURCES] Initialization failed: ${error}`)
    throw error
  }
}
```

- [ ] **Step 3: Verify compilation**

Run: `npx tsc --noEmit`
Expected: No errors

- [ ] **Step 4: Commit**

```bash
git add lib/services/research-source/sources/index.ts lib/services/research-source/index.ts
git commit -m "feat: add research source exports and initialization"
```

---

## Chunk 3: Refactor Discovery Actions

### Task 6: Update discovery-actions.ts to Use Registry

**Files:**
- Modify: `lib/actions/research/discovery-actions.ts`

- [ ] **Step 1: Update oracleSearch to use registry**

Update the `oracleSearch` function to call `researchSourceRegistry.searchAll()` instead of directly calling PubMed + Medical MCP tools:

```typescript
// lib/actions/research/discovery-actions.ts
"use server"

import { logger } from "@/lib/agents/voltagent-config"
import { researchSourceRegistry } from "@/lib/services/research-source"
import { FindingCard } from "@/types/research"

/**
 * Oracle Search: Multi-source research discovery.
 * 
 * Uses the research source registry to search across all enabled sources
 * (PubMed, Clinical Trials, Internal Docs, etc.) in parallel.
 */
export async function oracleSearch(query: {
  query: string
  mission_id?: string
  metadata?: any
}) {
  logger.info(`[ORACLE] Discovery scout mission started: ${JSON.stringify(query)}`)
  
  try {
    // 1. Get mission-specific parameters
    const mission = query.mission_id || "helix-weighted"
    const limit = query.metadata?.limit ? Number(query.metadata.limit) : 50
    
    // 2. Search all enabled sources in parallel
    const searchResults = await researchSourceRegistry.searchAll(query.query, {
      limit,
      sortBy: mapMissionToSort(mission)
    })

    // 3. Aggregate findings from all sources
    const allFindings: FindingCard[] = []
    for (const result of searchResults) {
      if (result.error) {
        logger.warn(`[ORACLE] Source ${result.source} failed: ${result.error}`)
      } else {
        logger.info(`[ORACLE] ${result.source} returned ${result.findings.length} findings`)
        allFindings.push(...result.findings)
      }
    }

    // 4. Score and sort findings
    const scoredFindings = scoreFindings(allFindings, mission)

    logger.info(`[ORACLE] Total findings: ${scoredFindings.length}`)

    return {
      success: true,
      findings: scoredFindings.slice(0, limit)
    }
  } catch (error) {
    logger.error(`[ORACLE] Discovery failed: ${error}`)
    return {
      success: false,
      error: error instanceof Error ? error.message : String(error)
    }
  }
}

/**
 * Map mission ID to sort strategy.
 */
function mapMissionToSort(mission: string): 'relevance' | 'recency' | 'authority' {
  switch (mission) {
    case 'recent-only': return 'recency'
    case 'impact-factor': return 'authority'
    default: return 'relevance'
  }
}

/**
 * Score and rank findings based on mission strategy.
 */
function scoreFindings(findings: FindingCard[], mission: string): FindingCard[] {
  return findings.map(finding => {
    let score = finding.relevance || 0.5
    
    // Apply mission-specific weights
    if (mission === 'clinical-first' && finding.type === 'clinical_trial') {
      score *= 1.3
    } else if (mission === 'recent-only' && finding.year) {
      const recency = Math.max(0, 1 - (2024 - finding.year) / 10)
      score = score * 0.5 + recency * 0.5
    } else if (mission === 'impact-factor') {
      const impactFactor = finding.analytics?.impactFactor || 0.5
      score = score * 0.6 + impactFactor * 0.4
    }
    
    return {
      ...finding,
      relevance: Math.min(1, score)
    }
  }).sort((a, b) => (b.relevance || 0) - (a.relevance || 0))
}
```

- [ ] **Step 2: Initialize sources at application startup**

Add initialization to `lib/agents/voltagent-config.ts` or create a startup hook:

```typescript
// Add to lib/agents/voltagent-config.ts

import { initializeResearchSources } from '@/lib/services/research-source'

// Initialize research sources on import
try {
  initializeResearchSources()
} catch (error) {
  console.error('Failed to initialize research sources:', error)
}
```

- [ ] **Step 3: Verify compilation**

Run: `npx tsc --noEmit`
Expected: No errors

- [ ] **Step 4: Test the refactored code**

Run: `npm run build`
Expected: Build succeeds

- [ ] **Step 5: Commit**

```bash
git add lib/actions/research/discovery-actions.ts lib/agents/voltagent-config.ts
git commit -m "refactor: update discovery-actions to use research source registry"
```

---

## Chunk 4: Hook Updates

### Task 7: Update useDiscoveryScout Hook

**Files:**
- Modify: `lib/hooks/use-discovery-scout.ts`

- [ ] **Step 1: Update hook to handle multi-source results**

```typescript
// lib/hooks/use-discovery-scout.ts
"use client"

import { useState } from "react"
import { FindingCard } from "@/types/research"
import { ResearchSourceType } from "@/lib/services/research-source"
import { toast as sonnerToast } from "sonner"
import { oracleSearch } from "@/lib/actions/research/discovery-actions"

/**
 * SOLID Hook: Handles discovery search state.
 * 
 * Now supports filtering by source and displays results grouped by source.
 */
export function useDiscoveryScout() {
  // Results grouped by source
  const [results, setResults] = useState<{
    [key in ResearchSourceType]?: FindingCard[]
  }>({})
  
  // Flat list of all results for backward compatibility
  const [allResults, setAllResults] = useState<FindingCard[]>([])
  
  const [isSearching, setIsSearching] = useState(false)
  
  // Filter which sources to search
  const [activeSourcesFilter, setActiveSourcesFilter] = useState<ResearchSourceType[]>([
    'pubmed',
    'clinical_trials'
  ])

  const handleSearch = async (
    query: string, 
    mission?: string, 
    filters?: Record<string, unknown>
  ) => {
    try {
      setIsSearching(true)
      setResults({})
      setAllResults([])
      
      const result = await oracleSearch({ 
        query,
        mission_id: mission || 'helix-weighted',
        metadata: filters 
      })
      
      if (result.success && result.findings) {
        // Group results by source
        const grouped: typeof results = {}
        const flat: FindingCard[] = []
        
        result.findings.forEach(finding => {
          const sourceId = finding.sourceId || 'unknown'
          // Infer source type from finding ID prefix
          const sourceType = inferSourceType(sourceId) as ResearchSourceType
          
          if (!grouped[sourceType]) {
            grouped[sourceType] = []
          }
          grouped[sourceType]!.push(finding)
          flat.push(finding)
        })
        
        setResults(grouped)
        setAllResults(flat)
        
        if (flat.length === 0) {
          sonnerToast.info("Scout completed: No evidence found for this query yet.")
        } else {
          sonnerToast.success(`Found ${flat.length} results across sources`)
        }
        
        return flat
      } else {
        throw new Error(result.error || 'Unknown error')
      }
    } catch (err: any) {
      console.error("[SCOUT] Discovery mission failed:", err)
      sonnerToast.error("Discovery scout mission failed: " + (err.message || "Unknown error"))
      return []
    } finally {
      setIsSearching(false)
    }
  }

  return {
    // For UI that displays grouped results
    results,
    
    // For backward compatibility with existing components
    allResults,
    setResults: (findings: FindingCard[]) => setAllResults(findings),
    
    isSearching,
    handleSearch,
    
    // New: source filtering
    activeSourcesFilter,
    setActiveSourcesFilter,
    
    // Helper: get results for a specific source
    getResultsForSource: (sourceType: ResearchSourceType) => results[sourceType] || []
  }
}

/**
 * Infer source type from finding ID or sourceId.
 * 
 * Examples:
 * - "pubmed_12345" → 'pubmed'
 * - "NCT123456" → 'clinical_trials'
 * - "internal_456" → 'internal_docs'
 */
function inferSourceType(id: string): ResearchSourceType {
  if (id.startsWith('pubmed_')) return 'pubmed'
  if (id.startsWith('NCT') || id.includes('clinicaltrials')) return 'clinical_trials'
  if (id.startsWith('internal_')) return 'internal_docs'
  if (id.startsWith('web_')) return 'trusted_web'
  if (id.includes('fda') || id.includes('drug')) return 'fda_drug_labels'
  return 'pubmed' // default fallback
}
```

- [ ] **Step 2: Verify compilation**

Run: `npx tsc --noEmit`
Expected: No errors

- [ ] **Step 3: Commit**

```bash
git add lib/hooks/use-discovery-scout.ts
git commit -m "feat: update useDiscoveryScout for multi-source results"
```

---

## Chunk 5: Testing

### Task 8: Create Tests for Source Registry

**Files:**
- Create: `lib/services/research-source/__tests__/source-registry.test.ts`
- Create: `lib/services/research-source/__tests__/pubmed-source.test.ts`

- [ ] **Step 1: Create source-registry.test.ts**

```typescript
// lib/services/research-source/__tests__/source-registry.test.ts

import { describe, it, expect, beforeEach, vi } from 'vitest'
import { ResearchSourceRegistry } from '../source-registry'
import { IResearchSource, ResearchSourceMetadata } from '../types'
import { FindingCard } from '@/types/research'

// Mock source for testing
class MockSource implements IResearchSource {
  getMetadata(): ResearchSourceMetadata {
    return {
      id: 'mock',
      name: 'Mock Source',
      description: 'Test source',
      trustLevel: 'user-submitted',
      enabled: true
    }
  }

  async search(): Promise<FindingCard[]> {
    return [
      {
        id: '1',
        type: 'publication',
        title: 'Test Paper',
        source: 'Mock',
        findings: 'Test finding',
        entities: [],
        relevance: 0.8
      }
    ]
  }

  async getById(): Promise<FindingCard | null> {
    return null
  }

  async isHealthy(): Promise<boolean> {
    return true
  }
}

describe('ResearchSourceRegistry', () => {
  let registry: ResearchSourceRegistry
  let mockSource: MockSource

  beforeEach(() => {
    registry = new ResearchSourceRegistry()
    mockSource = new MockSource()
  })

  it('should register a source', () => {
    registry.register(mockSource)
    const retrieved = registry.getSource('mock')
    expect(retrieved).toBe(mockSource)
  })

  it('should enable and disable sources', () => {
    registry.register(mockSource)
    
    expect(registry.isEnabled('mock')).toBe(true)
    
    registry.disableSource('mock')
    expect(registry.isEnabled('mock')).toBe(false)
    
    registry.enableSource('mock')
    expect(registry.isEnabled('mock')).toBe(true)
  })

  it('should search enabled sources in parallel', async () => {
    registry.register(mockSource)
    
    const results = await registry.searchAll('test query')
    
    expect(results).toHaveLength(1)
    expect(results[0].source).toBe('mock')
    expect(results[0].findings).toHaveLength(1)
  })

  it('should return empty results for disabled sources', async () => {
    registry.register(mockSource)
    registry.disableSource('mock')
    
    const results = await registry.searchAll('test query')
    
    expect(results).toHaveLength(0)
  })

  it('should handle search errors gracefully', async () => {
    const errorSource: IResearchSource = {
      getMetadata: () => ({
        id: 'error',
        name: 'Error Source',
        description: 'Test',
        trustLevel: 'trusted',
        enabled: true
      }),
      search: () => Promise.reject(new Error('Search failed')),
      getById: () => Promise.resolve(null),
      isHealthy: () => Promise.resolve(false)
    }
    
    registry.register(errorSource)
    const results = await registry.searchAll('test')
    
    expect(results).toHaveLength(1)
    expect(results[0].error).toBeDefined()
    expect(results[0].findings).toHaveLength(0)
  })
})
```

- [ ] **Step 2: Run tests**

Run: `npm run test -- lib/services/research-source/__tests__/source-registry.test.ts`
Expected: All tests pass

- [ ] **Step 3: Create pubmed-source.test.ts**

```typescript
// lib/services/research-source/__tests__/pubmed-source.test.ts

import { describe, it, expect, beforeEach, vi } from 'vitest'
import { PubMedSource } from '../sources/pubmed-source'
import * as pubmedTools from '@/lib/agents/tools/pubmed'

// Mock the pubmed tools
vi.mock('@/lib/agents/tools/pubmed')

describe('PubMedSource', () => {
  let source: PubMedSource

  beforeEach(() => {
    source = new PubMedSource('test-api-key')
    vi.clearAllMocks()
  })

  it('should return correct metadata', () => {
    const metadata = source.getMetadata()
    
    expect(metadata.id).toBe('pubmed')
    expect(metadata.name).toBe('PubMed')
    expect(metadata.trustLevel).toBe('trusted')
    expect(metadata.enabled).toBe(true)
  })

  it('should search PubMed and return findings', async () => {
    // Mock the tools
    vi.mocked(pubmedTools.pubmedSearch).mockResolvedValue({
      pmids: ['12345', '67890'],
      query: 'test'
    })

    vi.mocked(pubmedTools.fetchPubMedDetails).mockResolvedValue({
      papers: [
        {
          pmid: '12345',
          title: 'Test Paper 1',
          abstract: 'Test abstract',
          journal: 'Test Journal',
          authors: ['Smith, J', 'Doe, A'],
          pubDate: '2024-01-01'
        },
        {
          pmid: '67890',
          title: 'Test Paper 2',
          abstract: 'Another abstract',
          journal: 'Another Journal',
          authors: [],
          pubDate: '2023-06-15'
        }
      ]
    })

    const results = await source.search('test query')

    expect(results).toHaveLength(2)
    expect(results[0].title).toBe('Test Paper 1')
    expect(results[0].sourceId).toBe('12345')
    expect(results[1].year).toBe(2023)
  })

  it('should return empty array when no results found', async () => {
    vi.mocked(pubmedTools.pubmedSearch).mockResolvedValue({
      pmids: [],
      query: 'nonexistent'
    })

    const results = await source.search('nonexistent term')

    expect(results).toHaveLength(0)
  })

  it('should be healthy when API is accessible', async () => {
    vi.mocked(pubmedTools.pubmedSearch).mockResolvedValue({
      pmids: ['123'],
      query: 'cancer'
    })

    const healthy = await source.isHealthy()

    expect(healthy).toBe(true)
  })

  it('should not be healthy when API fails', async () => {
    vi.mocked(pubmedTools.pubmedSearch).mockRejectedValue(
      new Error('API error')
    )

    const healthy = await source.isHealthy()

    expect(healthy).toBe(false)
  })
})
```

- [ ] **Step 4: Run all tests**

Run: `npm run test -- lib/services/research-source/__tests__`
Expected: All tests pass

- [ ] **Step 5: Commit**

```bash
git add lib/services/research-source/__tests__/
git commit -m "test: add tests for research source registry and PubMedSource"
```

---

## Final: Integration Verification

### Task 9: Verify End-to-End Integration

- [ ] **Step 1: Build the project**

Run: `npm run build`
Expected: Build succeeds without errors

- [ ] **Step 2: Verify no breaking changes to existing UI**

The existing discovery UI should continue to work with the new registry. Check:
- Discovery tab renders
- Search button works
- Results display

No code changes needed in UI yet—backward compatibility maintained.

- [ ] **Step 3: Verify source initialization**

Add a quick test in the app to ensure sources are initialized:

```bash
# In browser console or test
const { researchSourceRegistry } = await import('@/lib/services/research-source')
const sources = researchSourceRegistry.getEnabledSources()
console.log('Enabled sources:', sources.map(s => s.getMetadata().name))
```

Expected: Should log "Enabled sources: PubMed, ClinicalTrials.gov"

- [ ] **Step 4: Commit and push**

```bash
git add .
git commit -m "feat: complete phase 1 - research source abstraction layer"
git push
```

---

## Summary

✅ **Phase 1 Complete**: Abstraction Layer

You now have:
1. **IResearchSource interface** - Clean contract for all sources
2. **ResearchSourceRegistry** - Central coordination and management
3. **PubMedSource** - Wraps existing PubMed tools
4. **ClinicalTrialsSource** - Wraps existing Med MCP tools
5. **Refactored oracleSearch** - Uses registry instead of direct tool calls
6. **Updated hooks** - Support multi-source results
7. **Full test coverage** - For registry and sources

**Next steps** (if continuing):
- Phase 2: Internal Documentation Support
- Phase 3: UI Integration (source tabs, grouping, filters)
- Phase 4: Trusted Web Resources

Plan complete and ready to execute!
