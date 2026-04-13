# Research Notebook Discover Tab: Agent-First Multi-Source Search

**Document**: Design Specification  
**Date**: 2026-04-12  
**Status**: Ready for Implementation  
**Scope**: Implement real data ingestion for Research Notebook Discover tab with conversational search, multi-source integration, and source-specific formatting

---

## 1. Executive Summary

The Discover tab is being enhanced from a placeholder UI to a fully functional research discovery system. Users will search across PubMed, ClinicalTrials.gov, and Cochrane databases using natural language queries, upload and process documents, ingest URLs, and collect findings into their active notebook.

**Core Features**:
- **Conversational Search**: Natural language queries parsed by gemma4:31b Agent to extract intent and route to multiple sources
- **Multi-Source Integration**: PubMed (journals), ClinicalTrials.gov (trials), Cochrane Library (systematic reviews)
- **Document Ingestion**: Smart PDF/DOCX extraction with optional AI enhancement for PICO element detection
- **Flexible URL Ingestion**: Support any URL (DOI, PubMed, ClinicalTrials, institutional links, arbitrary web pages)
- **Source-Specific Formatting**: Cards adapt display based on data source (authors/PMID for PubMed, NCT#/status for trials, etc.)
- **Add-to-Notebook**: One-click collection of findings into selected notebook with deduplication

---

## 2. High-Level Architecture

### 2.1 System Overview

```
User (UnifiedIngestionHub - conversational input)
    ↓
ResearchDiscoverAgent (gemma4:31b, intent parsing & orchestration)
    ├── Parse natural language query
    ├── Extract: search terms, evidence level, population, time horizon, study design
    └── Route to appropriate source APIs
    ↓
Multi-Source APIs (parallel requests)
    ├── PubMed (NLM API)
    ├── ClinicalTrials.gov (API)
    └── Cochrane Library (scrape or API)
    ↓
Aggregation & Deduplication Layer
    ├── Combine results from all sources
    ├── Deduplicate by PMID/NCT#/DOI
    ├── Rank by relevance
    └── Format as FindingCard[]
    ↓
DiscoveryGrid (source-aware rendering)
    ├── PubMed cards: Title, Authors, Year, PMID, Abstract, Evidence badge
    ├── ClinicalTrials cards: Title, NCT#, Status, Phase, Condition, Primary Outcome
    └── Cochrane cards: Review title, Summary, DOI, Publication date
    ↓
Add-to-Notebook Action
    ├── User selects notebook from dropdown
    ├── Card saved as native note + ingestion source
    ├── Deduplication check (PMID/NCT#/DOI)
    └── Toast + optional navigation to Review tab
    ↓
Research Notebook (findings collected)
```

### 2.2 Agent Configuration

| Property | Value |
|----------|-------|
| **Model** | `gemma4:31b` |
| **Endpoint** | `https://ollama.clinivisa.com/v1/` |
| **Role** | Discovery orchestrator with medical research domain knowledge |
| **Input** | Natural language query (e.g., "RCTs of metformin for diabetes in adults from 2020+") |
| **Output** | Structured search parameters + multi-source execution |

**System Prompt**:
```
You are a medical research expert specialized in evidence synthesis and discovery. 
Your role is to parse natural language research queries and transform them into 
structured search parameters for PubMed, ClinicalTrials.gov, and Cochrane databases.

Extract the following from the user's query:
- Search terms (key medical concepts, interventions, conditions)
- Evidence level preference (meta-analysis, RCT, observational, all)
- Population type (human, animal, in-vitro, all)
- Time horizon (2024, recent/last 12 months, all)
- Study design preference (if mentioned)

Return JSON:
{
  "searchTerms": ["term1", "term2"],
  "evidenceLevel": "rct" | "meta-analysis" | "observational" | null,
  "population": "human" | "animal" | "in-vitro" | null,
  "timeHorizon": "2024" | "recent" | null,
  "studyDesign": "RCT" | "observational" | "case-control" | null,
  "reasoning": "brief explanation of extracted parameters"
}

Be precise and medical-accurate. If uncertain about a parameter, omit it (null).
```

---

## 3. Component Details

### 3.1 UnifiedIngestionHub (Enhanced)

**File**: `/components/research-notebook/UnifiedIngestionHub.tsx`

**Current State**: Three tabs (scout, upload, url) with placeholder UIs

**Changes**:
1. **Scout Tab** → Conversational search interface
   - Replace simple search input with textarea or multi-line input
   - Placeholder: "Search naturally: 'RCTs of metformin for diabetes in adults since 2020'..."
   - Add subtle example below placeholder showing sample queries
   - Loading state while Agent processes (spinner + "Searching across PubMed, ClinicalTrials, Cochrane...")
   - Display source-specific loading indicators (show which source is being queried)

2. **Upload Tab** → Unchanged (file drop for PDF/DOCX/TXT)

3. **URL Tab** → Unchanged (paste URL)

**New Props**:
```typescript
interface UnifiedIngestionHubProps {
  notebookId: string | undefined;
  onSearch: (query: string, focus: string, filters?: any) => void;
  isSearching: boolean;
  onIngestionComplete?: () => void;
  onAgentSearch?: (query: string) => Promise<FindingCard[]>; // NEW
}
```

**New Handler**:
```typescript
const handleConversationalSearch = async (query: string) => {
  setIsSearching(true);
  try {
    const results = await onAgentSearch?.(query);
    // Results flow to DiscoveryGrid
  } catch (err) {
    toast.error("Search failed. Try the filter options above.");
    setShowFilters(true); // Fall back to manual filters
  } finally {
    setIsSearching(false);
  }
};
```

---

### 3.2 ResearchDiscoverAgent (New)

**File**: `/lib/actions/research/discover-agent-actions.ts` (new)

**Main Functions**:

#### `orchestrateDiscoverySearch()`
```typescript
export async function orchestrateDiscoverySearch(
  query: string,
  notebookId: string,
  filters?: { evidenceLevel?: string; population?: string; timeHorizon?: string }
): Promise<DiscoverySearchResult> {
  // 1. Parse intent with Agent
  const intent = await parseIntentWithAgent(query);
  
  // 2. Merge Agent-parsed filters with explicit filters
  const searchParams = { ...intent, ...filters };
  
  // 3. Parallel source queries
  const [pubmedResults, trialsResults, cochraneResults] = await Promise.allSettled([
    searchPubMed(searchParams),
    searchClinicalTrials(searchParams),
    searchCochrane(searchParams),
  ]);
  
  // 4. Aggregate and deduplicate
  const allResults = [
    ...(pubmedResults.status === 'fulfilled' ? pubmedResults.value : []),
    ...(trialsResults.status === 'fulfilled' ? trialsResults.value : []),
    ...(cochraneResults.status === 'fulfilled' ? cochraneResults.value : []),
  ];
  
  const deduplicatedResults = deduplicateResults(allResults);
  const rankedResults = rankByRelevance(deduplicatedResults, searchParams);
  
  return {
    success: true,
    results: rankedResults,
    sourceBreakdown: {
      pubmedCount: pubmedResults.status === 'fulfilled' ? pubmedResults.value.length : 0,
      clinicalTrialsCount: trialsResults.status === 'fulfilled' ? trialsResults.value.length : 0,
      cochraneCount: cochraneResults.status === 'fulfilled' ? cochraneResults.value.length : 0,
    },
    executedQuery: query,
  };
}
```

**Return Type**:
```typescript
interface DiscoverySearchResult {
  success: boolean;
  results: FindingCard[];
  sourceBreakdown: {
    pubmedCount: number;
    clinicalTrialsCount: number;
    cochraneCount: number;
  };
  executedQuery: string;
  error?: string;
}
```

#### `parseIntentWithAgent()`
```typescript
async function parseIntentWithAgent(query: string): Promise<{
  searchTerms: string[];
  evidenceLevel?: string;
  population?: string;
  timeHorizon?: string;
  studyDesign?: string;
}> {
  // Call gemma4:31b via OpenAI-compatible Ollama endpoint
  const response = await fetch('https://ollama.clinivisa.com/v1/chat/completions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: 'gemma4:31b',
      messages: [
        {
          role: 'system',
          content: AGENT_SYSTEM_PROMPT, // Defined above
        },
        {
          role: 'user',
          content: query,
        },
      ],
      temperature: 0.7,
      max_tokens: 500,
    }),
  });
  
  const data = await response.json();
  const content = data.choices[0].message.content;
  
  // Parse JSON response from Agent
  const parsed = JSON.parse(content);
  return {
    searchTerms: parsed.searchTerms || [],
    evidenceLevel: parsed.evidenceLevel,
    population: parsed.population,
    timeHorizon: parsed.timeHorizon,
    studyDesign: parsed.studyDesign,
  };
}
```

#### `searchPubMed()`, `searchClinicalTrials()`, `searchCochrane()`
```typescript
async function searchPubMed(params: SearchParams): Promise<FindingCard[]> {
  // Use PubMed API (https://pubmed.ncbi.nlm.nih.gov/tools/api/)
  // Build query: combine search terms, add filters
  // Return array of FindingCard with source='pubmed'
}

async function searchClinicalTrials(params: SearchParams): Promise<FindingCard[]> {
  // Use ClinicalTrials.gov API (https://clinicaltrials.gov/api/)
  // Build query with condition, intervention, status filters
  // Return array of FindingCard with source='clinicaltrials'
}

async function searchCochrane(params: SearchParams): Promise<FindingCard[]> {
  // Use Cochrane Library API or scrape Cochrane website
  // Return array of FindingCard with source='cochrane'
}
```

#### `deduplicateResults()`
```typescript
function deduplicateResults(results: FindingCard[]): FindingCard[] {
  const seen = new Set<string>();
  return results.filter(card => {
    // Use PMID, NCT#, or DOI as dedup key
    const key = card.pmid || card.nctNumber || card.doi || card.url;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}
```

#### `rankByRelevance()`
```typescript
function rankByRelevance(
  results: FindingCard[],
  params: SearchParams
): FindingCard[] {
  // Score each result based on:
  // - Query term matches (title + abstract)
  // - Evidence level match (prefer RCT/meta-analysis if specified)
  // - Population match (if specified)
  // - Recency (prefer recent if timeHorizon='recent')
  // Sort by score descending
  return results.sort((a, b) => scoreResult(b, params) - scoreResult(a, params));
}
```

---

### 3.3 FindingCard Type (Updated)

**File**: `/types/research.ts`

```typescript
export interface FindingCard {
  // Universal
  id: string;
  source: 'pubmed' | 'clinicaltrials' | 'cochrane' | 'uploaded' | 'url';
  title: string;
  notebookId?: string;
  createdAt?: string;

  // PubMed-specific
  authors?: string[];
  year?: number;
  pmid?: string;
  abstract?: string;
  journal?: string;
  doi?: string;
  evidenceLevel?: 'meta-analysis' | 'rct' | 'observational' | 'review';

  // ClinicalTrials-specific
  nctNumber?: string;
  status?: string; // 'Recruiting' | 'Active' | 'Completed' | etc.
  phase?: string; // 'Phase 1' | 'Phase 2' | etc.
  condition?: string;
  primaryOutcome?: string;
  enrollment?: number;

  // Cochrane-specific
  reviewSummary?: string;
  publicationDate?: string;

  // URL/Uploaded-specific
  url?: string;
  domain?: string;
  fileName?: string;
  pageCount?: number;
  uploadedAt?: string;

  // Source metadata (for database storage)
  sourceMetadata?: {
    pmid?: string;
    nctNumber?: string;
    doi?: string;
    url?: string;
    sourceTypeDetail: 'pubmed' | 'clinicaltrials' | 'cochrane' | 'url' | 'uploaded';
    fetchedAt: string;
    agentQuery?: string;
  };
}
```

---

### 3.4 DiscoveryGrid (Enhanced)

**File**: `/components/research-notebook/DiscoveryGrid.tsx`

**Changes**:
1. **Source-aware rendering** — Dispatch card rendering based on `card.source`
2. **Add-to-Notebook dropdown** — New interaction for collecting results

**PubMed Card Component**:
```typescript
function PubMedCard({ card, onAdd }: { card: FindingCard; onAdd: (card: FindingCard) => void }) {
  return (
    <div className="p-4 border border-border/50 rounded-lg hover:bg-muted/30 transition-colors">
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2">
            <Badge variant="outline" className="bg-primary/10 text-primary border-primary/20">
              PubMed
            </Badge>
          </div>
          <h3 className="font-semibold text-foreground mb-2">{card.title}</h3>
          <p className="text-xs text-muted-foreground mb-2">
            {card.authors?.slice(0, 3).join(', ')}
            {card.authors && card.authors.length > 3 ? ', et al.' : ''}
          </p>
          <p className="text-xs text-muted-foreground mb-3">
            {card.journal} | {card.year} | PMID: {card.pmid}
          </p>
          <p className="text-sm text-foreground/80 line-clamp-3 mb-3">
            {card.abstract}
          </p>
          <div className="flex gap-2 flex-wrap">
            {card.evidenceLevel && (
              <Badge variant="secondary" className="text-xs">
                Evidence: {card.evidenceLevel.toUpperCase()}
              </Badge>
            )}
          </div>
        </div>
      </div>
      <div className="flex gap-2 mt-4">
        <AddToNotebookDropdown onAdd={() => onAdd(card)} />
        <Button variant="ghost" size="sm" asChild>
          <a href={`https://pubmed.ncbi.nlm.nih.gov/${card.pmid}`} target="_blank" rel="noopener noreferrer">
            View Full ↗
          </a>
        </Button>
      </div>
    </div>
  );
}
```

**ClinicalTrials Card Component**:
```typescript
function ClinicalTrialsCard({ card, onAdd }: { card: FindingCard; onAdd: (card: FindingCard) => void }) {
  return (
    <div className="p-4 border border-border/50 rounded-lg hover:bg-muted/30 transition-colors">
      <div className="flex items-start gap-4">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2">
            <Badge variant="outline" className="bg-success/10 text-success border-success/20">
              Clinical Trial
            </Badge>
            <Badge variant="secondary" className="text-xs">
              {card.status}
            </Badge>
          </div>
          <h3 className="font-semibold text-foreground mb-2">{card.title}</h3>
          <p className="text-xs text-muted-foreground mb-2">
            {card.nctNumber} | Phase {card.phase}
          </p>
          <p className="text-xs text-muted-foreground mb-3">
            Condition: {card.condition} | Enrollment: {card.enrollment} participants
          </p>
          <p className="text-sm text-foreground/80 font-medium">
            Primary Outcome: {card.primaryOutcome}
          </p>
        </div>
      </div>
      <div className="flex gap-2 mt-4">
        <AddToNotebookDropdown onAdd={() => onAdd(card)} />
        <Button variant="ghost" size="sm" asChild>
          <a href={`https://clinicaltrials.gov/study/${card.nctNumber}`} target="_blank" rel="noopener noreferrer">
            View on CT ↗
          </a>
        </Button>
      </div>
    </div>
  );
}
```

**Cochrane Card Component**:
```typescript
function CochraneCard({ card, onAdd }: { card: FindingCard; onAdd: (card: FindingCard) => void }) {
  return (
    <div className="p-4 border border-border/50 rounded-lg hover:bg-muted/30 transition-colors">
      <div className="flex items-start gap-4">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2">
            <Badge variant="outline" className="bg-amber-500/10 text-amber-600 border-amber-500/20">
              Cochrane
            </Badge>
          </div>
          <h3 className="font-semibold text-foreground mb-2">{card.title}</h3>
          <p className="text-xs text-muted-foreground mb-3">
            Published: {card.publicationDate} | DOI: {card.doi}
          </p>
          <p className="text-sm text-foreground/80 line-clamp-3">
            {card.reviewSummary}
          </p>
        </div>
      </div>
      <div className="flex gap-2 mt-4">
        <AddToNotebookDropdown onAdd={() => onAdd(card)} />
        <Button variant="ghost" size="sm" asChild>
          <a href={`https://doi.org/${card.doi}`} target="_blank" rel="noopener noreferrer">
            View Review ↗
          </a>
        </Button>
      </div>
    </div>
  );
}
```

---

### 3.5 Add-to-Notebook Dropdown Component

**File**: `/components/research-notebook/AddToNotebookDropdown.tsx` (new)

```typescript
interface AddToNotebookDropdownProps {
  activeNotebookId?: string;
  notebooks: ResearchNotebook[];
  onAdd: (notebookId: string, card: FindingCard) => Promise<void>;
  card: FindingCard;
}

