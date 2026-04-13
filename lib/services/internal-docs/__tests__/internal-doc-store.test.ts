import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import Database from 'better-sqlite3'
import { InternalDocStore } from '../internal-doc-store'
import { InternalDoc } from '../types'

describe('InternalDocStore', () => {
  let db: Database.Database
  let store: InternalDocStore
  let testDoc: InternalDoc

  beforeEach(() => {
    // Use in-memory database for testing
    db = new Database(':memory:')
    store = new InternalDocStore(':memory:')

    testDoc = {
      id: 'test-1',
      title: 'Test Document',
      content: 'This is test content',
      category: 'clinical_guideline',
      tags: ['test', 'example'],
      excerpt: 'Test excerpt',
      createdBy: 'test-user',
      updatedBy: 'test-user',
      createdAt: new Date(),
      updatedAt: new Date(),
      isPublished: true
    }
  })

  afterEach(() => {
    store.close()
  })

  it('should create a document', () => {
    const created = store.createDocument(testDoc)
    expect(created.id).toBe('test-1')
    expect(created.title).toBe('Test Document')
  })

  it('should retrieve a document by ID', () => {
    store.createDocument(testDoc)
    const retrieved = store.getDocumentById('test-1')
    expect(retrieved).not.toBeNull()
    expect(retrieved?.title).toBe('Test Document')
  })

  it('should return null for non-existent document', () => {
    const retrieved = store.getDocumentById('non-existent')
    expect(retrieved).toBeNull()
  })

  it('should get all documents', () => {
    store.createDocument(testDoc)
    const docs = store.getAllDocuments()
    expect(docs.length).toBeGreaterThanOrEqual(1)
  })

  it('should update a document', () => {
    store.createDocument(testDoc)
    const updated = store.updateDocument('test-1', {
      ...testDoc,
      title: 'Updated Title'
    })
    expect(updated?.title).toBe('Updated Title')
  })

  it('should delete a document', () => {
    store.createDocument(testDoc)
    const deleted = store.deleteDocument('test-1')
    expect(deleted).toBe(true)
    expect(store.getDocumentById('test-1')).toBeNull()
  })

  it('should get documents by category', () => {
    store.createDocument(testDoc)
    const docs = store.getDocumentsByCategory('clinical_guideline')
    expect(docs.length).toBeGreaterThanOrEqual(1)
  })

  it('should get documents by tag', () => {
    store.createDocument(testDoc)
    const docs = store.getDocumentsByTag('test')
    expect(docs.length).toBeGreaterThanOrEqual(1)
  })
})
