import { describe, it, expect, vi, beforeEach } from 'vitest'
import { searchSemanticScholar } from '@/lib/actions/research/sources/semantic-scholar-search'
import type { SearchParams } from '@/types/research'

function mockFetchJson(body: unknown, init?: ResponseInit) {
  global.fetch = vi.fn<typeof fetch>(() =>
    Promise.resolve(
      new Response(JSON.stringify(body), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
        ...init,
      })
    )
  )
}

describe('searchSemanticScholar', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('Happy Path - Complete Data', () => {
    it('returns SearchResult with all 3 papers when API succeeds with complete data', async () => {
      // Mock the fetch to return complete papers
      mockFetchJson({
        total: 3,
        offset: 0,
        data: [
          {
            paperId: 'paper-1',
            title: 'Diabetes Management in Adults: A Systematic Review',
            abstract:
              'This systematic review examines current approaches to diabetes management.',
            year: 2023,
            authors: [{ name: 'John Doe' }, { name: 'Jane Smith' }],
            citationCount: 42,
            externalIds: { DOI: '10.1234/test.2023' },
            url: 'https://example.com/paper1',
          },
          {
            paperId: 'paper-2',
            title: 'RCT on New Diabetes Drug',
            abstract: 'A randomized controlled trial comparing treatment outcomes.',
            year: 2024,
            authors: [{ name: 'Bob Johnson' }],
            citationCount: 15,
            externalIds: {},
            url: 'https://example.com/paper2',
          },
          {
            paperId: 'paper-3',
            title: 'Epidemiology of Diabetes',
            abstract: null,
            year: 2022,
            authors: [{ name: 'Alice Brown' }, { name: 'Charlie Davis' }, { name: 'Diana Lee' }],
            citationCount: 0,
            externalIds: { DOI: '10.5678/epi.2022', PubMed: '12345678' },
            url: 'https://example.com/paper3',
          },
        ],
      })

      const params: SearchParams = {
        searchTerms: ['diabetes management'],
        evidenceLevel: 'any',
        population: 'any',
        timeHorizon: 'any',
        studyDesign: 'any',
      }

      const result = await searchSemanticScholar(params)

      // Verify structure
      expect(result.data).toHaveLength(3)
      expect(result.errors).toHaveLength(0)
      expect(result.partial).toBe(false)

      // Verify first paper
      expect(result.data[0]).toMatchObject({
        paperId: 'paper-1',
        title: 'Diabetes Management in Adults: A Systematic Review',
        abstract: 'This systematic review examines current approaches to diabetes management.',
        year: 2023,
        authors: 'John Doe, Jane Smith',
        citationCount: 42,
        doi: '10.1234/test.2023',
        url: 'https://example.com/paper1',
      })

      // Verify second paper
      expect(result.data[1]).toMatchObject({
        paperId: 'paper-2',
        title: 'RCT on New Diabetes Drug',
        year: 2024,
        citationCount: 15,
      })

      // Verify third paper
      expect(result.data[2]).toMatchObject({
        paperId: 'paper-3',
        title: 'Epidemiology of Diabetes',
        authors: 'Alice Brown, Charlie Davis, Diana Lee',
        citationCount: 0,
      })
    })
  })

  describe('Missing Fields Handling', () => {
    it('handles missing abstract by defaulting to empty string', async () => {
      mockFetchJson({
        total: 1,
        offset: 0,
        data: [
          {
            paperId: 'paper-no-abstract',
            title: 'Paper Without Abstract',
            abstract: undefined,
            year: 2024,
            authors: [{ name: 'Author Name' }],
            citationCount: 5,
            externalIds: {},
            url: 'https://example.com/paper',
          },
        ],
      })

      const params: SearchParams = {
        searchTerms: ['test'],
        evidenceLevel: 'any',
        population: 'any',
        timeHorizon: 'any',
        studyDesign: 'any',
      }

      const result = await searchSemanticScholar(params)

      expect(result.data).toHaveLength(1)
      expect(result.data[0].abstract).toBe('')
    })

    it('skips papers without title', async () => {
      mockFetchJson({
        total: 2,
        offset: 0,
        data: [
          {
            paperId: 'valid-paper',
            title: 'Valid Title',
            abstract: 'Some abstract',
            year: 2024,
            authors: [{ name: 'Author' }],
            citationCount: 0,
            externalIds: {},
            url: 'https://example.com/valid',
          },
          {
            paperId: 'invalid-paper',
            title: null,
            abstract: 'Has abstract but no title',
            year: 2024,
            authors: [{ name: 'Author' }],
            citationCount: 0,
            externalIds: {},
            url: 'https://example.com/invalid',
          },
        ],
      })

      const params: SearchParams = {
        searchTerms: ['test'],
        evidenceLevel: 'any',
        population: 'any',
        timeHorizon: 'any',
        studyDesign: 'any',
      }

      const result = await searchSemanticScholar(params)

      // Should only include the valid paper
      expect(result.data).toHaveLength(1)
      expect(result.data[0].title).toBe('Valid Title')
    })

    it('handles papers with no authors', async () => {
      mockFetchJson({
        total: 1,
        offset: 0,
        data: [
          {
            paperId: 'anon-paper',
            title: 'Anonymous Paper',
            abstract: 'Content',
            year: 2024,
            authors: [],
            citationCount: 2,
            externalIds: {},
            url: 'https://example.com/anon',
          },
        ],
      })

      const params: SearchParams = {
        searchTerms: ['test'],
        evidenceLevel: 'any',
        population: 'any',
        timeHorizon: 'any',
        studyDesign: 'any',
      }

      const result = await searchSemanticScholar(params)

      expect(result.data).toHaveLength(1)
      expect(result.data[0].authors).toBe('')
    })

    it('extracts DOI from externalIds when present', async () => {
      mockFetchJson({
        total: 1,
        offset: 0,
        data: [
          {
            paperId: 'paper-with-doi',
            title: 'Paper With DOI',
            abstract: 'Abstract',
            year: 2024,
            authors: [{ name: 'Author' }],
            citationCount: 0,
            externalIds: { DOI: '10.9876/example.doi' },
            url: 'https://example.com/paper',
          },
        ],
      })

      const params: SearchParams = {
        searchTerms: ['test'],
        evidenceLevel: 'any',
        population: 'any',
        timeHorizon: 'any',
        studyDesign: 'any',
      }

      const result = await searchSemanticScholar(params)

      expect(result.data[0].doi).toBe('10.9876/example.doi')
    })
  })

  describe('Empty Results', () => {
    it('returns empty data array when API returns no papers', async () => {
      mockFetchJson({
        total: 0,
        offset: 0,
        data: [],
      })

      const params: SearchParams = {
        searchTerms: ['xyz-nonexistent-xyzabc'],
        evidenceLevel: 'any',
        population: 'any',
        timeHorizon: 'any',
        studyDesign: 'any',
      }

      const result = await searchSemanticScholar(params)

      expect(result.data).toHaveLength(0)
      expect(result.errors).toHaveLength(0)
      expect(result.partial).toBe(false)
    })
  })

  describe('Error Handling', () => {
    it('returns error entry when fetch throws network error', async () => {
      global.fetch = vi.fn<typeof fetch>(() => Promise.reject(new Error('Network timeout')))

      const params: SearchParams = {
        searchTerms: ['test'],
        evidenceLevel: 'any',
        population: 'any',
        timeHorizon: 'any',
        studyDesign: 'any',
      }

      const result = await searchSemanticScholar(params)

      expect(result.data).toHaveLength(0)
      expect(result.errors).toHaveLength(1)
      expect(result.errors[0]).toMatchObject({
        source: 'semantic-scholar',
        operation: 'search',
      })
      expect(result.partial).toBe(false)
    })

    it('returns error entry when API returns non-200 status', async () => {
      mockFetchJson({ error: 'Rate limited' }, { status: 429, statusText: 'Too Many Requests' })

      const params: SearchParams = {
        searchTerms: ['test'],
        evidenceLevel: 'any',
        population: 'any',
        timeHorizon: 'any',
        studyDesign: 'any',
      }

      const result = await searchSemanticScholar(params)

      expect(result.data).toHaveLength(0)
      expect(result.errors).toHaveLength(1)
      expect(result.errors[0].source).toBe('semantic-scholar')
      expect(result.partial).toBe(false)
    })
  })

  describe('Result Limits', () => {
    it('limits results to 20 items even if API returns more', async () => {
      // Create 25 mock papers
      const mockPapers = Array.from({ length: 25 }, (_, i) => ({
        paperId: `paper-${i}`,
        title: `Paper ${i}`,
        abstract: `Abstract ${i}`,
        year: 2024,
        authors: [{ name: `Author ${i}` }],
        citationCount: i,
        externalIds: {},
        url: `https://example.com/paper-${i}`,
      }))

      mockFetchJson({
        total: 25,
        offset: 0,
        data: mockPapers,
      })

      const params: SearchParams = {
        searchTerms: ['test'],
        evidenceLevel: 'any',
        population: 'any',
        timeHorizon: 'any',
        studyDesign: 'any',
      }

      const result = await searchSemanticScholar(params)

      expect(result.data).toHaveLength(20)
    })
  })

  describe('Query Building', () => {
    it('joins search terms with space for API query', async () => {
      mockFetchJson({
        total: 0,
        offset: 0,
        data: [],
      })

      const params: SearchParams = {
        searchTerms: ['diabetes', 'management', 'clinical'],
        evidenceLevel: 'any',
        population: 'any',
        timeHorizon: 'any',
        studyDesign: 'any',
      }

      await searchSemanticScholar(params)

      const fetchCall = global.fetch as any
      expect(fetchCall).toHaveBeenCalled()

      // Verify fetch was called with URL containing the search terms
      const callArgs = fetchCall.mock.calls[0][0]
      expect(callArgs).toMatch(/diabetes.*management.*clinical/)
    })
  })
})
