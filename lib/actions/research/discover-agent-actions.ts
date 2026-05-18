'use server'

import { SearchParams, DiscoverySearchResults, SupportedLanguage, FindingCard, MeshTerm } from '@/types/research'
import { searchPubMed } from './sources/pubmed-search'
import { searchClinicalTrials } from './sources/clinical-trials-search'
import { searchCochrane } from './sources/cochrane-search'
import { searchSemanticScholar } from './sources/semantic-scholar-search'
import { validateSearchQuery } from './validation'
import { DiscoveryError, handleApiError } from './error-handler'
import { translateQuery } from '@/lib/i18n/language-service'
import { executeDeepScoutMission } from './deep-search-actions'
import { deduplicateCrossSource } from './utils/cross-source-deduplication'
import { logger } from "@/packages/core/agents/src/voltagent-config";

// Timeout for API calls (30 seconds)
const API_TIMEOUT_MS = 30000

/**
 * Wraps a promise with a timeout
 */
function withTimeout<T>(promise: Promise<T>, ms: number, label: string): Promise<T> {
  return Promise.race([
    promise,
    new Promise<T>((_, reject) =>
      setTimeout(
        () => reject(new Error(`${label} timed out after ${ms}ms`)),
        ms
      )
    ),
  ])
}

/**
 * Parses natural language queries into structured SearchParams using Ollama's gemma4:31b model.
 * This function acts as the ResearchDiscoverAgent's intent parser, extracting medical research
 * search parameters from user queries.
 * 
 * @param query - Natural language search query from the user
 * @returns Promise<SearchParams> - Structured search parameters with extracted intent
 * 
 * @example
 * const params = await parseIntentWithAgent('What are the latest RCTs on diabetes management in adults?')
 * // Returns:
 * // {
 * //   searchTerms: ['diabetes management', 'RCT'],
 * //   evidenceLevel: 'RCT',
 * //   population: 'adults',
 * //   timeHorizon: 'last 5 years',
 * //   studyDesign: 'randomized controlled trial'
 * // }
 */
export async function parseIntentWithAgent(query: string): Promise<SearchParams> {
  try {
    // Call Ollama endpoint with gemma4:31b model with timeout protection
    const response = await withTimeout(
      callOllamaForParsing(query),
      API_TIMEOUT_MS,
      'Ollama parsing'
    )
    
    // Parse the response into SearchParams
    const searchParams = parseOllamaResponse(response)
    
    return searchParams
  } catch (error) {
    // Fallback to simple keyword extraction on error
    console.warn('Ollama parsing failed, using keyword extraction fallback:', error)
    return fallbackKeywordExtraction(query)
  }
}

/**
 * Calls the Ollama API endpoint to parse the query using gemma4:31b.
 */
async function callOllamaForParsing(query: string): Promise<string> {
  const systemPrompt = `You are a medical research query parser. Your task is to extract search intent from natural language queries.
    
You must respond ONLY with valid JSON (no markdown, no explanation). The JSON must have this exact structure:
{
  "searchTerms": ["term1", "term2"],
  "evidenceLevel": "RCT|meta-analysis|observational|any",
  "population": "adults|children|elderly|any",
  "timeHorizon": "last 5 years|last 1 year|any",
  "studyDesign": "randomized controlled trial|observational|any"
}

Extract the most relevant values from the user query. If a field is not mentioned, use "any".
Search terms should be 1-3 key medical/research concepts from the query.`

  try {
    const response = await fetch('https://ollama.clinivisa.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: 'gemma-4:latest',
        messages: [
          {
            role: 'system',
            content: systemPrompt
          },
          {
            role: 'user',
            content: query
          }
        ],
        temperature: 0.3,
        max_tokens: 500,
        stream: false
      })
    })

    if (!response.ok) {
      throw new Error(`Ollama API error: ${response.statusText}`)
    }

    interface OllamaResponse {
      choices: {
        message: {
          content: string;
        };
      }[];
    }
    const data = await response.json() as OllamaResponse;
    
    if (!data.choices || !data.choices[0]) {
      throw new Error('Invalid Ollama response structure')
    }

    return data.choices[0].message.content
  } catch (error) {
    throw handleApiError(error, 'ollama', 'parsing')
  }
}

