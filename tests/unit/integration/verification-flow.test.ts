import { describe, expect, it } from 'vitest'

import { calculateBadgeLevel } from '@/lib/actions/research/confidence-scoring'
import { parseCitationMarkers } from '@/lib/actions/research/citation-parser'
import { detectSemanticOverlap, isOverlapping } from '@/lib/actions/research/embedding-similarity'
import { formatBibTeX } from '@/lib/actions/research/bibtex-formatter'
import { determineVerificationStatus } from '@/lib/actions/research/verification-status'
import type { FindingCard } from '@helix/core-domain'

const publicationFinding: FindingCard = {
  id: 'pub-123',
  type: 'publication',
  title: 'Study on X',
  findings: 'Key findings',
  source: 'Journal Y',
  year: 2024,
  relevance: 0.9,
  entities: [],
  url: 'https://example.com',
}

describe('Phase 4 integration', () => {
  describe('verification flow', () => {
    it('determines disputed status for 85 percent overlap', () => {
      const result = determineVerificationStatus(0.85)
      expect(result.status).toBe('DISPUTED')
      expect(result.confidenceAdjustment).toBe(-0.1)
    })

    it('applies confidence adjustment without going below zero', () => {
      const result = determineVerificationStatus(0.95)
      const adjustedConfidence = Math.max(0, 0.1 + result.confidenceAdjustment)
      expect(adjustedConfidence).toBe(0)
    })

    it('maps adjusted confidence score to a high badge', () => {
      expect(calculateBadgeLevel(80)).toBe('High')
    })

    it('detects strongest overlap among multiple embeddings', () => {
      const result = detectSemanticOverlap(
        [1, 0, 0],
        [
          { id: 'sec1', embedding: [0.99, 0.01, 0] },
          { id: 'sec2', embedding: [0.5, 0.5, 0] },
        ],
        0.8,
      )

      expect(result.hasOverlap).toBe(true)
      expect(result.bestMatch?.id).toBe('sec1')
      expect(result.bestMatch?.similarity).toBeGreaterThan(0.9)
    })

    it('uses the overlap threshold helper consistently', () => {
      expect(isOverlapping(0.8, 0.8)).toBe(true)
      expect(isOverlapping(0.79, 0.8)).toBe(false)
    })
  })

  describe('citation and export flow', () => {
    it('parses multiple citations from markdown content', () => {
      const citations = parseCitationMarkers('Study shows [ID: 123] and [ID: 456] are significant')
      expect(citations).toHaveLength(2)
      expect(citations.map((citation) => citation.id)).toEqual(['123', '456'])
    })

    it('ignores malformed nested citations', () => {
      const citations = parseCitationMarkers('Ignore [[ID: bad]] but keep [ID: good]')
      expect(citations).toHaveLength(1)
      expect(citations[0].id).toBe('good')
    })

    it('formats a publication as BibTeX', () => {
      const bib = formatBibTeX(publicationFinding)
      expect(bib).toContain('@article{pub-123')
      expect(bib).toContain('title = {Study on X}')
      expect(bib).toContain('year = {2024}')
      expect(bib).toContain('journal = {Journal Y}')
      expect(bib).toContain('url = {https://example.com}')
    })

    it('formats multiple findings as separate BibTeX entries', () => {
      const bibEntries = [
        formatBibTeX(publicationFinding),
        formatBibTeX({
          ...publicationFinding,
          id: 'trial-456',
          type: 'clinical_trial',
          title: 'Trial B',
          source: 'ClinicalTrials.gov',
        }),
      ].join('\n\n')

      expect(bibEntries).toContain('@article{pub-123')
      expect(bibEntries).toContain('@misc{trial-456')
      expect(bibEntries.split('@')).toHaveLength(3)
    })
  })

  describe('badge display flow', () => {
    it('maps all confidence thresholds correctly', () => {
      expect(calculateBadgeLevel(95)).toBe('High')
      expect(calculateBadgeLevel(79)).toBe('Medium')
      expect(calculateBadgeLevel(49)).toBe('Low')
    })

    it('returns pending for similarity below threshold', () => {
      const result = determineVerificationStatus(0.7)
      expect(result.status).toBe('PENDING')
      expect(result.confidenceAdjustment).toBe(0)
    })

    it('returns stronger dispute reasoning for near-duplicate content', () => {
      const result = determineVerificationStatus(0.99)
      expect(result.status).toBe('DISPUTED')
      expect(result.reasoning).toMatch(/Potential duplicate/i)
    })
  })
})