export function AddToNotebookDropdown({
  activeNotebookId,
  notebooks,
  onAdd,
  card,
}: AddToNotebookDropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleAdd = async (notebookId: string) => {
    setIsLoading(true);
    try {
      await onAdd(notebookId, card);
      toast.success(`Added to notebook`);
      setIsOpen(false);
    } catch (error) {
      if (error instanceof Error && error.message.includes('already in notebook')) {
        toast.info('Already in this notebook');
      } else {
        toast.error('Failed to add to notebook');
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <DropdownMenu open={isOpen} onOpenChange={setIsOpen}>
      <DropdownMenuTrigger asChild>
        <Button size="sm" variant="default" disabled={isLoading}>
          {isLoading ? <Loader2 className="w-3 h-3 animate-spin mr-1" /> : <Plus className="w-3 h-3 mr-1" />}
          Add to Notebook {notebooks.length > 0 && '▼'}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-48">
        {activeNotebookId && (
          <>
            <DropdownMenuItem onClick={() => handleAdd(activeNotebookId)}>
              <span className="font-semibold">
                Add to [Active Notebook]
              </span>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
          </>
        )}
        {notebooks.length === 0 ? (
          <DropdownMenuItem disabled>
            <span className="text-xs text-muted-foreground">No notebooks created</span>
          </DropdownMenuItem>
        ) : (
          <>
            {notebooks.map(nb => (
              <DropdownMenuItem key={nb.id} onClick={() => handleAdd(nb.id)}>
                {nb.name}
              </DropdownMenuItem>
            ))}
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
```

---

### 3.6 Add Finding to Notebook Action

**File**: `/lib/actions/research/add-finding-actions.ts` (new)

```typescript
export async function addFindingToNotebookAction(
  notebookId: string,
  findingCard: FindingCard
): Promise<{ success: boolean; noteId?: string; error?: string }> {
  try {
    // 1. Validate notebook exists
    const notebook = await db.selectOne('research_notebooks', { id: notebookId });
    if (!notebook) {
      return { success: false, error: 'Notebook not found' };
    }

    // 2. Deduplication check
    const deupKey = findingCard.pmid || findingCard.nctNumber || findingCard.doi || findingCard.url;
    if (deupKey) {
      const existing = await db.selectOne('research_ingestion_sources', {
        notebook_id: notebookId,
        source_metadata: { sourceTypeDetail: findingCard.source },
        // Query JSON field for matching PMID/NCT#/DOI
      });
      if (existing) {
        return { success: false, error: 'already in notebook' };
      }
    }

    // 3. Create ingestion source record
    const sourceId = uuidv4();
    await db.insert('research_ingestion_sources', {
      id: sourceId,
      notebook_id: notebookId,
      file_name: findingCard.title,
      mime_type: 'application/json',
      source_type: 'discovery',
      extraction_method: 'agent-orchestrated',
      extraction_quality: 'standard',
      metadata: JSON.stringify(findingCard.sourceMetadata || {}),
      created_at: new Date().toISOString(),
    });

    // 4. Create native note
    const note = await createNativeNote(notebookId, {
      title: findingCard.title,
      content: formatFindingAsMarkdown(findingCard),
      source: findingCard.source,
      metadata: findingCard.sourceMetadata,
    });

    return { success: true, noteId: note.id };
  } catch (error) {
    logger.error('Failed to add finding to notebook', error);
    return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
  }
}

function formatFindingAsMarkdown(card: FindingCard): string {
  let md = `# ${card.title}\n\n`;
  
  if (card.source === 'pubmed') {
    md += `**Authors**: ${card.authors?.join(', ')}\n`;
    md += `**Journal**: ${card.journal} (${card.year})\n`;
    md += `**PMID**: ${card.pmid}\n`;
    md += `**Evidence Level**: ${card.evidenceLevel}\n\n`;
    md += `## Abstract\n${card.abstract}\n`;
  } else if (card.source === 'clinicaltrials') {
    md += `**NCT Number**: ${card.nctNumber}\n`;
    md += `**Status**: ${card.status}\n`;
    md += `**Phase**: ${card.phase}\n`;
    md += `**Condition**: ${card.condition}\n`;
    md += `**Enrollment**: ${card.enrollment}\n\n`;
    md += `**Primary Outcome**: ${card.primaryOutcome}\n`;
  } else if (card.source === 'cochrane') {
    md += `**Published**: ${card.publicationDate}\n`;
    md += `**DOI**: ${card.doi}\n\n`;
    md += `## Summary\n${card.reviewSummary}\n`;
  } else if (card.source === 'url') {
    md += `**URL**: ${card.url}\n`;
    md += `**Domain**: ${card.domain}\n`;
  }
  
  return md;
}
```

---

## 4. Error Handling & Fallback

### 4.1 Agent Processing Failures

| Scenario | Handling |
|----------|----------|
| Agent fails to parse intent | Show error toast + fall back to manual filter UI (Evidence Grade, Population, Time Horizon) |
| Agent call timeout (>10s) | Cancel request + suggest trying manual filters |
| Ollama endpoint unreachable | Disable Scout tab + show "Search unavailable, please contact admin" |
| Invalid JSON response from Agent | Log error + fall back to manual filters |

### 4.2 API Failures

| Scenario | Handling |
|----------|----------|
| Individual source fails (e.g., PubMed API down) | Show partial results from other sources + toast "Some sources unavailable" |
| All sources fail | Error message + "Try again" button + suggest manual filters |
| Rate limiting (429) | Queue requests, show "Searching..." state, retry after delay |
| Timeout on source query | Show "Source timed out, try refining your search" |

### 4.3 Notebook & Database Failures

| Scenario | Handling |
|----------|----------|
| Notebook not found | Error toast + refresh notebook list |
| Finding already in notebook | Toast "Already in notebook" + link to Review tab |
| Database write error | Toast "Failed to save finding" + retry button |
| Duplicate detection failed | Log error, proceed with add (graceful degradation) |

### 4.4 Network Issues

| Scenario | Handling |
|----------|----------|
| Offline | Toast "No internet connection" + disable Scout tab |
| Slow network | Show loading skeleton cards, stream results as they arrive |
| Partial results received | Display what came through + note about missing sources |

---

## 5. Database Schema Updates

### 5.1 research_ingestion_sources (Enhanced)

```sql
-- Add source_metadata field if not exists
ALTER TABLE research_ingestion_sources 
ADD COLUMN source_metadata TEXT DEFAULT NULL; -- JSON

-- source_metadata structure:
{
  "pmid": "12345678",
  "nctNumber": "NCT12345678",
  "doi": "10.1002/14651858.CD000000.pub5",
  "url": "https://example.com/...",
  "sourceTypeDetail": "pubmed" | "clinicaltrials" | "cochrane" | "url",
  "fetchedAt": "2026-04-12T14:30:00Z",
  "agentQuery": "RCTs of metformin for diabetes",
  "cardMetadata": {
    // Full FindingCard data serialized as backup
  }
}

-- Add index for deduplication queries
CREATE INDEX IF NOT EXISTS idx_ingestion_source_dedup 
ON research_ingestion_sources(notebook_id, source_metadata);
```

### 5.2 research_notebooks (Optional Enhancement)

```sql
-- Add search history field for future AI personalization
ALTER TABLE research_notebooks 
ADD COLUMN search_history TEXT DEFAULT NULL; -- JSON array

-- Example: ["RCTs diabetes 2024", "metformin hypertension"]
```

---

## 6. Testing Strategy

### 6.1 Unit Tests

**File**: `__tests__/discover-agent.test.ts`

- [ ] Intent parser correctly extracts evidence level, population, time horizon
- [ ] Intent parser handles ambiguous queries gracefully
- [ ] Source router selects correct APIs for given query
- [ ] Deduplication logic catches duplicate PMIDs, NCT#s, DOIs
- [ ] Card formatting correctly handles all source types
- [ ] Ranking algorithm prioritizes results appropriately
- [ ] Add-to-notebook validation catches invalid notebook IDs

### 6.2 Integration Tests

**File**: `__tests__/discover-integration.test.ts`

- [ ] End-to-end: conversational query → multi-source search → cards displayed
- [ ] Add-to-notebook: card added → appears in Review tab with correct metadata
- [ ] Duplicate detection: adding same result twice → shows deduplication message
- [ ] Fallback behavior: Agent fails → manual filters work
- [ ] URL ingestion: URL pasted → metadata extracted → card created
- [ ] File upload: PDF uploaded → text extracted → card created

### 6.3 E2E Tests

**File**: `e2e/discover.spec.ts` (Playwright)

- [ ] User types conversational query → results appear within 5 seconds
- [ ] Results include cards from multiple sources (PubMed, ClinicalTrials, Cochrane)
- [ ] Source badges correctly identify each card's origin
- [ ] User clicks "Add to Notebook" → dropdown shows available notebooks
- [ ] User selects notebook → card added + toast shown
- [ ] User navigates to Review tab → added finding appears
- [ ] User uploads PDF → file is extracted and displayed
- [ ] User pastes URL → metadata extracted and displayed
- [ ] User adds same result twice → deduplication message shown

---

## 7. Performance & Optimization

### 7.1 Search Result Streaming

- Agent intent parsing: target <500ms
- Parallel requests to 3 sources: timeout 5s per source
- Display skeleton cards while waiting for results
- Stream results as they arrive (don't wait for all sources)
- Cap results: 50 per source (150 total max)

### 7.2 Caching

- Cache recent searches (in-memory Map, cleared on notebook switch)
- Cache source responses for 1 hour (configurable)
- localStorage: save last 10 searches per notebook

### 7.3 Database Indexing

- `research_ingestion_sources(notebook_id, source_type, created_at)` — faster queries for "already in notebook" checks
- `research_ingestion_sources(notebook_id, source_metadata)` — for JSON deduplication queries (if using JSON search)

---

## 8. Security & Privacy

### 8.1 API Authentication

- PubMed: Public API (no auth required, but use rate-limiting headers)
- ClinicalTrials.gov: Public API (no auth)
- Cochrane: Scraping only (respect robots.txt, add delays)
- Ollama endpoint: Secure internal endpoint (not exposed to client)

### 8.2 Data Privacy

- Don't store full response bodies from external APIs (only extracted FindingCard)
- Don't log user search queries in plaintext
- Findings stored in user's private notebook (subject to notebook access controls)

---

## 9. Future Extensibility

### 9.1 Adding New Sources

1. Implement `SearchSource` interface:
   ```typescript
   interface SearchSource {
     name: string;
     search(params: SearchParams): Promise<FindingCard[]>;
   }
   ```

2. Register in `discover-agent-actions.ts`:
   ```typescript
   const sources = [
     new PubMedSource(),
     new ClinicalTrialsSource(),
     new CochraneSource(),
     // new MyNewSource() ← Add here
   ];
   ```

3. Update Agent's system prompt to mention new source

4. Add source-specific card component to DiscoveryGrid

5. No changes needed to orchestration layer

### 9.2 Enhancing Agent Intelligence

- **Few-shot examples**: Add sample queries to system prompt to improve intent parsing
- **Memory**: Enable Agent to remember user's past searches and preferences
- **Tools**: Add domain-specific tools (e.g., "calculate effect size," "assess bias risk")
- **Streaming**: Stream Agent's reasoning chain to UI (show how it interpreted the query)

### 9.3 Post-MVP Features

- Citation network visualization (show which papers cite each other)
- Trend analysis (research activity over time)
- PICO-structured search interface (structured form instead of conversational)
- Integration with reference management tools (Zotero, Mendeley)
- Bulk import from BibTeX/CSVs

---

## 10. Summary

**Design Complete**:
✅ Agent-First architecture with gemma4:31b orchestration  
✅ Multi-source search (PubMed, ClinicalTrials, Cochrane)  
✅ Hybrid document processing (smart extraction + optional AI enhancement)  
✅ Flexible URL ingestion (any URL supported)  
✅ Source-specific card formatting  
✅ Conversational search interface  
✅ Add-to-Notebook with dropdown selection & deduplication  
✅ Error handling with fallbacks  
✅ Comprehensive testing strategy  
✅ Database schema updates  
✅ Security & privacy considerations  
✅ Future extensibility roadmap

---

**Next Step**: Implementation plan and task breakdown
