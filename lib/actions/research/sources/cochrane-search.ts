'use server'

import { SearchParams, CochraneResult } from '@/types/research'
import { deduplicateByDOI, deduplicateByTitle } from '@/lib/actions/research/utils/deduplication'
import { rankResults } from '@/lib/actions/research/utils/ranking'
import { SearchResult } from '@/lib/actions/research/search-result'
import { handleApiError } from '@/lib/actions/research/error-handler'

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
export async function searchCochrane(params: SearchParams): Promise<SearchResult<CochraneResult>> {
  try {
    // Construct the search query
    const query = buildCochraneQuery(params)

    // Fetch results from Cochrane API
    const results = await fetchCochraneResults(query)

    if (!results || results.length === 0) {
      return { data: [], errors: [], partial: false }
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
    return { data: ranked.slice(0, 20), errors: [], partial: false }
  } catch (error) {
    const discoveryError = handleApiError(error, 'cochrane', 'search')
    return { data: [], errors: [discoveryError], partial: false }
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
 * Fetches results from Cochrane Library via PubMed (more reliable than official API which has Cloudflare protection).
 */
async function fetchCochraneResults(query: string): Promise<unknown[]> {
  const baseUrl = 'https://eutils.ncbi.nlm.nih.gov/entrez/eutils/'
  const searchUrl = new URL('esearch.fcgi', baseUrl)
  
  // Combine query with Cochrane Journal filter
  const fullQuery = `(${query}) AND ("Cochrane Database Syst Rev"[Journal])`
  
  searchUrl.searchParams.append('db', 'pubmed')
  searchUrl.searchParams.append('term', fullQuery)
  searchUrl.searchParams.append('retmax', '20')
  searchUrl.searchParams.append('usehistory', 'y')
  
  try {
    const searchResponse = await fetch(searchUrl.toString())
    const searchText = await searchResponse.text()
    
    // Using simple regex to extract PMIDs to avoid XML dependencies if possible, 
    // but the project has xml2js
    const { parseStringPromise } = require('xml2js')
    const searchParsed = await parseStringPromise(searchText)
    const pmids = searchParsed?.eSearchResult?.IdList?.[0]?.Id || []
    
    if (pmids.length === 0) return []

    // Fetch details for these PMIDs
    const fetchUrl = new URL('efetch.fcgi', baseUrl)
    fetchUrl.searchParams.append('db', 'pubmed')
    fetchUrl.searchParams.append('id', pmids.join(','))
    fetchUrl.searchParams.append('retmode', 'xml')
    
    const fetchResponse = await fetch(fetchUrl.toString())
    const fetchText = await fetchResponse.text()
    const fetchParsed = await parseStringPromise(fetchText)
    
    return (fetchParsed?.PubmedArticleSet?.PubmedArticle || []) as unknown[];
  } catch (error) {
    console.error('Error fetching data from PubMed for Cochrane:', error)
    return []
  }
}

/**
 * Parses a PubMed article XML into a CochraneResult object.
 */
function parseCochraneResult(article: any): CochraneResult {
  const medlineCitation = article.MedlineCitation?.[0]
  const articleData = medlineCitation?.Article?.[0] || {}
  const pmid = medlineCitation?.PMID?.[0]?._ || medlineCitation?.PMID?.[0] || ''
  
  const title = articleData.ArticleTitle?.[0]?._ || articleData.ArticleTitle?.[0] || ''
  
  const authors: string[] = []
  const authorList = articleData.AuthorList?.[0]?.Author || []
  for (const author of authorList) {
    const lastName = author.LastName?.[0]
    const foreName = author.ForeName?.[0]
    if (lastName) authors.push(`${lastName}${foreName ? ', ' + foreName : ''}`)
  }

  const pubDate = articleData.ArticleDate?.[0] || articleData.Journal?.[0]?.JournalIssue?.[0]?.PubDate?.[0] || {}
  const publicationYear = parseInt(pubDate.Year?.[0] || new Date().getFullYear().toString(), 10)
  
  const abstract = articleData.Abstract?.[0]?.AbstractText?.[0]?._ || articleData.Abstract?.[0]?.AbstractText?.[0] || ''
  const doi = medlineCitation?.Article?.[0]?.ELocationID?.find((el: { $: { EIdType: string }, _: string }) => el.$.EIdType === 'doi')?._

  return {
    cochID: pmid,
    title,
    authors,
    publicationYear,
    doi: doi || undefined,
    abstract,
    studyType: 'Systematic Review',
    outcomes: [], // Outcomes usually require full-text parsing
    url: `https://pubmed.ncbi.nlm.nih.gov/${pmid}/`
  }
}

/**
 * Extracts authors from various API response formats.
 */
function extractAuthors(raw: { authors?: string | (string | { name?: string })[] }): string[] {
  if (Array.isArray(raw.authors)) {
    return raw.authors.map((a) => {
      if (typeof a === 'string') {
        return a
      }
      if (typeof a === 'object' && a !== null && 'name' in a && typeof a.name === 'string') {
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
function extractOutcomes(raw: { outcomes?: string | (string | { name?: string })[], abstract?: string }): string[] {
  if (Array.isArray(raw.outcomes)) {
    return raw.outcomes.map((o) => {
      if (typeof o === 'string') {
        return o
      }
      if (typeof o === 'object' && o !== null && 'name' in o && typeof o.name === 'string') {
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
