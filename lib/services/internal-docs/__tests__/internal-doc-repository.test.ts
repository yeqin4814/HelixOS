import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import Database from 'better-sqlite3'
import { InternalDocRepository } from '../internal-doc-repository'

describe('InternalDocRepository', () => {
  let db: Database.Database
  let repo: InternalDocRepository

  beforeEach(() => {
    db = new Database(':memory:')
    repo = new InternalDocRepository(db, ':memory:')
  })

  afterEach(() => {
    db.close()
  })

  it('should create a document', async () => {
    const doc = await repo.createDocument(
      'Test Title',
      'Test content',
      'protocol',
      'test-user'
    )
    expect(doc).toBeDefined()
    expect(doc.id).toBeDefined()
  })

  it('should retrieve a document', async () => {
    const created = await repo.createDocument(
      'Test Title',
      'Test content',
      'protocol',
      'test-user'
    )
    const retrieved = await repo.getDocumentById(created.id)
    expect(retrieved?.title).toBe('Test Title')
  })

  it('should search documents', async () => {
    await repo.createDocument(
      'Clinical Guidelines',
      'Best practices for treatment',
      'clinical_guideline',
      'test-user'
    )
    
    const results = await repo.searchDocuments('clinical')
    expect(results.length).toBeGreaterThan(0)
  })

  it('should get statistics', async () => {
    await repo.createDocument(
      'Doc 1',
      'Content 1',
      'clinical_guideline',
      'test-user'
    )
    await repo.createDocument(
      'Doc 2',
      'Content 2',
      'protocol',
      'test-user'
    )

    const stats = await repo.getStatistics()
    expect(stats.totalDocuments).toBe(2)
  })

  it('should update a document', async () => {
    const created = await repo.createDocument(
      'Original Title',
      'Content',
      'protocol',
      'test-user'
    )

    const updated = await repo.updateDocument(
      created.id,
      { title: 'New Title' },
      'test-user'
    )
    expect(updated?.title).toBe('New Title')
  })

  it('should delete a document', async () => {
    const created = await repo.createDocument(
      'To Delete',
      'Content',
      'protocol',
      'test-user'
    )

    const deleted = await repo.deleteDocument(created.id)
    expect(deleted).toBe(true)

    const retrieved = await repo.getDocumentById(created.id)
    expect(retrieved).toBeNull()
  })
})
