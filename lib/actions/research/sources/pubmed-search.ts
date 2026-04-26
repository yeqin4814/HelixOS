'use server'

import { parseStringPromise } from 'xml2js'
import { SearchParams, PubMedResult } from '@/types/research'
import { SearchResult } from '@/lib/actions/research/search-result'
import { handleApiError } from '@/lib/actions/research/error-handler'

/**
 * Searches PubMed using the NCBI E-utilities API.
 * 
 * This function queries PubMed with the provided SearchParams and returns
 * an array of PubMedResult objects with relevant publication data.
 * 
 * @param params - Search parameters including terms, evidence level, population, etc.
 * @returns Promise<PubMedResult[]> - Array of PubMed search results (max 20)
 * 
 * @example
 * const results = await searchPubMed({
 *   searchTerms: ['diabetes management'],
 *   evidenceLevel: 'RCT',
 *   population: 'adults',
 *   timeHorizon: 'last 5 years',
 *   studyDesign: 'randomized controlled trial'
 * })
 */
export async function searchPubMed(params: SearchParams): Promise<SearchResult<PubMedResult>> {
  try {
    // Construct the search query
    const query = buildPubMedQuery(params)
    
    // Step 1: Search for PMIDs using esearch
    const pmids = await searchForPMIDs(query)
    
    if (pmids.length === 0) {
      return { data: [], errors: [], partial: false }
    }
    
    // Limit to 20 results
    const limitedPmids = pmids.slice(0, 20)
    
    // Step 2: Fetch full records using efetch
    const results = await fetchFullRecords(limitedPmids, params)
    
    return { data: results, errors: [], partial: false }
  } catch (error) {
    const discoveryError = handleApiError(error, 'pubmed', 'search')
    return { data: [], errors: [discoveryError], partial: false }
  }
}

/**
 * Builds a PubMed query string from SearchParams.
 */
function buildPubMedQuery(params: SearchParams): string {
  let query = params.searchTerms.join(' AND ')
  
  // Add MeSH term filters if provided
  if (params.meshTerms && params.meshTerms.length > 0) {
    const meshLogic = params.meshLogic || 'AND'
    const meshFilters = params.meshTerms
      .map(term => `(${term.preferredLabel}[MeSH Terms])`)
      .join(` ${meshLogic} `)
    query += ` AND (${meshFilters})`
  }
  
  // Add evidence level filter using MeSH terms
  if (params.evidenceLevel === 'RCT') {
    query += ' AND ("Randomized Controlled Trial"[Publication Type] OR "RCT"[All Fields])'
  } else if (params.evidenceLevel === 'meta-analysis') {
    query += ' AND ("Meta-Analysis"[Publication Type] OR "meta-analysis"[All Fields])'
  }
  
  // Add population filter
  if (params.population && params.population !== 'any') {
    if (params.population.toLowerCase().includes('adult')) {
      query += ' AND (adult[MeSH Terms] OR adult[All Fields])'
    } else if (params.population.toLowerCase().includes('child')) {
      query += ' AND (child[MeSH Terms] OR child[All Fields])'
    } else if (params.population.toLowerCase().includes('elderly')) {
      query += ' AND (aged[MeSH Terms] OR elderly[All Fields])'
    }
  }
  
  // Add date filter for timeHorizon
  if (params.timeHorizon && params.timeHorizon !== 'any') {
    const year = getYearFromTimeHorizon(params.timeHorizon)
    if (year) {
      const endYear = new Date().getFullYear()
      query += ` AND (${year}:${endYear}[Publication Date])`
    }
  }
  
  // Add study design filter
  if (params.studyDesign && params.studyDesign !== 'any') {
    if (params.studyDesign.toLowerCase().includes('randomized') || params.studyDesign.toLowerCase().includes('rct')) {
      query += ' AND ("Randomized Controlled Trial"[Publication Type])'
    } else if (params.studyDesign.toLowerCase().includes('observational')) {
      query += ' AND ("Observational Study"[Publication Type])'
    }
  }
  
  return query
}

/**
 * Extracts year from time horizon string like "last 5 years".
 */
function getYearFromTimeHorizon(timeHorizon: string): number | null {
  const match = timeHorizon.match(/(\d+)\s+years?/i)
  if (match) {
    const years = parseInt(match[1], 10)
    const currentYear = new Date().getFullYear()
    return currentYear - years
  }
  return null
}

/**
 * Searches PubMed for PMIDs matching the query using esearch.
 */
