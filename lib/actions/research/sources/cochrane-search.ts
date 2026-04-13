'use server'

import { SearchParams, CochraneResult } from '@/types/research'
import { deduplicateByDOI, deduplicateByTitle } from '@/lib/actions/research/utils/deduplication'
import { rankResults } from '@/lib/actions/research/utils/ranking'

/**
 * Searches the Cochrane Library using the public API.
 * 
 * This function queries the Cochrane Library with the provided SearchParams and returns
 * an array of CochraneResult objects with relevant systematic review data.
 * 
 * Results are deduplicated by DOI and title similarity, then ranked by relevance.
 * Returns the top 20 results after processing.
 * 
 * @param params - Search parameters including terms, evidence level, population, etc.
 * @returns Promise<CochraneResult[]> - Array of Cochrane systematic review results (max 20)
 * 
 * @example
 * const results = await searchCochrane({
 *   searchTerms: ['diabetes management'],
 *   evidenceLevel: 'RCT',
 *   population: 'adults',
 *   timeHorizon: 'last 5 years',
 *   studyDesign: 'randomized controlled trial'
 * })
 */
export async function searchCochrane(params: SearchParams): Promise<CochraneResult[]> {
  try {
    // Construct the search query
    const query = buildCochraneQuery(params)

    // Fetch results from Cochrane API
    const results = await fetchCochraneResults(query)

    if (!results || results.length === 0) {
      return []
    }

    // Parse results into CochraneResult objects
    const parsed = results.map(parseCochraneResult)

    // Deduplicate by DOI (exact match)
    let deduplicated = deduplicateByDOI(parsed)

    // Deduplicate by title similarity
    deduplicated = deduplicateByTitle(deduplicated, 0.85)

    // Rank results by relevance
    const ranked = rankResults(deduplicated, params.searchTerms)

    // Limit to top 20 results
    return ranked.slice(0, 20)
  } catch (error) {
    console.error('Error in searchCochrane:', error)
    return []
  }
}

/**
 * Builds a Cochrane API query string from SearchParams.
 */
function buildCochraneQuery(params: SearchParams): string {
  let query = params.searchTerms.join(' AND ')

  // Add study type filter - Cochrane prefers Systematic Reviews
  if (params.studyDesign && params.studyDesign !== 'any') {
    if (params.studyDesign.toLowerCase().includes('protocol')) {
      query += ' AND (studyType:"Protocol")'
    } else {
      // Default to Systematic Review for any other study design
      query += ' AND (studyType:"Systematic Review")'
    }
  } else {
    // Default to Systematic Review if not specified
    query += ' AND (studyType:"Systematic Review")'
  }

  return query
}

/**
 * Fetches results from the Cochrane Library API.
 */
async function fetchCochraneResults(query: string): Promise<any[]> {
  // Cochrane Library API endpoint - using public search
  const baseUrl = 'https://www.cochranelibrary.com/api/search'
  const params = new URLSearchParams({
    q: query,
    format: 'json',
    limit: '100' // Fetch more initially for deduplication and ranking
  })

  const url = `${baseUrl}?${params.toString()}`

  const response = await fetch(url, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      'User-Agent': 'Mozilla/5.0' // Some APIs require a user agent
    }
  })

  if (!response.ok) {
    throw new Error(`Cochrane API returned status ${response.status}`)
  }

  const data = await response.json()

  if (!data || !data.results || !Array.isArray(data.results)) {
    return []
  }

  return data.results
}

/**
 * Parses a raw Cochrane API result into a CochraneResult object.
 */
function parseCochraneResult(raw: any): CochraneResult {
  // Extract authors from various possible locations in API response
  const authors = extractAuthors(raw)

  // Extract publication year
  const publicationYear = parseInt(raw.publicationYear || raw.year || '2000', 10) || 2000

  // Extract DOI
  const doi = raw.doi || extractDOIFromUrl(raw.url || '')

  // Extract outcomes from various locations
  const outcomes = extractOutcomes(raw)

  // Determine study type (default to Systematic Review for Cochrane)
  const studyType = raw.studyType || 'Systematic Review'

  // Build the Cochrane URL if not present
  const url = raw.url || buildCochraneURL(raw.id)

  return {
    cochID: raw.id || '',
    title: raw.title || '',
    authors,
    publicationYear,
    doi: doi || undefined,
    abstract: raw.abstract || raw.summary || '',
    studyType,
    outcomes,
    url
  }
}

/**
 * Extracts authors from various API response formats.
 */
function extractAuthors(raw: any): string[] {
  if (Array.isArray(raw.authors)) {
    return raw.authors.map((a: any) => {
      if (typeof a === 'string') {
        return a
      }
      if (a.name) {
        return a.name
      }
      return ''
    }).filter((a: string) => a.length > 0)
  }

  if (typeof raw.authors === 'string') {
    return raw.authors.split(';').map((a: string) => a.trim()).filter((a: string) => a.length > 0)
  }

  return []
}

/**
 * Extracts outcomes from various API response formats.
 */
function extractOutcomes(raw: any): string[] {
  if (Array.isArray(raw.outcomes)) {
    return raw.outcomes.map((o: any) => {
      if (typeof o === 'string') {
        return o
      }
      if (o.name) {
        return o.name
      }
      return ''
    }).filter((o: string) => o.length > 0)
  }

  if (typeof raw.outcomes === 'string') {
    return raw.outcomes.split(';').map((o: string) => o.trim()).filter((o: string) => o.length > 0)
  }

  // Try to extract outcomes from abstract as fallback
  if (raw.abstract) {
    const outcomeMatch = raw.abstract.match(/outcomes?[:\s]([^.]+)/i)
    if (outcomeMatch) {
      return outcomeMatch[1]
        .split(',')
        .map((o: string) => o.trim())
        .filter((o: string) => o.length > 0)
    }
  }

  return []
}

/**
 * Extracts DOI from URL if not directly provided.
 */
function extractDOIFromUrl(url: string): string | null {
  const doiMatch = url.match(/10\.\d+\/[\d.]+[\d\w]+/i)
  return doiMatch ? doiMatch[0] : null
}

/**
 * Builds a Cochrane library URL from a Cochrane ID (CD number).
 */
function buildCochraneURL(cochID: string): string {
  if (!cochID) {
    return 'https://www.cochranelibrary.com'
  }

  // Cochrane IDs like CD010001 map to URLs like:
  // https://www.cochranelibrary.com/cdsr/doi/10.1002/14651858.CD010001.pub2
  const doi = `10.1002/14651858.${cochID}.pub2`
  return `https://www.cochranelibrary.com/cdsr/doi/${doi}`
}
