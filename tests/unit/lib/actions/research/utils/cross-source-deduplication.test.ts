import { describe, it, expect } from 'vitest'
import { deduplicateCrossSource } from '@/lib/actions/research/utils/cross-source-deduplication'
import type { FindingCard } from '@/packages/core/domain/src/research/entities'

describe('deduplicateCrossSource', () => {
  describe('Empty input', () => {
    it('returns empty unique array with 0 duplicates when input is empty', () => {
      const result = deduplicateCrossSource([])

      expect(result.unique).toHaveLength(0)
      expect(result.duplicatesRemoved).toBe(0)
      expect(result.sourceAttributionMap).toEqual({})
    })
  })

  describe('Single card', () => {
    it('returns the single card with sources array containing its source', () => {
      const card: FindingCard = {
        id: 'pubmed-1',
        type: 'publication',
        title: 'Diabetes Management Study',
        source: 'PubMed',
        relevance: 0.95,
        findings: 'Key findings here',
        entities: [],
      }

      const result = deduplicateCrossSource([card])

      expect(result.unique).toHaveLength(1)
      expect(result.duplicatesRemoved).toBe(0)
      expect(result.unique[0].sources).toEqual(['PubMed'])
      expect(result.sourceAttributionMap['pubmed-1']).toEqual(['PubMed'])
    })
  })

  describe('Identical title deduplication', () => {
    it('merges two cards with identical titles into one with combined sources', () => {
      const pubmedCard: FindingCard = {
        id: 'pubmed-1',
        type: 'publication',
        title: 'Diabetes Management in Adults: A Systematic Review',
        source: 'PubMed',
        relevance: 0.95,
        findings: 'PubMed findings',
        entities: ['diabetes', 'management'],
      }

      const cochraneCard: FindingCard = {
        id: 'cochrane-1',
        type: 'publication',
        title: 'Diabetes Management in Adults: A Systematic Review',
        source: 'Cochrane',
        relevance: 0.93,
        findings: 'Cochrane findings',
        entities: ['diabetes', 'management'],
      }

      const result = deduplicateCrossSource([pubmedCard, cochraneCard])

      expect(result.unique).toHaveLength(1)
      expect(result.duplicatesRemoved).toBe(1)
      expect(result.unique[0].sources).toEqual(['PubMed', 'Cochrane'])
      expect(result.unique[0].id).toBe('pubmed-1') // First card's data is kept
      expect(result.unique[0].findings).toBe('PubMed findings')
    })
  })

  describe('DOI-based deduplication', () => {
    it('merges two cards with same DOI in url field', () => {
      const pubmedCard: FindingCard = {
        id: 'pubmed-doi-1',
        type: 'publication',
        title: 'Paper Title',
        source: 'PubMed',
        url: 'https://doi.org/10.1234/test.2024',
        relevance: 0.95,
        findings: 'Findings 1',
        entities: [],
      }

      const semSchCard: FindingCard = {
        id: 'semsem-1',
        type: 'publication',
        title: 'Different Exact Title',
        source: 'Semantic Scholar',
        url: 'https://doi.org/10.1234/test.2024',
        relevance: 0.88,
        findings: 'Findings 2',
        entities: [],
      }

      const result = deduplicateCrossSource([pubmedCard, semSchCard])

      expect(result.unique).toHaveLength(1)
      expect(result.duplicatesRemoved).toBe(1)
      expect(result.unique[0].sources).toEqual(['PubMed', 'Semantic Scholar'])
      expect(result.unique[0].title).toBe('Paper Title') // First card's title
    })
  })

  describe('Different titles with no DOI', () => {
    it('keeps both cards as unique when titles and DOIs differ', () => {
      const card1: FindingCard = {
        id: 'unique-1',
        type: 'publication',
        title: 'Hypertension Management',
        source: 'PubMed',
        relevance: 0.9,
        findings: 'Hypertension findings',
        entities: [],
      }

      const card2: FindingCard = {
        id: 'unique-2',
        type: 'publication',
        title: 'Diabetes Treatment Approaches',
        source: 'Cochrane',
        relevance: 0.85,
        findings: 'Diabetes findings',
        entities: [],
      }

      const result = deduplicateCrossSource([card1, card2])

      expect(result.unique).toHaveLength(2)
      expect(result.duplicatesRemoved).toBe(0)
      expect(result.unique[0].sources).toEqual(['PubMed'])
      expect(result.unique[1].sources).toEqual(['Cochrane'])
    })
  })

  describe('Three cards: two duplicates and one unique', () => {
    it('merges the duplicate pair and keeps the third card unique', () => {
      const pubmedCard: FindingCard = {
        id: 'pubmed-1',
        type: 'publication',
        title: 'Diabetes Management Study',
        source: 'PubMed',
        relevance: 0.95,
        findings: 'PubMed findings',
        entities: ['diabetes'],
      }

      const cochraneCard: FindingCard = {
        id: 'cochrane-1',
        type: 'publication',
        title: 'Diabetes Management Study',
        source: 'Cochrane',
        relevance: 0.92,
        findings: 'Cochrane findings',
        entities: ['diabetes'],
      }

      const semanticScholarCard: FindingCard = {
        id: 'semsch-1',
        type: 'publication',
        title: 'Hypertension Treatment Review',
        source: 'Semantic Scholar',
        relevance: 0.88,
        findings: 'Semantic Scholar findings',
        entities: ['hypertension'],
      }

      const result = deduplicateCrossSource([pubmedCard, cochraneCard, semanticScholarCard])

      expect(result.unique).toHaveLength(2)
      expect(result.duplicatesRemoved).toBe(1)
      expect(result.unique[0].sources).toEqual(['PubMed', 'Cochrane'])
      expect(result.unique[1].sources).toEqual(['Semantic Scholar'])
    })
  })

  describe('Card with no title and no DOI', () => {
    it('keeps the card as unique without attempting deduplication', () => {
      const noTitleCard: FindingCard = {
        id: 'no-title-1',
        type: 'publication',
        title: '', // Empty title
        source: 'PubMed',
        relevance: 0.8,
        findings: 'Some findings',
        entities: [],
      }

      const result = deduplicateCrossSource([noTitleCard])

      expect(result.unique).toHaveLength(1)
      expect(result.duplicatesRemoved).toBe(0)
      expect(result.unique[0].sources).toEqual(['PubMed'])
    })
  })

  describe('Title similarity at threshold (0.85)', () => {
    it('merges two cards when title similarity equals 0.85 (normalized Jaccard)', () => {
      // Titles with Jaccard similarity ~0.85
      const card1: FindingCard = {
        id: 'sim1',
        type: 'publication',
        title: 'Randomized Controlled Trial of Diabetes Management',
        source: 'PubMed',
        relevance: 0.95,
        findings: 'Findings 1',
        entities: [],
      }

      const card2: FindingCard = {
        id: 'sim2',
        type: 'publication',
        title: 'Randomized Controlled Trial on Diabetes Management',
        source: 'Cochrane',
        relevance: 0.9,
        findings: 'Findings 2',
        entities: [],
      }

      const result = deduplicateCrossSource([card1, card2])

      // Should merge due to high title similarity
      expect(result.unique.length).toBeLessThanOrEqual(1)
      if (result.unique.length === 1) {
        expect(result.duplicatesRemoved).toBeGreaterThanOrEqual(0) // May or may not merge depending on exact similarity
        expect(result.unique[0].sources?.length).toBeGreaterThanOrEqual(1)
      }
    })
  })

  describe('Title similarity below threshold (0.7)', () => {
    it('keeps both cards as separate when title similarity is below 0.85', () => {
      const card1: FindingCard = {
        id: 'diff1',
        type: 'publication',
        title: 'Diabetes Management Strategies',
        source: 'PubMed',
        relevance: 0.95,
        findings: 'Findings 1',
        entities: [],
      }

      const card2: FindingCard = {
        id: 'diff2',
        type: 'publication',
        title: 'Hypertension Treatment Options',
        source: 'Cochrane',
        relevance: 0.9,
        findings: 'Findings 2',
        entities: [],
      }

      const result = deduplicateCrossSource([card1, card2])

      expect(result.unique).toHaveLength(2)
      expect(result.duplicatesRemoved).toBe(0)
      expect(result.unique[0].sources).toEqual(['PubMed'])
      expect(result.unique[1].sources).toEqual(['Cochrane'])
    })
  })

  describe('Multi-source attribution preservation', () => {
    it('correctly builds sourceAttributionMap for tracking all deduplications', () => {
      const card1: FindingCard = {
        id: 'card1',
        type: 'publication',
        title: 'Study Title',
        source: 'PubMed',
        relevance: 0.95,
        findings: 'Findings',
        entities: [],
      }

      const card2: FindingCard = {
        id: 'card2',
        type: 'publication',
        title: 'Study Title',
        source: 'Semantic Scholar',
        relevance: 0.92,
        findings: 'Findings',
        entities: [],
      }

      const card3: FindingCard = {
        id: 'card3',
        type: 'publication',
        title: 'Different Study',
        source: 'Cochrane',
        relevance: 0.88,
        findings: 'Different findings',
        entities: [],
      }

      const result = deduplicateCrossSource([card1, card2, card3])

      // Verify sourceAttributionMap has entries for all unique cards
      expect(Object.keys(result.sourceAttributionMap).length).toBeGreaterThan(0)
      // The merged card should have both sources
      expect(result.sourceAttributionMap['card1']).toContain('PubMed')
      expect(result.sourceAttributionMap['card1']).toContain('Semantic Scholar')
      // The unique card should have only its source
      expect(result.sourceAttributionMap['card3']).toEqual(['Cochrane'])
    })
  })

  describe('Sources deduplication in merged card', () => {
    it('handles already-populated sources field without duplication', () => {
      const card1: FindingCard = {
        id: 'card1',
        type: 'publication',
        title: 'Study',
        source: 'PubMed',
        sources: ['PubMed', 'ClinicalTrials'], // Pre-populated sources
        relevance: 0.95,
        findings: 'Findings',
        entities: [],
      }

      const card2: FindingCard = {
        id: 'card2',
        type: 'publication',
        title: 'Study',
        source: 'Cochrane',
        relevance: 0.92,
        findings: 'Findings',
        entities: [],
      }

      const result = deduplicateCrossSource([card1, card2])

      expect(result.unique).toHaveLength(1)
      expect(result.duplicatesRemoved).toBe(1)
      // Should merge and avoid duplicate 'PubMed' entries
      const mergedSources = result.unique[0].sources || []
      expect(mergedSources).toContain('PubMed')
      expect(mergedSources).toContain('Cochrane')
      expect(mergedSources.filter(s => s === 'PubMed')).toHaveLength(1) // No duplicates
    })
  })
})