async function searchForPMIDs(query: string): Promise<string[]> {
  const baseUrl = 'https://eutils.ncbi.nlm.nih.gov/entrez/eutils/'
  const url = new URL('esearch.fcgi', baseUrl)
  
  url.searchParams.append('db', 'pubmed')
  url.searchParams.append('term', query)
  url.searchParams.append('retmax', '20')
  url.searchParams.append('usehistory', 'y')
  
  const response = await fetch(url.toString())
  if (!response.ok) {
    throw new Error(`PubMed Search API error: ${response.statusText}`)
  }
  const xmlText = await response.text()
  
  // Parse XML response
  const parsed = await parseStringPromise(xmlText)
  const idList = parsed?.eSearchResult?.IdList?.[0]?.Id || []
  
  return Array.isArray(idList) ? idList : (idList ? [idList] : [])
}

/**
 * Fetches specific PubMed articles by their PMIDs.
 */
export async function searchPubMedByIds(pmids: string[]): Promise<PubMedResult[]> {
  if (!pmids || pmids.length === 0) return []
  // We pass a dummy SearchParams since it's only used for inference which isn't strictly needed here
  return fetchFullRecords(pmids, { searchTerms: [], evidenceLevel: 'any', population: 'any', timeHorizon: 'any', studyDesign: 'any' })
}

/**
 * Fetches full article records using efetch.
 */
async function fetchFullRecords(pmids: string[], params: SearchParams): Promise<PubMedResult[]> {
  const baseUrl = 'https://eutils.ncbi.nlm.nih.gov/entrez/eutils/'
  const url = new URL('efetch.fcgi', baseUrl)
  
  url.searchParams.append('db', 'pubmed')
  url.searchParams.append('id', pmids.join(','))
  url.searchParams.append('rettype', 'xml')
  url.searchParams.append('retmode', 'xml')
  
  const response = await fetch(url.toString())
  const xmlText = await response.text()
  
  // Parse XML response
  const parsed = await parseStringPromise(xmlText)
  const articles = parsed?.PubmedArticleSet?.PubmedArticle || []
  
  const results: PubMedResult[] = []
  
  for (const article of articles) {
    try {
      const result = parseArticleToResult(article, params)
      if (result) {
        results.push(result)
      }
    } catch (error) {
      console.error('Error parsing article:', error)
      continue
    }
  }
  
  return results
}

/**
 * Parses a single PubMed article XML into a PubMedResult object.
 */
function parseArticleToResult(article: Record<string, any>, params: SearchParams): PubMedResult | null {
  try {
    const medlineCitation = article.MedlineCitation?.[0]
    if (!medlineCitation) return null
    
    const pmid = medlineCitation.PMID?.[0]?._ || medlineCitation.PMID?.[0] || ''
    const articleData = medlineCitation.Article?.[0] || {}
    
    // Extract title
    const title = articleData.ArticleTitle?.[0]?._ || articleData.ArticleTitle?.[0] || ''
    
    // Extract authors
    const authors: string[] = []
    const authorList = articleData.AuthorList?.[0]?.Author || []
    for (const author of authorList) {
      const lastName = author.LastName?.[0]
      const foreName = author.ForeName?.[0]
      if (lastName) {
        authors.push(`${lastName}${foreName ? ', ' + foreName : ''}`)
      }
    }
    
    // Extract journal
    const journal = articleData.Journal?.[0]?.Title?.[0] || ''
    
    // Extract publication year
    const pubDate = articleData.ArticleDate?.[0] || articleData.Journal?.[0]?.JournalIssue?.[0]?.PubDate?.[0] || {}
    const publicationYear = parseInt(pubDate.Year?.[0] || new Date().getFullYear().toString(), 10)
    
    // Extract abstract (handle structured abstracts)
    const abstractTextElements: (string | { _: string })[] = articleData.Abstract?.[0]?.AbstractText || []
    const abstract = abstractTextElements
      .map((el) => typeof el === 'string' ? el : (el._ || ''))
      .join(' ')
      || ''
    
    // Extract DOI
    const doi = medlineCitation.Article?.[0]?.ELocationID?.find((el: { $: { EIdType: string }, _: string }) => el.$.EIdType === 'doi')?._

    // Infer evidence level from title and abstract
    const evidenceLevel = inferEvidenceLevel(title, abstract)
    
    // Build PubMed URL
    const url = `https://pubmed.ncbi.nlm.nih.gov/${pmid}/`
    
    return {
      pmid,
      title,
      authors,
      journal,
      publicationYear,
      abstract,
      doi,
      url,
      evidenceLevel
    }
  } catch (error) {
    console.error('Error in parseArticleToResult:', error)
    return null
  }
}

/**
 * Infers the evidence level from article title and abstract.
 */
function inferEvidenceLevel(title: string, abstract: string): string {
  const content = (title + ' ' + abstract).toLowerCase()
  
  if (content.includes('randomized controlled trial') || content.includes('rct') || content.includes('randomized')) {
    return 'RCT'
  }
  
  if (content.includes('meta-analysis') || content.includes('systematic review')) {
    return 'meta-analysis'
  }
  
  if (content.includes('observational') || content.includes('cohort') || content.includes('case-control')) {
    return 'observational'
  }
  
  return 'observational'
}
