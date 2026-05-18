'use server'

import { SearchParams, SemanticScholarResult } from '@/types/research'
import { SearchResult } from '@/lib/actions/research/search-result'
import { handleApiError } from '@/lib/actions/research/error-handler'

/**
 * API timeout in milliseconds (30 seconds, consistent across all discovery sources)
 */
const DISCOVERY_API_TIMEOUT_MS = 30000

/**
 * Searches Semantic Scholar using the public GraphQL API.
 *
 * This function queries Semantic Scholar with the provided SearchParams and returns
 * an array of SemanticScholarResult objects with relevant paper data.
 *
 * @param params - Search parameters including terms, evidence level, population, etc.
 * @returns Promise<SearchResult<SemanticScholarResult>> - Standardized result envelope
 *
 * @example
 * const results = await searchSemanticScholar({
 *   searchTerms: ['diabetes management'],
 *   evidenceLevel: 'RCT',
 *   population: 'adults',
 *   timeHorizon: 'last 5 years',
 *   studyDesign: 'randomized controlled trial'
 * })
 */
export async function searchSemanticScholar(
  params: SearchParams
): Promise<SearchResult<SemanticScholarResult>> {
  try {
    // Build query string from search terms
    const query = buildSemanticScholarQuery(params)

    // Fetch from Semantic Scholar API with timeout
    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), DISCOVERY_API_TIMEOUT_MS)

    try {
      const response = await fetch(
        `https://api.semanticscholar.org/graph/v1/paper/search?query=${encodeURIComponent(query)}&fields=paperId,title,abstract,year,authors,citationCount,externalIds,openAccessPdf,url&limit=20`,
        {
          signal: controller.signal,
        }
      )

      clearTimeout(timeoutId)

      // Handle non-200 responses
      if (!response.ok) {
        const error = new Error(
          `Semantic Scholar API returned ${response.status}: ${response.statusText}`
        )
        throw error
      }

      const data = await response.json()

      // Parse and map results
      const results = parseSemanticScholarResponse(data)

      return {
        data: results.slice(0, 20), // Enforce 20-item limit
        errors: [],
        partial: false,
      }
    } catch (error) {
      clearTimeout(timeoutId)
      throw error
    }
  } catch (error) {
    const discoveryError = handleApiError(error, 'semantic-scholar', 'search')
    return {
      data: [],
      errors: [discoveryError],
      partial: false,
    }
  }
}

/**
 * Builds a Semantic Scholar query string from SearchParams.
 */
function buildSemanticScholarQuery(params: SearchParams): string {
  let query = params.searchTerms.join(' ')

  // Add evidence level filters
  if (params.evidenceLevel === 'RCT') {
    query += ' randomized controlled trial'
  } else if (params.evidenceLevel === 'meta-analysis') {
    query += ' meta-analysis'
  }

  // Add population filter
  if (params.population && params.population !== 'any') {
    if (params.population.toLowerCase().includes('adult')) {
      query += ' adult'
    } else if (params.population.toLowerCase().includes('child')) {
      query += ' child'
    } else if (params.population.toLowerCase().includes('elderly')) {
      query += ' elderly'
    }
  }

  return query.trim()
}

/**
 * Parses Semantic Scholar API response into SemanticScholarResult array.
 */
function parseSemanticScholarResponse(
  response: any
): SemanticScholarResult[] {
  const papers = response?.data || []

  return papers
    .filter((paper: any) => paper.title) // Skip papers without title
    .map((paper: any) => ({
      paperId: paper.paperId,
      title: paper.title,
      abstract: paper.abstract || '',
      year: paper.year,
      authors: joinAuthorNames(paper.authors),
      citationCount: paper.citationCount,
      doi: extractDoiFromExternalIds(paper.externalIds),
      url: paper.url,
      source: 'Semantic Scholar',
    }))
}

/**
 * Joins author names into a comma-separated string.
 */
function joinAuthorNames(authors: any): string {
  if (!authors || !Array.isArray(authors)) {
    return ''
  }

  return authors
    .map((author: any) => author.name)
    .filter((name: any) => name)
    .join(', ')
}

/**
 * Extracts DOI from externalIds object.
 */
function extractDoiFromExternalIds(externalIds: any): string | undefined {
  if (!externalIds || typeof externalIds !== 'object') {
    return undefined
  }

  return externalIds.DOI
}
