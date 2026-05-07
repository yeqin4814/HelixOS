import { describe, it, expect } from 'vitest'
import { resolveWikiLinks, evaluateLatentRelation } from './wiki-actions'

describe('Research Wiki Logic Units', () => {
  describe('resolveWikiLinks', () => {
    it('should wrap existing titles in double brackets', async () => {
      const content = 'This study involves GLP-1 and Tirzepatide in clinical trials.'
      const titles = ['GLP-1', 'Tirzepatide']
      const result = await resolveWikiLinks(content, titles)
      expect(result).toBe('This study involves [[GLP-1]] and [[Tirzepatide]] in clinical trials.')
    })

    it('should prioritize longer titles to avoid partial matches (Greedy Match)', async () => {
      const content = 'We are studying Gene Therapy for specific conditions.'
      const titles = ['Gene', 'Gene Therapy']
      const result = await resolveWikiLinks(content, titles)
      expect(result).toBe('We are studying [[Gene Therapy]] for specific conditions.')
    })

    it('should be case-insensitive', async () => {
      const content = 'glp-1 is effective.'
      const titles = ['GLP-1']
      const result = await resolveWikiLinks(content, titles)
      expect(result).toBe('[[GLP-1]] is effective.')
    })

    it('should not wrap already wrapped titles', async () => {
      const content = 'Already linked [[GLP-1]].'
      const titles = ['GLP-1']
      const result = await resolveWikiLinks(content, titles)
      expect(result).toBe('Already linked [[GLP-1]].')
    })
  })

  describe('evaluateLatentRelation', () => {
    it('should return true if they share 2+ bolded entities', async () => {
      const s1 = { 
        id: 's1',
        title: 'Section A', 
        content: 'Focuses on **Metformin** and **Diabetes Type 2** outcomes.',
        sourceIds: [],
        updatedAt: new Date()
      }
      const s2 = { 
        id: 's2',
        title: 'Section B', 
        content: 'Longitudinal study of **Metformin** in **Diabetes Type 2** patients.',
        sourceIds: [],
        updatedAt: new Date()
      }
      expect(await evaluateLatentRelation(s1 as any, s2 as any)).toBe(true)
    })

    it('should return true if one section mentions the other\'s title', async () => {
      const s1 = { id: 's1', title: 'BRCA1 Mutations', content: 'Discussion on genetic markers.', sourceIds: [], updatedAt: new Date() }
      const s2 = { id: 's2', title: 'Cancer Risk', content: 'Relates to BRCA1 Mutations research.', sourceIds: [], updatedAt: new Date() }
      expect(await evaluateLatentRelation(s1 as any, s2 as any)).toBe(true)
    })

    it('should return false if there is no detectable semantic overlap', async () => {
      const s1 = { id: 's1', title: 'Cardiology', content: 'Heart health data.', sourceIds: [], updatedAt: new Date() }
      const s2 = { id: 's2', title: 'Botany', content: 'Plant biology study.', sourceIds: [], updatedAt: new Date() }
      expect(await evaluateLatentRelation(s1 as any, s2 as any)).toBe(false)
    })
  })
})
