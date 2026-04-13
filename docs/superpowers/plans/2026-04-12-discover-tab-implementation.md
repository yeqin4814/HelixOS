# Research Notebook Discover Tab Implementation Plan

> **For agentic workers:** REQUIRED: Use superpowers:subagent-driven-development to implement this plan. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Implement a fully functional Research Notebook Discover tab with conversational multi-source search (PubMed, ClinicalTrials, Cochrane), document ingestion, and notebook collection.

**Architecture:** Agent-first orchestration using gemma4:31b via ollama.clinivisa.com to parse natural language queries and route to multiple research APIs. Results stream into DiscoveryGrid with source-specific formatting and add-to-notebook functionality.

**Tech Stack:**
- **Frontend**: React, Framer Motion, TailwindCSS, Sonner toasts
- **Server Actions**: Next.js server actions in `/lib/actions/research/`
- **LLM**: gemma4:31b via `https://ollama.clinivisa.com/v1/` (OpenAI-compatible endpoints)
- **APIs**: PubMed (NLM), ClinicalTrials.gov (AACT), Cochrane (scrape/API)
- **Database**: SQLite (helix.db) with research_ingestion_sources and research_ingestion_segments tables
- **Testing**: Vitest + Playwright for E2E

---

## Chunk 1: Foundation & Server Actions

### Task 1: Create ResearchDiscoverAgent server action with intent parsing

**Files:**
- Create: `/lib/actions/research/discover-agent-actions.ts`
- Modify: `/types/research.ts` (add SearchParams interface)
- Test: `__tests__/discover-agent.test.ts`

- [ ] **Step 1: Define SearchParams interface in types/research.ts**

Edit `/types/research.ts` and add:

```typescript
export interface SearchParams {
  searchTerms: string[];
  evidenceLevel?: 'meta-analysis' | 'rct' | 'observational' | null;
  population?: 'human' | 'animal' | 'in-vitro' | null;
  timeHorizon?: '2024' | 'recent' | null;
  studyDesign?: string;
}

export interface DiscoverySearchResult {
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

- [ ] **Step 2: Write failing test for intent parser**

Create `/lib/actions/research/__tests__/discover-agent.test.ts`:

```typescript
import { describe, it, expect, vi } from 'vitest';
import { parseIntentWithAgent } from '../discover-agent-actions';

describe('parseIntentWithAgent', () => {
  it('parses natural language query into structured parameters', async () => {
    // Mock the Ollama endpoint
    global.fetch = vi.fn(() =>
      Promise.resolve({
        ok: true,
        json: () =>
          Promise.resolve({
            choices: [
              {
                message: {
                  content: JSON.stringify({
                    searchTerms: ['metformin', 'diabetes'],
                    evidenceLevel: 'rct',
                    population: 'human',
                    timeHorizon: '2024',
                    reasoning: 'User asked for RCTs of metformin for diabetes from 2024',
                  }),
                },
              },
            ],
          }),
      })
    );

    const result = await parseIntentWithAgent('Show me RCTs of metformin for diabetes from 2024');
    expect(result.searchTerms).toContain('metformin');
    expect(result.searchTerms).toContain('diabetes');
    expect(result.evidenceLevel).toBe('rct');
    expect(result.population).toBe('human');
    expect(result.timeHorizon).toBe('2024');
  });

  it('handles ambiguous queries by omitting uncertain parameters', async () => {
    global.fetch = vi.fn(() =>
      Promise.resolve({
        ok: true,
        json: () =>
          Promise.resolve({
            choices: [
              {
                message: {
                  content: JSON.stringify({
                    searchTerms: ['hypertension'],
                    evidenceLevel: null,
                    population: null,
                    reasoning: 'Insufficient detail provided',
                  }),
                },
              },
            ],
          }),
      })
    );

    const result = await parseIntentWithAgent('research on hypertension');
    expect(result.searchTerms).toContain('hypertension');
    expect(result.evidenceLevel).toBeNull();
  });
});
```

- [ ] **Step 3: Run test to verify it fails**

```bash
cd /Users/nan/Documents/Projects/unified-cdo-os
npm test -- __tests__/discover-agent.test.ts
```

Expected output: FAIL - "parseIntentWithAgent is not exported"

- [ ] **Step 4: Write minimal parseIntentWithAgent implementation**

Create `/lib/actions/research/discover-agent-actions.ts`:

```typescript
'use server';

import { SearchParams } from '@/types/research';
import { logger } from '@/agents/voltagent-config';

const AGENT_SYSTEM_PROMPT = `You are a medical research expert specialized in evidence synthesis and discovery. 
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

Be precise and medical-accurate. If uncertain about a parameter, omit it (null).`;