/**
 * Parses the Ollama response and validates it against SearchParams interface.
 */
function parseOllamaResponse(content: string): SearchParams {
  try {
    // Clean potential markdown or extra characters from the Ollama response using greedy brace match
    const jsonMatch = content.match(/\{[\s\S]*\}/)
    if (!jsonMatch) throw new Error("Could not find JSON object in Ollama response")
    const parsed = JSON.parse(jsonMatch[0])
    
    // Validate required fields
    if (!parsed.searchTerms || !Array.isArray(parsed.searchTerms)) {
      throw new Error('Invalid searchTerms field')
    }
    
    if (!parsed.evidenceLevel || typeof parsed.evidenceLevel !== 'string') {
      throw new Error('Invalid evidenceLevel field')
    }
    
    if (!parsed.population || typeof parsed.population !== 'string') {
      throw new Error('Invalid population field')
    }
    
    if (!parsed.timeHorizon || typeof parsed.timeHorizon !== 'string') {
      throw new Error('Invalid timeHorizon field')
    }
    
    if (!parsed.studyDesign || typeof parsed.studyDesign !== 'string') {
      throw new Error('Invalid studyDesign field')
    }

    return {
      searchTerms: parsed.searchTerms,
      evidenceLevel: parsed.evidenceLevel,
      population: parsed.population,
      timeHorizon: parsed.timeHorizon,
      studyDesign: parsed.studyDesign
    }
  } catch (error) {
    throw new Error(`Failed to parse Ollama response: ${error instanceof Error ? error.message : 'Unknown error'}`)
  }
}

/**
 * Fallback function to extract keywords from query when API fails.
 * Uses simple keyword extraction from the first few words.
 */
function fallbackKeywordExtraction(query: string): SearchParams {
  // Extract keywords by splitting and filtering common words
  const commonWords = new Set([
    'what', 'are', 'the', 'on', 'in', 'is', 'of', 'a', 'an', 'and', 'or', 'but', 'for', 'to', 'from',
    'latest', 'recent', 'current', 'studies', 'study', 'research', 'about', 'regarding', 'concerning',
    'rct', 'rcts', 'trials', 'trial', 'evidence', 'level', 'results', 'finding', 'findings', 'how', 'many'
  ])

  const words = query.toLowerCase().split(/\s+/).map(word => word.replace(/[?.,!]/g, '').trim()).filter(word => {
    return word && word.length > 2 && !commonWords.has(word)
  })

  // Use first 2-3 unique words as search terms
  const searchTerms = words.slice(0, 3)

  return {
    searchTerms: searchTerms.length > 0 ? searchTerms : ['research'],
    evidenceLevel: 'any',
    population: 'any',
    timeHorizon: 'any',
    studyDesign: 'any'
  }
}

/**
 * Orchestrates a discovery search across all three sources (PubMed, ClinicalTrials, Cochrane).
 * This function serves as the unified entry point for the conversational search interface.
 * Handles partial failures gracefully - if one source fails, others still complete.
 * Supports multi-language search with automatic query translation.
 * 
 * @param query - Natural language search query from the user
 * @param options - Search options including meshTerms, meshLogic, and searchLanguage
 * @returns Promise<DiscoverySearchResults> - Combined results from all three sources
 * 
 * @example
 * const results = await orchestrateDiscoverySearch('What are the latest RCTs on diabetes management in adults?', { searchLanguage: 'es' })
 * // Translates query to English for API calls, returns results with original language query
 */
