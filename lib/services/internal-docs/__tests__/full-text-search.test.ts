import { describe, it, expect, beforeEach } from 'vitest'
import Database from 'better-sqlite3'
import { FullTextSearchEngine } from '../full-text-search'
import { InternalDocStore } from '../internal-doc-store'

describe('FullTextSearchEngine', () => {
  let db: Database.Database
  let store: InternalDocStore
  let engine: FullTextSearchEngine

  beforeEach(() => {
    db = new Database(':memory:')
    store = new InternalDocStore(':memory:')
    engine = new FullTextSearchEngine(db)

    // Insert test documents
    store.createDocument({
      id: '1',
      title: 'Diabetes Management Protocol',
      content: 'Comprehensive guide to diabetes treatment and management',
      category: 'protocol',
      tags: ['diabetes', 'management'],
      createdBy: 'test',
      updatedBy: 'test',
      isPublished: true
    })

    store.createDocument({
      id: '2',
      title: 'Hypertension Clinical Guidelines',
      content: 'Evidence-based guidelines for hypertension treatment',
      category: 'clinical_guideline',
      tags: ['hypertension', 'cardiovascular'],
      createdBy: 'test',
      updatedBy: 'test',
      isPublished: true
    })
  })

  it('should search by keyword', () => {
    const results = engine.search('diabetes')
    expect(results.length).toBeGreaterThan(0)
  })

  it('should return results sorted by relevance', () => {
    const results = engine.search('diabetes management')
    expect(results.length).toBeGreaterThan(0)
    // First result should have the best rank
    expect(results[0].doc.title).toContain('Diabetes')
  })

  it('should filter by category', () => {
    const results = engine.search('treatment', {
      categories: ['protocol']
    })
    expect(results.every(r => r.doc.category === 'protocol')).toBe(true)
  })

  it('should get suggestions', () => {
    const suggestions = engine.getSuggestions('Diabetes')
    expect(suggestions.length).toBeGreaterThan(0)
    expect(suggestions[0]).toContain('Diabetes')
  })

  it('should handle empty results', () => {
    const results = engine.search('nonexistent_term_xyz')
    expect(results).toEqual([])
  })
})