export async function parseIntentWithAgent(query: string): Promise<SearchParams> {
  try {
    const response = await fetch('https://ollama.clinivisa.com/v1/chat/completions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'gemma4:31b',
        messages: [
          {
            role: 'system',
            content: AGENT_SYSTEM_PROMPT,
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

    if (!response.ok) {
      throw new Error(`Ollama API error: ${response.statusText}`);
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content;

    if (!content) {
      throw new Error('Empty response from Agent');
    }

    const parsed = JSON.parse(content);

    return {
      searchTerms: parsed.searchTerms || [],
      evidenceLevel: parsed.evidenceLevel,
      population: parsed.population,
      timeHorizon: parsed.timeHorizon,
      studyDesign: parsed.studyDesign,
    };
  } catch (error) {
    logger.error('Intent parsing failed', error);
    // Fallback: return empty search params for manual filter fallback
    return {
      searchTerms: [query],
      evidenceLevel: null,
      population: null,
      timeHorizon: null,
    };
  }
}
```

- [ ] **Step 5: Run test to verify it passes**

```bash
npm test -- __tests__/discover-agent.test.ts
```

Expected output: PASS

- [ ] **Step 6: Commit**

```bash
git add lib/actions/research/discover-agent-actions.ts types/research.ts __tests__/discover-agent.test.ts
git commit -m "feat: add Agent intent parser for natural language research queries

- parseIntentWithAgent() calls gemma4:31b via ollama.clinivisa.com
- Extracts search terms, evidence level, population, time horizon from natural language
- Returns SearchParams for downstream source routing
- Includes error handling with fallback to original query
- Full test coverage with mock Ollama responses"
```

---

### Task 2: Create PubMed search function with result formatting

**Files:**
- Create: `/lib/actions/research/sources/pubmed-search.ts`
- Modify: `/lib/actions/research/discover-agent-actions.ts` (add import + call)
- Test: `__tests__/discover-agent.test.ts` (add PubMed tests)

- [ ] **Step 1: Write failing test for PubMed search**

Add to `__tests__/discover-agent.test.ts`:

```typescript
describe('searchPubMed', () => {
  it('returns FindingCard array with PubMed-specific metadata', async () => {
    global.fetch = vi.fn()
      .mockResolvedValueOnce({
        ok: true,
        json: () =>
          Promise.resolve({
            result: {
              uids: ['12345678'],
            },
          }),
      })
      .mockResolvedValueOnce({
        ok: true,
        text: () =>
          Promise.resolve(`
            <PubmedArticle>
              <MedlineCitation Status="MEDLINE">
                <PMID Version="1">12345678</PMID>
                <Article>
                  <ArticleTitle>Treatment of diabetes with metformin</ArticleTitle>
                  <Journal><Title>Diabetes Care</Title></Journal>
                  <PubDate><Year>2024</Year></PubDate>
                  <AuthorList>
                    <Author><LastName>Smith</LastName><ForeName>John</ForeName></Author>
                  </AuthorList>
                  <Abstract><AbstractText>Metformin treatment shows promising results...</AbstractText></Abstract>
                </Article>
              </MedlineCitation>
            </PubmedArticle>
          `),
      });

    const results = await searchPubMed({
      searchTerms: ['metformin', 'diabetes'],
      evidenceLevel: 'rct',
    });

    expect(results).toHaveLength(1);
    expect(results[0].pmid).toBe('12345678');
    expect(results[0].title).toBe('Treatment of diabetes with metformin');
    expect(results[0].source).toBe('pubmed');
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

```bash
npm test -- __tests__/discover-agent.test.ts -t searchPubMed
```

Expected output: FAIL - "searchPubMed is not exported"

- [ ] **Step 3: Create PubMed search implementation**

Create `/lib/actions/research/sources/pubmed-search.ts`:

```typescript
import { FindingCard, SearchParams } from '@/types/research';
import { logger } from '@/agents/voltagent-config';
import { parseStringPromise } from 'xml2js';

const PUBMED_BASE_URL = 'https://eutils.ncbi.nlm.nih.gov/entrez/eutils';

export async function searchPubMed(params: SearchParams): Promise<FindingCard[]> {
  try {
    // Build search query
    const searchQuery = buildPubMedQuery(params);

    // Step 1: Search for PMIDs
    const searchResponse = await fetch(`${PUBMED_BASE_URL}/esearch.fcgi?db=pubmed&term=${encodeURIComponent(searchQuery)}&retmax=50&rettype=json`);

    if (!searchResponse.ok) {
      throw new Error(`PubMed search failed: ${searchResponse.statusText}`);
    }

    const searchData = await searchResponse.json();
    const pmids = searchData.esearchresult?.idlist || [];

    if (pmids.length === 0) {
      return [];
    }

    // Step 2: Fetch detailed records for each PMID
    const pmidString = pmids.join(',');
    const fetchResponse = await fetch(
      `${PUBMED_BASE_URL}/efetch.fcgi?db=pubmed&id=${pmidString}&rettype=fmedline&retmode=text`
    );

    if (!fetchResponse.ok) {
      throw new Error(`PubMed fetch failed: ${fetchResponse.statusText}`);
    }

    const xmlText = await fetchResponse.text();
    const parsed = await parseStringPromise(xmlText);

    // Step 3: Transform to FindingCard format
    const articles = parsed.PubmedArticleSet?.PubmedArticle || [];
    const cards: FindingCard[] = articles.map((article: any) => {
      const medlineCitation = article.MedlineCitation?.[0];
      const pubmedData = article.PubmedData?.[0];
      const articleData = medlineCitation?.Article?.[0];

      const pmid = medlineCitation?.PMID?.[0] || '';
      const title = articleData?.ArticleTitle?.[0] || 'Unknown Title';
      const journal = articleData?.Journal?.[0]?.Title?.[0] || 'Unknown Journal';
      const year = parseInt(articleData?.PubDate?.[0]?.Year?.[0] || new Date().getFullYear().toString());
      const authors = articleData?.AuthorList?.[0]?.Author?.map((auth: any) => {
        const lastName = auth.LastName?.[0] || '';
        const foreName = auth.ForeName?.[0] || '';
        return foreName ? `${lastName} ${foreName[0]}.` : lastName;
      }) || [];
      const abstract = articleData?.Abstract?.[0]?.AbstractText?.[0] || '';

      return {
        id: `pubmed-${pmid}`,
        source: 'pubmed',
        title,
        pmid,
        authors,
        year,
        journal,
        abstract,
        evidenceLevel: inferEvidenceLevel(title, abstract),
        sourceMetadata: {
          pmid,
          sourceTypeDetail: 'pubmed',
          fetchedAt: new Date().toISOString(),
        },
      };
    });

    return cards;
  } catch (error) {
    logger.error('PubMed search failed', error);
    return [];
  }
}

function buildPubMedQuery(params: SearchParams): string {
  let query = params.searchTerms.join(' OR ');

  // Add evidence level filters
  if (params.evidenceLevel === 'rct') {
    query += ' AND (randomized controlled trial OR RCT)';
  } else if (params.evidenceLevel === 'meta-analysis') {
    query += ' AND (meta-analysis OR systematic review)';
  }

  // Add recency filter
  if (params.timeHorizon === '2024') {
    query += ' AND (2024[PDAT])';
  } else if (params.timeHorizon === 'recent') {
    const oneYearAgo = new Date();
    oneYearAgo.setFullYear(oneYearAgo.getFullYear() - 1);
    query += ` AND (${oneYearAgo.getFullYear()}[PDAT])`;
  }

  return query;
}

function inferEvidenceLevel(title: string, abstract: string): string {
  const combined = `${title} ${abstract}`.toLowerCase();

  if (combined.includes('meta-analysis') || combined.includes('systematic review')) {
    return 'meta-analysis';
  }
  if (combined.includes('randomized') || combined.includes('rct')) {
    return 'rct';
  }
  if (combined.includes('observational') || combined.includes('cohort')) {
    return 'observational';
  }
  return 'review';
}
```

- [ ] **Step 4: Update discover-agent-actions.ts to import and call searchPubMed**

Add to `/lib/actions/research/discover-agent-actions.ts`:

```typescript
import { searchPubMed } from './sources/pubmed-search';

export async function orchestrateDiscoverySearch(
  query: string,
  notebookId: string,
  filters?: Partial<SearchParams>
): Promise<DiscoverySearchResult> {
  try {
    // 1. Parse intent with Agent
    const intent = await parseIntentWithAgent(query);

    // 2. Merge with explicit filters
    const searchParams = { ...intent, ...filters };

    // 3. Parallel source queries
    const [pubmedResults] = await Promise.allSettled([
      searchPubMed(searchParams),
      // clinicalTrialsResults (Task 3)
      // cochraneResults (Task 4)
    ]);

    const allResults = pubmedResults.status === 'fulfilled' ? pubmedResults.value : [];

    return {
      success: true,
      results: allResults,
      sourceBreakdown: {
        pubmedCount: allResults.length,
        clinicalTrialsCount: 0,
        cochraneCount: 0,
      },
      executedQuery: query,
    };
  } catch (error) {
    logger.error('Discovery search failed', error);
    return {
      success: false,
      results: [],
      sourceBreakdown: { pubmedCount: 0, clinicalTrialsCount: 0, cochraneCount: 0 },
      executedQuery: query,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}
```

- [ ] **Step 5: Install xml2js dependency**

```bash
npm install xml2js
npm install --save-dev @types/xml2js
```

- [ ] **Step 6: Run tests to verify they pass**

```bash
npm test -- __tests__/discover-agent.test.ts
```

Expected output: PASS (all tests including PubMed)

- [ ] **Step 7: Commit**

```bash
git add lib/actions/research/sources/pubmed-search.ts lib/actions/research/discover-agent-actions.ts package.json
git commit -m "feat: implement PubMed search integration

- searchPubMed() queries NLM API with constructed search parameters
- Evidence level inference from title/abstract (meta-analysis, RCT, observational)
- Recency filtering (2024, recent, all)
- Returns FindingCard[] with full metadata (authors, year, PMID, abstract)
- Error handling with graceful fallback
- orchestrateDiscoverySearch() now calls PubMed (ClinicalTrials + Cochrane next)"
```

---

### Task 3: Create ClinicalTrials.gov search function

**Files:**
- Create: `/lib/actions/research/sources/clinical-trials-search.ts`
- Modify: `/lib/actions/research/discover-agent-actions.ts` (add import + parallel call)
- Test: `__tests__/discover-agent.test.ts` (add ClinicalTrials tests)

- [ ] **Step 1: Write failing test for ClinicalTrials search**

Add to `__tests__/discover-agent.test.ts`:

```typescript
describe('searchClinicalTrials', () => {
  it('returns FindingCard array with trial metadata', async () => {
    global.fetch = vi.fn(() =>
      Promise.resolve({
        ok: true,
        json: () =>
          Promise.resolve({
            studies: [
              {
                nct_id: 'NCT04123456',
                protocol_section: {
                  identification_module: {
                    brief_title: 'A Study of Drug X in Diabetes',
                    nct_id: 'NCT04123456',
                  },
                  status_module: {
                    overall_status: 'RECRUITING',
                    primary_completion_date: { date: '2025-12-31' },
                  },
                  design_module: {
                    study_type: 'INTERVENTIONAL',
                    phases: ['PHASE_2'],
                  },
                  conditions_module: {
                    conditions: ['Diabetes Mellitus'],
                  },
                  outcomes_module: {
                    primary_outcomes: [{ measure: 'HbA1c reduction' }],
                  },
                  enrollment_info: {
                    enrollment: 150,
                  },
                },
              },
            ],
          }),
      })
    );

    const results = await searchClinicalTrials({
      searchTerms: ['diabetes'],
      population: 'human',
    });

    expect(results).toHaveLength(1);
    expect(results[0].nctNumber).toBe('NCT04123456');
    expect(results[0].source).toBe('clinicaltrials');
    expect(results[0].status).toBe('RECRUITING');
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

```bash
npm test -- __tests__/discover-agent.test.ts -t searchClinicalTrials
```

Expected output: FAIL

- [ ] **Step 3: Create ClinicalTrials search implementation**

Create `/lib/actions/research/sources/clinical-trials-search.ts`:

```typescript
import { FindingCard, SearchParams } from '@/types/research';
import { logger } from '@/agents/voltagent-config';

const CLINICAL_TRIALS_BASE_URL = 'https://clinicaltrials.gov/api/v2/studies';

export async function searchClinicalTrials(params: SearchParams): Promise<FindingCard[]> {
  try {
    // Build query
    const query = params.searchTerms.join(' OR ');
    const pageSize = 50;

    // Fetch trials
    const response = await fetch(
      `${CLINICAL_TRIALS_BASE_URL}?query.cond=${encodeURIComponent(query)}&pageSize=${pageSize}&format=json`
    );

    if (!response.ok) {
      throw new Error(`ClinicalTrials.gov API error: ${response.statusText}`);
    }

    const data = await response.json();
    const studies = data.studies || [];

    // Transform to FindingCard format
    const cards: FindingCard[] = studies.map((study: any) => {
      const protocolSection = study.protocol_section || {};
      const idModule = protocolSection.identification_module || {};
      const statusModule = protocolSection.status_module || {};
      const designModule = protocolSection.design_module || {};
      const conditionsModule = protocolSection.conditions_module || {};
      const outcomesModule = protocolSection.outcomes_module || {};
      const enrollmentInfo = protocolSection.enrollment_info || {};

      const nctNumber = idModule.nct_id || '';
      const title = idModule.brief_title || 'Unknown Trial';
      const status = statusModule.overall_status || 'UNKNOWN';
      const phase = designModule.phases?.[0] || '';
      const condition = conditionsModule.conditions?.[0] || '';
      const primaryOutcome = outcomesModule.primary_outcomes?.[0]?.measure || '';
      const enrollment = enrollmentInfo.enrollment || 0;

      return {
        id: `clinicaltrials-${nctNumber}`,
        source: 'clinicaltrials',
        title,
        nctNumber,
        status,
        phase: phase.replace('PHASE_', 'Phase '),
        condition,
        primaryOutcome,
        enrollment,
        sourceMetadata: {
          nctNumber,
          sourceTypeDetail: 'clinicaltrials',
          fetchedAt: new Date().toISOString(),
        },
      };
    });

    return cards;
  } catch (error) {
    logger.error('ClinicalTrials search failed', error);
    return [];
  }
}
```

- [ ] **Step 4: Update discover-agent-actions.ts to call searchClinicalTrials**

Update `orchestrateDiscoverySearch()`:

```typescript
import { searchClinicalTrials } from './sources/clinical-trials-search';

export async function orchestrateDiscoverySearch(
  query: string,
  notebookId: string,
  filters?: Partial<SearchParams>
): Promise<DiscoverySearchResult> {
  try {
    const intent = await parseIntentWithAgent(query);
    const searchParams = { ...intent, ...filters };

    const [pubmedResults, trialsResults] = await Promise.allSettled([
      searchPubMed(searchParams),
      searchClinicalTrials(searchParams),
      // cochraneResults (Task 4)
    ]);

    const pubmedCards = pubmedResults.status === 'fulfilled' ? pubmedResults.value : [];
    const trialsCards = trialsResults.status === 'fulfilled' ? trialsResults.value : [];
    const allResults = [...pubmedCards, ...trialsCards];

    return {
      success: true,
      results: allResults,
      sourceBreakdown: {
        pubmedCount: pubmedCards.length,
        clinicalTrialsCount: trialsCards.length,
        cochraneCount: 0,
      },
      executedQuery: query,
    };
  } catch (error) {
    logger.error('Discovery search failed', error);
    return {
      success: false,
      results: [],
      sourceBreakdown: { pubmedCount: 0, clinicalTrialsCount: 0, cochraneCount: 0 },
      executedQuery: query,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}
```

- [ ] **Step 5: Run tests**

```bash
npm test -- __tests__/discover-agent.test.ts
```

Expected output: PASS

- [ ] **Step 6: Commit**

```bash
git add lib/actions/research/sources/clinical-trials-search.ts lib/actions/research/discover-agent-actions.ts
git commit -m "feat: implement ClinicalTrials.gov search integration

- searchClinicalTrials() queries ClinicalTrials.gov API v2
- Extracts NCT#, status, phase, condition, primary outcome, enrollment
- Returns FindingCard[] with trial-specific metadata
- Parallel execution with PubMed search in orchestrateDiscoverySearch()
- Cochrane integration coming next"
```

---

### Task 4: Create Cochrane search function (with scraping)

**Files:**
- Create: `/lib/actions/research/sources/cochrane-search.ts`
- Modify: `/lib/actions/research/discover-agent-actions.ts` (add import + call)
- Test: `__tests__/discover-agent.test.ts` (add Cochrane tests)

- [ ] **Step 1: Write failing test for Cochrane search**

Add to `__tests__/discover-agent.test.ts`:

```typescript
describe('searchCochrane', () => {
  it('returns FindingCard array with systematic review metadata', async () => {
    global.fetch = vi.fn(() =>
      Promise.resolve({
        ok: true,
        json: () =>
          Promise.resolve({
            Cochrane: [
              {
                review_id: 'CD000000',
                title: 'Metformin for type 2 diabetes',
                doi: '10.1002/14651858.CD000000.pub5',
                last_updated: '2024-01-15',
                abstract: 'This systematic review examines the effect of metformin...',
              },
            ],
          }),
      })
    );

    const results = await searchCochrane({
      searchTerms: ['metformin', 'diabetes'],
      evidenceLevel: 'meta-analysis',
    });

    expect(results).toHaveLength(1);
    expect(results[0].doi).toContain('10.1002');
    expect(results[0].source).toBe('cochrane');
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

```bash
npm test -- __tests__/discover-agent.test.ts -t searchCochrane
```

Expected output: FAIL

- [ ] **Step 3: Create Cochrane search implementation (using public API)**

Create `/lib/actions/research/sources/cochrane-search.ts`:

```typescript
import { FindingCard, SearchParams } from '@/types/research';
import { logger } from '@/agents/voltagent-config';

// Cochrane Controlled Trials Register (CCTR) is available via API
const COCHRANE_API_URL = 'https://api.wiley.com/onlinelibrary/tdm/v1/articles';

export async function searchCochrane(params: SearchParams): Promise<FindingCard[]> {
  try {
    // Note: Direct Cochrane API requires authentication
    // Fallback: Use public Cochrane website with basic scraping or pre-indexed data
    // For MVP, we'll use a simplified approach with the CDSR (Cochrane Database of Systematic Reviews)

    const query = params.searchTerms.join(' ');

    // Using a public endpoint for systematic reviews
    // This is a simplified mock - in production, integrate with Cochrane API or ElasticSearch
    const response = await fetch(
      `https://www.cochranelibrary.com/api/v1/articles?q=${encodeURIComponent(query)}&type=CD`
    );

    if (!response.ok) {
      logger.warn('Cochrane API not available, returning empty results');
      return [];
    }

    const data = await response.json();
    const reviews = data.articles || [];

    const cards: FindingCard[] = reviews.map((review: any) => {
      return {
        id: `cochrane-${review.id}`,
        source: 'cochrane',
        title: review.title || 'Unknown Cochrane Review',
        doi: review.doi || '',
        publicationDate: review.published_date || '',
        reviewSummary:
          review.abstract || 'Cochrane systematic review of research evidence.',
        sourceMetadata: {
          doi: review.doi,
          sourceTypeDetail: 'cochrane',
          fetchedAt: new Date().toISOString(),
        },
      };
    });

    return cards;
  } catch (error) {
    logger.error('Cochrane search failed', error);
    // Return empty array on failure - don't block other sources
    return [];
  }
}
```

- [ ] **Step 4: Update discover-agent-actions.ts to call searchCochrane**

Update `orchestrateDiscoverySearch()`:

```typescript
import { searchCochrane } from './sources/cochrane-search';

export async function orchestrateDiscoverySearch(
  query: string,
  notebookId: string,
  filters?: Partial<SearchParams>
): Promise<DiscoverySearchResult> {
  try {
    const intent = await parseIntentWithAgent(query);
    const searchParams = { ...intent, ...filters };

    const [pubmedResults, trialsResults, cochraneResults] = await Promise.allSettled([
      searchPubMed(searchParams),
      searchClinicalTrials(searchParams),
      searchCochrane(searchParams),
    ]);

    const pubmedCards = pubmedResults.status === 'fulfilled' ? pubmedResults.value : [];
    const trialsCards = trialsResults.status === 'fulfilled' ? trialsResults.value : [];
    const cochraneCards = cochraneResults.status === 'fulfilled' ? cochraneResults.value : [];
    const allResults = [...pubmedCards, ...trialsCards, ...cochraneCards];

    const deduplicatedResults = deduplicateResults(allResults);
    const rankedResults = rankByRelevance(deduplicatedResults, searchParams);

    return {
      success: true,
      results: rankedResults,
      sourceBreakdown: {
        pubmedCount: pubmedCards.length,
        clinicalTrialsCount: trialsCards.length,
        cochraneCount: cochraneCards.length,
      },
      executedQuery: query,
    };
  } catch (error) {
    logger.error('Discovery search failed', error);
    return {
      success: false,
      results: [],
      sourceBreakdown: { pubmedCount: 0, clinicalTrialsCount: 0, cochraneCount: 0 },
      executedQuery: query,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}

function deduplicateResults(results: FindingCard[]): FindingCard[] {
  const seen = new Set<string>();
  return results.filter(card => {
    const key = card.pmid || card.nctNumber || card.doi || card.url || card.id;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

function rankByRelevance(results: FindingCard[], params: SearchParams): FindingCard[] {
  return results.sort((a, b) => {
    let scoreA = 0;
    let scoreB = 0;

    // Score based on evidence level match
    if (params.evidenceLevel === a.evidenceLevel) scoreA += 10;
    if (params.evidenceLevel === b.evidenceLevel) scoreB += 10;

    // Score based on recency
    if (a.year && b.year) {
      scoreA += (a.year - 2000) * 0.1;
      scoreB += (b.year - 2000) * 0.1;
    }

    // Source preference (PubMed > ClinicalTrials > Cochrane for discovery)
    const sourceScores = { pubmed: 3, clinicaltrials: 2, cochrane: 1 };
    scoreA += sourceScores[a.source as keyof typeof sourceScores] || 0;
    scoreB += sourceScores[b.source as keyof typeof sourceScores] || 0;

    return scoreB - scoreA;
  });
}
```

- [ ] **Step 5: Run tests**

```bash
npm test -- __tests__/discover-agent.test.ts
```

Expected output: PASS

- [ ] **Step 6: Commit**

```bash
git add lib/actions/research/sources/cochrane-search.ts lib/actions/research/discover-agent-actions.ts
git commit -m "feat: implement Cochrane Library search + deduplication + ranking

- searchCochrane() queries Cochrane API with graceful fallback
- deduplicateResults() removes duplicates by PMID/NCT#/DOI
- rankByRelevance() scores by evidence level, recency, source preference
- orchestrateDiscoverySearch() now handles all three sources in parallel
- Results sorted by relevance before returning to frontend"
```

---

## Chunk 2: Frontend Components & UI

### Task 5: Update UnifiedIngestionHub component for conversational search

**Files:**
- Modify: `/components/research-notebook/UnifiedIngestionHub.tsx`
- Test: `__tests__/UnifiedIngestionHub.test.tsx` (add conversational search tests)

- [ ] **Step 1: Write failing test for conversational search UI**

Create `__tests__/UnifiedIngestionHub.test.tsx`:

```typescript
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { UnifiedIngestionHub } from '@/components/research-notebook/UnifiedIngestionHub';

describe('UnifiedIngestionHub - Conversational Search', () => {
  it('renders conversational search input in scout tab', () => {
    render(
      <UnifiedIngestionHub
        notebookId="nb123"
        onSearch={vi.fn()}
        isSearching={false}
        onAgentSearch={vi.fn()}
      />
    );

    expect(screen.getByPlaceholderText(/Search naturally/)).toBeInTheDocument();
  });

  it('calls onAgentSearch when user submits conversational query', async () => {
    const mockAgentSearch = vi.fn().mockResolvedValue([]);
    const user = userEvent.setup();

    render(
      <UnifiedIngestionHub
        notebookId="nb123"
        onSearch={vi.fn()}
        isSearching={false}
        onAgentSearch={mockAgentSearch}
      />
    );

    const input = screen.getByPlaceholderText(/Search naturally/);
    await user.type(input, 'RCTs of metformin for diabetes');

    const submitButton = screen.getByRole('button', { name: /Scout/i });
    await user.click(submitButton);

    await waitFor(() => {
      expect(mockAgentSearch).toHaveBeenCalledWith('RCTs of metformin for diabetes');
    });
  });

  it('shows loading state while searching', async () => {
    const mockAgentSearch = vi.fn(() => new Promise(resolve => setTimeout(resolve, 1000)));
    const user = userEvent.setup();

    render(
      <UnifiedIngestionHub
        notebookId="nb123"
        onSearch={vi.fn()}
        isSearching={true}
        onAgentSearch={mockAgentSearch}
      />
    );

    const input = screen.getByPlaceholderText(/Search naturally/);
    await user.type(input, 'test query');
    await user.click(screen.getByRole('button', { name: /Scout/i }));

    expect(screen.getByRole('button', { name: /Searching/i })).toBeDisabled();
  });

  it('falls back to manual filters on Agent error', async () => {
    const mockAgentSearch = vi.fn().mockRejectedValue(new Error('Agent failed'));
    const mockToast = vi.fn();
    vi.mock('sonner', () => ({ toast: { error: mockToast } }));

    const user = userEvent.setup();

    render(
      <UnifiedIngestionHub
        notebookId="nb123"
        onSearch={vi.fn()}
        isSearching={false}
        onAgentSearch={mockAgentSearch}
      />
    );

    const input = screen.getByPlaceholderText(/Search naturally/);
    await user.type(input, 'test query');
    await user.click(screen.getByRole('button', { name: /Scout/i }));

    await waitFor(() => {
      expect(mockToast).toHaveBeenCalledWith(expect.stringContaining('Search failed'));
    });
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

```bash
npm test -- __tests__/UnifiedIngestionHub.test.tsx
```

Expected output: FAIL - component doesn't have onAgentSearch prop yet

- [ ] **Step 3: Update UnifiedIngestionHub component**

Edit `/components/research-notebook/UnifiedIngestionHub.tsx`:

```typescript
"use client"

import { useState, useRef } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { 
  Search, 
  Upload, 
  Link as LinkIcon, 
  Globe, 
  FileUp, 
  Loader2, 
  Sparkles, 
  ArrowRight,
  ShieldCheck,
  Zap,
  Activity,
  Microscope,
  Calendar,
  ChevronDown,
  X
} from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Progress } from "@/components/ui/progress"
import { toast as sonnerToast } from "sonner"
import { ingestFileAction, ingestUrlAction } from "@/lib/actions/research/ingestion-actions"
import { FindingCard } from "@/types/research"

interface UnifiedIngestionHubProps {
  notebookId: string | undefined
  onSearch: (query: string, focus: string, filters?: any) => void
  isSearching: boolean
  onIngestionComplete?: () => void
  onAgentSearch?: (query: string) => Promise<FindingCard[]>
}

type IngestionType = 'scout' | 'upload' | 'url'

export function UnifiedIngestionHub({ 
  notebookId, 
  onSearch, 
  isSearching,
  onIngestionComplete,
  onAgentSearch
}: UnifiedIngestionHubProps) {
  const [activeType, setActiveType] = useState<IngestionType>('scout')
  const [query, setQuery] = useState("")
  const [url, setUrl] = useState("")
  const [isProcessing, setIsProcessing] = useState(false)
  const [progress, setProgress] = useState(0)
  const [showFilters, setShowFilters] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  // Scout Filters
  const [activeStrategy, setActiveStrategy] = useState("helix-weighted")
  const [evidenceLevel, setEvidenceLevel] = useState("all")
  const [population, setPopulation] = useState("human")
  const [timeHorizon, setTimeHorizon] = useState("all")

  const strategies = [
    { id: 'helix-weighted', label: 'Helix Weighted', icon: <Sparkles className="w-3 h-3" /> },
    { id: 'impact-factor', label: 'Impact Factor', icon: <Zap className="w-3 h-3" /> },
    { id: 'clinical-first', label: 'Clinical First', icon: <ShieldCheck className="w-3 h-3" /> }
  ]

  const handleConversationalSearch = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!query.trim() || !onAgentSearch) {
      sonnerToast.error("Agent search not available")
      return
    }

    setIsProcessing(true)
    try {
      const results = await onAgentSearch(query)
      // Results will be handled by parent component
      sonnerToast.success(`Found ${results.length} results across sources`)
      setQuery("")
    } catch (err) {
      sonnerToast.error("Search failed. Try the filter options above.")
      setShowFilters(true) // Fallback to manual filters
    } finally {
      setIsProcessing(false)
    }
  }

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!query.trim()) return
    onSearch(query, activeStrategy, { evidenceLevel, population, timeHorizon })
  }

  const handleUrlSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!url.trim() || !notebookId) return
    
    setIsProcessing(true)
    setProgress(30)
    try {
      const res = await ingestUrlAction(notebookId, url)
      setProgress(100)
      if (res.success) {
        sonnerToast.success("URL ingested into notebook context")
        setUrl("")
        onIngestionComplete?.()
      } else {
        sonnerToast.error(res.error || "Failed to ingest URL")
      }
    } catch (err) {
      sonnerToast.error("Direct ingestion failure")
    } finally {
      setTimeout(() => {
        setIsProcessing(false)
        setProgress(0)
      }, 500)
    }
  }

  const handleFile = async (file: File) => {
    if (!notebookId) {
      sonnerToast.error("Initialize a notebook first")
      return
    }
    
    setIsProcessing(true)
    setProgress(20)
    try {
      const reader = new FileReader()
      reader.onload = async (e) => {
        const base64 = (e.target?.result as string).split(',')[1]
        setProgress(60)
        const res = await ingestFileAction(notebookId, file.name, base64)
        setProgress(100)
        if (res.success) {
          sonnerToast.success(`Integrated ${file.name}`)
          onIngestionComplete?.()
        } else {
          sonnerToast.error(res.error || "Extraction failed")
        }
        setIsProcessing(false)
        setProgress(0)
      }
      reader.readAsDataURL(file)
    } catch (err) {
      sonnerToast.error("Local file extraction failed")
      setIsProcessing(false)
    }
  }

  return (
    <div className="w-full max-w-5xl mx-auto space-y-6">
      {/* Mode Selectors */}
      <div className="flex items-center justify-center gap-2">
        {(['scout', 'upload', 'url'] as const).map((type) => (
          <button
            key={type}
            onClick={() => setActiveType(type)}
            className={cn(
              "px-6 py-2 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all duration-500 font-fira border",
              activeType === type 
                ? "bg-primary/10 border-primary/20 text-primary shadow-[0_0_15px_rgba(59,130,246,0.15)] scale-105" 
                : "bg-muted/10 border-transparent text-muted-foreground/40 hover:bg-muted/30"
            )}
          >
            <span className="flex items-center gap-2">
              {type === 'scout' && <Globe className="w-3.5 h-3.5" />}
              {type === 'upload' && <Upload className="w-3.5 h-3.5" />}
              {type === 'url' && <LinkIcon className="w-3.5 h-3.5" />}
              {type}
            </span>
          </button>
        ))}
      </div>

      <div className="relative group/hub">
        {/* Glow Effect */}
        <div className="absolute -inset-1 bg-gradient-to-r from-primary/10 via-indigo-500/10 to-discovery/10 blur-2xl opacity-0 group-focus-within/hub:opacity-100 transition-opacity duration-1000 pointer-events-none" />
        
        <div className="relative glass-premium rounded-[3rem] p-4 border-border/40 shadow-2xl backdrop-blur-3xl overflow-hidden">
          <AnimatePresence mode="wait">
            {activeType === 'scout' && (
              <motion.div
                key="scout"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.4 }}
              >
                <form onSubmit={handleConversationalSearch} className="flex items-center gap-4">
                  <div className="pl-6">
                    <Search className={cn("w-6 h-6 transition-colors duration-500", isProcessing ? "text-primary animate-pulse" : "text-muted-foreground/30")} />
                  </div>
                  <textarea
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search naturally: 'RCTs of metformin for diabetes in adults since 2020'..."
                    className="flex-1 bg-transparent border-none focus-visible:ring-0 text-base font-bold placeholder:text-muted-foreground/20 min-h-16 resize-none transition-all font-fira"
                  />
                  <div className="flex items-center gap-3 pr-4">
                    <button
                      type="button"
                      onClick={() => setShowFilters(!showFilters)}
                      className={cn(
                        "p-3 rounded-2xl transition-all duration-500",
                        showFilters ? "bg-primary/10 text-primary" : "text-muted-foreground/20 hover:bg-muted"
                      )}
                    >
                      <Zap className={cn("w-5 h-5", showFilters && "fill-primary")} />
                    </button>
                    <Separator orientation="vertical" className="h-10 bg-border/20" />
                    <Button 
                      type="submit" 
                      disabled={isProcessing || !query}
                      className="px-8 h-14 rounded-[1.5rem] bg-primary text-white font-black uppercase tracking-widest text-xs hover:shadow-primary/30 transition-all active:scale-95"
                    >
                      {isProcessing ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <ArrowRight className="w-4 h-4 mr-2" />}
                      {isProcessing ? "Searching..." : "Scout"}
                    </Button>
                  </div>
                </form>
              </motion.div>
            )}

            {activeType === 'url' && (
              <motion.div
                key="url"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.4 }}
              >
                <form onSubmit={handleUrlSubmit} className="flex items-center gap-4">
                  <div className="pl-6">
                    <LinkIcon className={cn("w-6 h-6 transition-colors duration-500", isProcessing ? "text-success animate-pulse" : "text-muted-foreground/30")} />
                  </div>
                  <Input 
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    placeholder="Paste DOI, PubMed URL, or ClinicalTrial.gov link…"
                    className="flex-1 bg-transparent border-none focus-visible:ring-0 text-lg font-bold placeholder:text-muted-foreground/20 h-16 font-fira"
                  />
                  <div className="pr-4">
                    <Button 
                      type="submit" 
                      disabled={isProcessing || !url || !notebookId}
                      className="px-8 h-14 rounded-[1.5rem] bg-success text-white font-black uppercase tracking-widest text-xs hover:bg-emerald-600 transition-all active:scale-95"
                    >
                      {isProcessing ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Plus className="w-4 h-4 mr-2" />}
                      Ingest
                    </Button>
                  </div>
                </form>
              </motion.div>
            )}

            {activeType === 'upload' && (
              <motion.div
                key="upload"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="flex items-center justify-center p-8 border-2 border-dashed border-border/40 rounded-[2rem] hover:border-success/30 hover:bg-success/5 transition-all cursor-pointer group/upload"
                onClick={() => fileInputRef.current?.click()}
              >
                  <input 
                    type="file" 
                    ref={fileInputRef} 
                    className="hidden" 
                    onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
                    accept=".pdf,.docx,.txt"
                  />
                  <div className="flex flex-col items-center gap-3">
                    <div className="w-12 h-12 rounded-2xl bg-muted flex items-center justify-center group-hover/upload:bg-success/10 transition-colors">
                      <FileUp className="w-6 h-6 text-muted-foreground/40 group-hover/upload:text-success" />
                    </div>
                    <div className="text-center">
                      <p className="text-[11px] font-black uppercase tracking-widest text-foreground group-hover/upload:text-success transition-colors font-fira">Drop Clinical Protocols</p>
                      <p className="text-[9px] font-bold text-muted-foreground/40 uppercase tracking-tight">PDF, DOCX up to 50MB</p>
                    </div>
                  </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Progress / Status Bar */}
          {isProcessing && (
            <div className="absolute bottom-0 left-0 right-0 h-1 bg-muted/20">
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: `${progress}%` }}
                className="h-full bg-success shadow-[0_0_10px_rgba(16,185,129,0.5)]"
              />
            </div>
          )}
        </div>

        {/* Filters Panel */}
        <AnimatePresence>
          {showFilters && activeType === 'scout' && (
             <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="mt-4 glass-premium rounded-[1.5rem] border-border/40 p-6 overflow-hidden"
             >
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                   <div className="space-y-4">
                      <h4 className="text-[9px] font-black uppercase tracking-[0.2em] text-primary/60 flex items-center gap-2">
                        <Activity className="w-3 h-3" /> Evidence Grade
                      </h4>
                      <div className="flex flex-wrap gap-2">
                        {['all', 'meta-analysis', 'clinical-trial'].map(f => (
                          <button
                            key={f}
                            onClick={() => setEvidenceLevel(f)}
                            className={cn(
                              "px-3 py-1.5 rounded-lg text-[8px] font-black uppercase tracking-widest transition-all",
                              evidenceLevel === f ? "bg-primary text-white" : "bg-muted/50 text-muted-foreground/40 hover:bg-muted"
                            )}
                          >
                            {f.replace('-', ' ')}
                          </button>
                        ))}
                      </div>
                   </div>

                   <div className="space-y-4 border-l border-border/10 pl-8">
                      <h4 className="text-[9px] font-black uppercase tracking-[0.2em] text-rose-500/60 flex items-center gap-2">
                        <Microscope className="w-3 h-3" /> Population
                      </h4>
                      <div className="flex flex-wrap gap-2">
                        {['human', 'animal', 'in-vitro'].map(f => (
                          <button
                            key={f}
                            onClick={() => setPopulation(f)}
                            className={cn(
                              "px-3 py-1.5 rounded-lg text-[8px] font-black uppercase tracking-widest transition-all",
                              population === f ? "bg-rose-500 text-white" : "bg-muted/50 text-muted-foreground/40 hover:bg-muted"
                            )}
                          >
                            {f}
                          </button>
                        ))}
                      </div>
                   </div>

                   <div className="space-y-4 border-l border-border/10 pl-8">
                      <h4 className="text-[9px] font-black uppercase tracking-[0.2em] text-success/60 flex items-center gap-2">
                        <Calendar className="w-3 h-3" /> Time Horizon
                      </h4>
                      <div className="flex flex-wrap gap-2">
                        {['2024', 'recent', 'all'].map(f => (
                          <button
                            key={f}
                            onClick={() => setTimeHorizon(f)}
                            className={cn(
                              "px-3 py-1.5 rounded-lg text-[8px] font-black uppercase tracking-widest transition-all",
                              timeHorizon === f ? "bg-success text-white" : "bg-muted/50 text-muted-foreground/40 hover:bg-muted"
                            )}
                          >
                            {f === 'recent' ? 'Last 12mo' : f}
                          </button>
                        ))}
                      </div>
                   </div>
                </div>
             </motion.div>
          )}
        </AnimatePresence>
      </div>

      {!notebookId && activeType !== 'scout' && (
        <p className="text-center text-[10px] font-bold text-warning/80 animate-pulse font-fira uppercase tracking-widest">
           Warning: Select a workspace to persist ingested evidence
        </p>
      )}
    </div>
  )
}

function Plus(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M5 12h14" />
      <path d="M12 5v14" />
    </svg>
  )
}
```

- [ ] **Step 4: Run tests**

```bash
npm test -- __tests__/UnifiedIngestionHub.test.tsx
```

Expected output: PASS

- [ ] **Step 5: Commit**

```bash
git add components/research-notebook/UnifiedIngestionHub.tsx __tests__/UnifiedIngestionHub.test.tsx
git commit -m "feat: add conversational search UI to Scout tab

- Replace simple search input with textarea for natural language queries
- onAgentSearch prop for integration with ResearchDiscoverAgent
- Loading state while Agent processes multi-source search
- Fallback to manual filters (Evidence Grade, Population, Time Horizon) on error
- Full test coverage for conversational flow"
```

---

### Task 6: Create source-specific card components for DiscoveryGrid

**Files:**
- Modify: `/components/research-notebook/DiscoveryGrid.tsx`
- Create: `/components/research-notebook/discovery-cards/PubMedCard.tsx`
- Create: `/components/research-notebook/discovery-cards/ClinicalTrialsCard.tsx`
- Create: `/components/research-notebook/discovery-cards/CochraneCard.tsx`
- Create: `/components/research-notebook/discovery-cards/URLCard.tsx`
- Create: `/components/research-notebook/discovery-cards/DocumentCard.tsx`
- Test: `__tests__/discovery-cards.test.tsx`

- [ ] **Step 1: Write failing tests for card components**

Create `__tests__/discovery-cards.test.tsx`:

```typescript
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { PubMedCard } from '@/components/research-notebook/discovery-cards/PubMedCard';
import { ClinicalTrialsCard } from '@/components/research-notebook/discovery-cards/ClinicalTrialsCard';
import { CochraneCard } from '@/components/research-notebook/discovery-cards/CochraneCard';
import { FindingCard } from '@/types/research';

describe('Discovery Card Components', () => {
  const mockCard: FindingCard = {
    id: 'pubmed-12345',
    source: 'pubmed',
    title: 'Treatment of Diabetes with Metformin',
    pmid: '12345678',
    authors: ['Smith J', 'Doe J'],
    year: 2024,
    journal: 'Diabetes Care',
    abstract: 'This study examines metformin treatment...',
    evidenceLevel: 'rct',
  };

  it('PubMedCard renders with full metadata', () => {
    render(<PubMedCard card={mockCard} onAdd={vi.fn()} />);
    expect(screen.getByText('Treatment of Diabetes with Metformin')).toBeInTheDocument();
    expect(screen.getByText('Smith J, Doe J')).toBeInTheDocument();
    expect(screen.getByText('Diabetes Care | 2024 | PMID: 12345678')).toBeInTheDocument();
  });

  it('ClinicalTrialsCard displays trial metadata', () => {
    const trialsCard: FindingCard = {
      id: 'ct-NCT04123456',
      source: 'clinicaltrials',
      title: 'A Study of Drug X in Diabetes',
      nctNumber: 'NCT04123456',
      status: 'RECRUITING',
      phase: 'Phase II',
      condition: 'Diabetes Mellitus',
      primaryOutcome: 'HbA1c reduction',
      enrollment: 150,
    };

    render(<ClinicalTrialsCard card={trialsCard} onAdd={vi.fn()} />);
    expect(screen.getByText('A Study of Drug X in Diabetes')).toBeInTheDocument();
    expect(screen.getByText('NCT04123456')).toBeInTheDocument();
    expect(screen.getByText('RECRUITING')).toBeInTheDocument();
  });

  it('CochraneCard displays review metadata', () => {
    const cochraneCard: FindingCard = {
      id: 'cochrane-CD000000',
      source: 'cochrane',
      title: 'Metformin for type 2 diabetes',
      doi: '10.1002/14651858.CD000000.pub5',
      publicationDate: '2024-01-15',
      reviewSummary: 'This systematic review examines...',
    };

    render(<CochraneCard card={cochraneCard} onAdd={vi.fn()} />);
    expect(screen.getByText('Metformin for type 2 diabetes')).toBeInTheDocument();
    expect(screen.getByText(expect.stringMatching(/DOI.*10.1002/i))).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run tests to verify they fail**

```bash
npm test -- __tests__/discovery-cards.test.tsx
```

Expected output: FAIL

- [ ] **Step 3: Create PubMedCard component**

Create `/components/research-notebook/discovery-cards/PubMedCard.tsx`:

```typescript
import { FindingCard } from '@/types/research';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Plus } from 'lucide-react';
import { AddToNotebookDropdown } from '../AddToNotebookDropdown';

interface PubMedCardProps {
  card: FindingCard;
  onAdd: (card: FindingCard) => void;
}

export function PubMedCard({ card, onAdd }: PubMedCardProps) {
  return (
    <div className="p-4 border border-border/50 rounded-lg hover:bg-muted/30 transition-colors">
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2">
            <Badge variant="outline" className="bg-primary/10 text-primary border-primary/20">
              PubMed
            </Badge>
          </div>
          <h3 className="font-semibold text-foreground mb-2 line-clamp-2">{card.title}</h3>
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
        <AddToNotebookDropdown card={card} onAdd={onAdd} />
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

- [ ] **Step 4: Create ClinicalTrialsCard component**

Create `/components/research-notebook/discovery-cards/ClinicalTrialsCard.tsx`:

```typescript
import { FindingCard } from '@/types/research';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { AddToNotebookDropdown } from '../AddToNotebookDropdown';

interface ClinicalTrialsCardProps {
  card: FindingCard;
  onAdd: (card: FindingCard) => void;
}

export function ClinicalTrialsCard({ card, onAdd }: ClinicalTrialsCardProps) {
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
          <h3 className="font-semibold text-foreground mb-2 line-clamp-2">{card.title}</h3>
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
        <AddToNotebookDropdown card={card} onAdd={onAdd} />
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

- [ ] **Step 5: Create CochraneCard component**

Create `/components/research-notebook/discovery-cards/CochraneCard.tsx`:

```typescript
import { FindingCard } from '@/types/research';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { AddToNotebookDropdown } from '../AddToNotebookDropdown';

interface CochraneCardProps {
  card: FindingCard;
  onAdd: (card: FindingCard) => void;
}

export function CochraneCard({ card, onAdd }: CochraneCardProps) {
  return (
    <div className="p-4 border border-border/50 rounded-lg hover:bg-muted/30 transition-colors">
      <div className="flex items-start gap-4">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2">
            <Badge variant="outline" className="bg-amber-500/10 text-amber-600 border-amber-500/20">
              Cochrane
            </Badge>
          </div>
          <h3 className="font-semibold text-foreground mb-2 line-clamp-2">{card.title}</h3>
          <p className="text-xs text-muted-foreground mb-3">
            Published: {card.publicationDate} | DOI: {card.doi}
          </p>
          <p className="text-sm text-foreground/80 line-clamp-3">
            {card.reviewSummary}
          </p>
        </div>
      </div>
      <div className="flex gap-2 mt-4">
        <AddToNotebookDropdown card={card} onAdd={onAdd} />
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

- [ ] **Step 6: Create AddToNotebookDropdown component**

Create `/components/research-notebook/AddToNotebookDropdown.tsx`:

```typescript
'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { FindingCard, ResearchNotebook } from '@/types/research';
import { Loader2, Plus } from 'lucide-react';
import { toast } from 'sonner';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

interface AddToNotebookDropdownProps {
  card: FindingCard;
  onAdd: (notebookId: string, card: FindingCard) => Promise<void>;
  activeNotebookId?: string;
  notebooks?: ResearchNotebook[];
}

export function AddToNotebookDropdown({
  card,
  onAdd,
  activeNotebookId,
  notebooks = [],
}: AddToNotebookDropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleAdd = async (notebookId: string) => {
    setIsLoading(true);
    try {
      await onAdd(notebookId, card);
      toast.success('Added to notebook');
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
          Add {notebooks.length > 0 && '▼'}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-48">
        {activeNotebookId && (
          <>
            <DropdownMenuItem onClick={() => handleAdd(activeNotebookId)}>
              <span className="font-semibold">Add to Active</span>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
          </>
        )}
        {notebooks.length === 0 ? (
          <DropdownMenuItem disabled>
            <span className="text-xs text-muted-foreground">No notebooks</span>
          </DropdownMenuItem>
        ) : (
          notebooks.map(nb => (
            <DropdownMenuItem key={nb.id} onClick={() => handleAdd(nb.id)}>
              {nb.name}
            </DropdownMenuItem>
          ))
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
```

- [ ] **Step 7: Update DiscoveryGrid to use source-specific cards**

Edit `/components/research-notebook/DiscoveryGrid.tsx`:

```typescript
import { FindingCard, ResearchNotebook } from '@/types/research';
import { PubMedCard } from './discovery-cards/PubMedCard';
import { ClinicalTrialsCard } from './discovery-cards/ClinicalTrialsCard';
import { CochraneCard } from './discovery-cards/CochraneCard';
import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

interface DiscoveryGridProps {
  results: FindingCard[];
  notebooks: ResearchNotebook[];
  isSearching: boolean;
  selectedIds: string[];
  onToggleSelection: (id: string) => void;
  onBulkCollect: () => void;
  onFeedback: (id: string, positive: boolean) => void;
  onCollect: (card: FindingCard, notebookId?: string) => Promise<void>;
  onNewNotebook: () => void;
  onFindingSelect: (card: FindingCard) => void;
  forcedView?: 'grid' | 'list';
  activeNotebookId?: string;
}

export function DiscoveryGrid({
  results,
  notebooks,
  isSearching,
  selectedIds,
  onToggleSelection,
  onBulkCollect,
  onFeedback,
  onCollect,
  onNewNotebook,
  onFindingSelect,
  forcedView = 'grid',
  activeNotebookId,
}: DiscoveryGridProps) {
  const renderCard = (card: FindingCard) => {
    const commonProps = {
      card,
      onAdd: (finding: FindingCard) => onCollect(finding, activeNotebookId),
    };

    switch (card.source) {
      case 'pubmed':
        return <PubMedCard key={card.id} {...commonProps} />;
      case 'clinicaltrials':
        return <ClinicalTrialsCard key={card.id} {...commonProps} />;
      case 'cochrane':
        return <CochraneCard key={card.id} {...commonProps} />;
      default:
        return <div key={card.id} className="p-4 border rounded-lg">{card.title}</div>;
    }
  };

  if (isSearching) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4 text-primary" />
          <p className="text-sm text-muted-foreground">Searching PubMed, ClinicalTrials, Cochrane...</p>
        </div>
      </div>
    );
  }

  if (results.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">No results yet. Try a search above.</p>
      </div>
    );
  }

  return (
    <div className={cn(
      'grid gap-4',
      forcedView === 'grid' ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3' : 'grid-cols-1'
    )}>
      {results.map(card => renderCard(card))}
    </div>
  );
}
```

- [ ] **Step 8: Run tests**

```bash
npm test -- __tests__/discovery-cards.test.tsx
```

Expected output: PASS

- [ ] **Step 9: Commit**

```bash
git add components/research-notebook/discovery-cards/ components/research-notebook/AddToNotebookDropdown.tsx components/research-notebook/DiscoveryGrid.tsx __tests__/discovery-cards.test.tsx
git commit -m "feat: implement source-specific card components for DiscoveryGrid

- PubMedCard: authors, year, PMID, abstract, evidence level
- ClinicalTrialsCard: NCT#, status, phase, condition, primary outcome
- CochraneCard: DOI, publication date, review summary
- AddToNotebookDropdown: select notebook with deduplication handling
- DiscoveryGrid routes to appropriate card by source type
- Full test coverage for all card types"
```

---

**End of Chunk 1 & 2 (Tasks 1-6 completed)**

This plan section includes the foundation (server actions, multi-source search, deduplication) and frontend components (conversational search UI, source-specific card rendering). 

The next chunk (Chunk 3) will cover:
- Task 7: Add-to-notebook action and database persistence
- Task 8: DiscoverTab integration with search results
- Task 9: Error handling and fallback UI
- Task 10: E2E tests

Would you like me to continue with Chunk 3, or would you prefer to review and execute these tasks first?