export async function orchestrateDiscoverySearch(
  query: string,
  options?: {
    meshTerms?: MeshTerm[]
    meshLogic?: 'AND' | 'OR'
    searchLanguage?: SupportedLanguage
    strategy?: 'weighted' | 'clinical' | 'evidence' | 'standard'
    filters?: {
      evidenceLevel?: string
      population?: string
      timeHorizon?: string
    }
  }
): Promise<DiscoverySearchResults> {
  // Validate input
  const validation = validateSearchQuery(query)
  if (!validation.valid) {
    throw new Error(validation.error || 'Invalid search query')
  }

  try {
    // 1. Detect if the query is a URL
    const isUrl = /^https?:\/\/[^\s$.?#].[^\s]*$/i.test(query.trim());
    
    if (isUrl) {
      logger.info(`[DISCOVERY] URL detected as search query: ${query}. Switching to direct scouting mission.`);
      const startTime = Date.now();
      const steelRes = await executeDeepScoutMission(query);
      const searchTime = Date.now() - startTime;
      
      return {
        results: steelRes.findings,
        pubmed: [],
        clinicalTrials: [],
        cochrane: [],
        totalResults: steelRes.findings.length,
        searchTime,
      };
    }

    let searchQuery = query
    
    // 2. Translate query if not in English
    if (options?.searchLanguage && options.searchLanguage !== 'en') {
      try {
        searchQuery = await translateQuery(query, options.searchLanguage, 'en')
      } catch (error) {
        console.warn('Query translation failed, using original query:', error)
        // Fallback to original query on translation error
        searchQuery = query
      }
    }
    
    // 2. Parse query intent to extract structured search parameters
    const params = await parseIntentWithAgent(searchQuery)
    
    // 3. Apply overrides from UI filters and strategies
    if (options?.filters) {
      if (options.filters.evidenceLevel && options.filters.evidenceLevel !== 'any') {
        params.evidenceLevel = options.filters.evidenceLevel
      }
      if (options.filters.population && options.filters.population !== 'any') {
        params.population = options.filters.population
      }
      if (options.filters.timeHorizon && options.filters.timeHorizon !== 'any') {
        params.timeHorizon = options.filters.timeHorizon
      }
    }

    // Apply strategy-based overrides
    if (options?.strategy) {
      if (options.strategy === 'clinical') {
        params.studyDesign = 'clinical study'
        params.evidenceLevel = params.evidenceLevel === 'any' ? 'observational' : params.evidenceLevel
      } else if (options.strategy === 'evidence') {
        params.evidenceLevel = 'meta-analysis'
      } else if (options.strategy === 'weighted') {
        // Weighted/Scout might prioritize recent and high-level evidence
        params.timeHorizon = params.timeHorizon === 'any' ? 'last 5 years' : params.timeHorizon
      }
    }

    // 4. Apply MeSH filters if provided
    if (options?.meshTerms && options.meshTerms.length > 0) {
      params.meshTerms = options.meshTerms
      params.meshLogic = options.meshLogic || 'AND'
    }
    
    // 5. Run all searches in parallel with timeout protection and error handling
    const startTime = Date.now()
    
    // Enable deep search by default to provide "real functionality" as requested
    const useDeepSearch = true;

    // Use Promise.allSettled to handle partial failures
    const results = await Promise.allSettled([
      withTimeout(searchPubMed(params), API_TIMEOUT_MS, 'PubMed search'),
      withTimeout(searchClinicalTrials(params), API_TIMEOUT_MS, 'ClinicalTrials search'),
      withTimeout(searchCochrane(params), API_TIMEOUT_MS, 'Cochrane search'),
      withTimeout(searchSemanticScholar(params), API_TIMEOUT_MS, 'Semantic Scholar search'),
      useDeepSearch 
        ? withTimeout(executeDeepScoutMission(searchQuery), API_TIMEOUT_MS * 2, 'Deep Scout mission')
        : Promise.resolve({ status: 'fulfilled', value: { success: true, findings: [] } })
    ])
    
    const searchTime = Date.now() - startTime
    
    // 5. Extract results and track failed sources
    const pubmed = (results[0] as any).status === 'fulfilled' ? (results[0] as any).value.data : []
    const clinicalTrials = (results[1] as any).status === 'fulfilled' ? (results[1] as any).value.data : []
    const cochrane = (results[2] as any).status === 'fulfilled' ? (results[2] as any).value.data : []
    const semanticScholar = (results[3] as any).status === 'fulfilled' ? (results[3] as any).value.data : []
    const deepFindings = (results[4] as any).status === 'fulfilled' ? (results[4] as any).value.findings || [] : []
    
    const failedSources: string[] = []
    if (results[0].status === 'rejected') {
      failedSources.push('pubmed')
      console.error('PubMed search failed:', (results[0] as any).reason)
    } else if ((results[0] as any).value.errors.length > 0) {
      failedSources.push('pubmed')
    }
    if (results[1].status === 'rejected') {
      failedSources.push('clinical-trials')
      console.error('ClinicalTrials search failed:', (results[1] as any).reason)
    } else if ((results[1] as any).value.errors.length > 0) {
      failedSources.push('clinical-trials')
    }
    if (results[2].status === 'rejected') {
      failedSources.push('cochrane')
      console.error('Cochrane search failed:', (results[2] as any).reason)
    } else if ((results[2] as any).value.errors.length > 0) {
      failedSources.push('cochrane')
    }
    if (results[3].status === 'rejected') {
      failedSources.push('semantic-scholar')
      console.error('Semantic Scholar search failed:', (results[3] as any).reason)
    } else if ((results[3] as any).value.errors.length > 0) {
      failedSources.push('semantic-scholar')
    }
    if (useDeepSearch && (results[4] as any).status === 'rejected') {
      failedSources.push('web-scout')
      console.error('Deep Scout mission failed:', (results[4] as any).reason)
    }
    
    // 6. Check if all sources failed
    if (failedSources.length === (useDeepSearch ? 5 : 4)) {
      throw new Error('All search sources failed. Please try again.')
    }
    
    // 7. Combine and map results to FindingCard
    const rawResults = [
      ...pubmed.map((p: any) => ({
        id: p.pmid,
        type: 'publication' as const,
        title: p.title,
        authors: p.authors.join(', '),
        source: p.journal,
        year: p.publicationYear,
        relevance: 1, // Default relevance
        findings: String(p.abstract || '').substring(0, 300) + '...',
        entities: [],
        url: p.url
      })),
      ...clinicalTrials.map((t: any) => ({
        id: t.nctId,
        type: 'clinical_trial' as const,
        title: t.title,
        source: 'ClinicalTrials.gov',
        status: t.status,
        relevance: 1,
        findings: `Status: ${t.status}. Type: ${t.studyType}. Phase: ${t.phase}.`,
        entities: t.conditions,
        url: t.url
      })),
      ...cochrane.map((c: any) => ({
        id: c.cochID,
        type: 'publication' as const,
        title: c.title,
        authors: c.authors.join(', '),
        source: 'Cochrane Library',
        year: c.publicationYear,
        relevance: 1,
        findings: String(c.abstract || '').substring(0, 300) + '...',
        entities: [],
        url: c.url
      })),
      ...semanticScholar.map((s: any) => ({
        id: s.paperId,
        type: 'publication' as const,
        title: s.title,
        authors: s.authors,
        source: 'Semantic Scholar',
        year: s.year,
        relevance: 1,
        findings: String(s.abstract || '').substring(0, 300) + '...',
        entities: [],
        url: s.url
      })),
      ...deepFindings
    ]

    // Apply cross-source deduplication
    const dedupResult = deduplicateCrossSource(rawResults)
    const combinedResults = dedupResult.unique
    const duplicatesRemoved = dedupResult.duplicatesRemoved
    
    // 8. Return combined results with failure information
    return {
      results: combinedResults,
      pubmed,
      clinicalTrials,
      cochrane,
      semanticScholar,
      totalResults: combinedResults.length,
      searchTime,
      failedSources: failedSources.length > 0 ? failedSources : undefined,
      duplicatesRemoved: duplicatesRemoved > 0 ? duplicatesRemoved : undefined,
    }
  } catch (error) {
    // Log error for debugging
    const errorMessage = error instanceof Error ? error.message : 'Unknown error'
    console.error('Discovery search error:', errorMessage)
    throw new Error(errorMessage)
  }
}
