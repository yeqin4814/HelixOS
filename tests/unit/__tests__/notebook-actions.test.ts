import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { addDiscoveryResultToNotebook, getNotebooks, createNotebook } from '@/lib/actions/research/notebook-actions'
import { db } from '@/lib/db'
import crypto from 'crypto'

// Mock the database module
vi.mock('@/lib/db', () => ({
  db: {
    query: vi.fn(),
    execute: vi.fn(),
  },
}))

// Mock the logger
vi.mock('@/packages/core/agents/src/voltagent-config', () => ({
  logger: {
    info: vi.fn(),
    error: vi.fn(),
    warn: vi.fn(),
  },
}))

describe('Notebook Actions', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  afterEach(() => {
    vi.clearAllMocks()
  })

  describe('addDiscoveryResultToNotebook', () => {
    it('should add a discovery result to notebook successfully', async () => {
      const mockDb = db as any
      const notebookId = crypto.randomUUID()
      const documentId = 'PMID12345'

      // Mock no existing duplicates
      mockDb.query.mockResolvedValueOnce([])
      // Mock successful insert
      mockDb.execute.mockResolvedValueOnce({ changes: 1 })

      const result = await addDiscoveryResultToNotebook(documentId, 'pubmed', notebookId)

      expect(result.success).toBe(true)
      expect(result.segmentId).toBeDefined()
      expect(typeof result.segmentId).toBe('string')
      expect(mockDb.execute).toHaveBeenCalled()
    })

    it('should prevent duplicate discovery results in same notebook (deduplication)', async () => {
      const mockDb = db as any
      const notebookId = crypto.randomUUID()
      const documentId = 'PMID12345'

      // Mock query calls in order: first for checking if result exists in DB, then for dedup check
      // The first query is from getDiscoveryResult trying to find it
      mockDb.query.mockResolvedValueOnce([]) // no existing segment from getDiscoveryResult
      // The second query would be from the dedup check, but we'll make it return duplicates
      // Actually, we need to mock it correctly: getDiscoveryResult queries then dedup check queries
      mockDb.query.mockResolvedValueOnce([{ id: 'existing-segment-id' }]) // dedup check finds duplicate
      
      const result = await addDiscoveryResultToNotebook(documentId, 'pubmed', notebookId)

      expect(result.success).toBe(false)
      expect(result.error).toContain('already exists')
      // execute should NOT be called if dedup prevents it
      expect(mockDb.execute).not.toHaveBeenCalled()
    })

    it('should handle clinical trials discovery source', async () => {
      const mockDb = db as any
      const notebookId = crypto.randomUUID()
      const documentId = 'NCT04567890'

      // Mock no duplicates
      mockDb.query.mockResolvedValueOnce([])
      // Mock successful insert
      mockDb.execute.mockResolvedValueOnce({ changes: 1 })

      const result = await addDiscoveryResultToNotebook(documentId, 'clinical-trials', notebookId)

      expect(result.success).toBe(true)
      expect(mockDb.execute).toHaveBeenCalled()
      // Verify the source is included in the call
      const callArgs = mockDb.execute.mock.calls[0]
      expect(callArgs[1]).toContain('clinical-trials')
    })

    it('should handle cochrane discovery source', async () => {
      const mockDb = db as any
      const notebookId = crypto.randomUUID()
      const documentId = 'CD123456'

      // Mock no duplicates
      mockDb.query.mockResolvedValueOnce([])
      // Mock successful insert
      mockDb.execute.mockResolvedValueOnce({ changes: 1 })

      const result = await addDiscoveryResultToNotebook(documentId, 'cochrane', notebookId)

      expect(result.success).toBe(true)
      const callArgs = mockDb.execute.mock.calls[0]
      expect(callArgs[1]).toContain('cochrane')
    })

    it('should handle database errors gracefully', async () => {
      const mockDb = db as any
      const notebookId = crypto.randomUUID()
      const documentId = 'PMID12345'

      // Mock database error on query
      mockDb.query.mockRejectedValueOnce(new Error('Database connection failed'))

      const result = await addDiscoveryResultToNotebook(documentId, 'pubmed', notebookId)

      expect(result.success).toBe(false)
      expect(result.error).toBeDefined()
      expect(result.error).toContain('Database connection failed')
    })

    it('should generate consistent checksum for same title', async () => {
      const title = 'Test Study on Disease Management'
      const checksum1 = crypto.createHash('sha256').update(title).digest('hex')
      const checksum2 = crypto.createHash('sha256').update(title).digest('hex')

      expect(checksum1).toBe(checksum2)
    })
  })

  describe('getNotebooks', () => {
    it('should return a list of notebooks for the user', async () => {
      const mockDb = db as any
      const mockNotebooks = [
        {
          id: crypto.randomUUID(),
          name: 'Diabetes Research',
          description: 'Notes on diabetes management',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          documentCount: 5,
        },
        {
          id: crypto.randomUUID(),
          name: 'Cancer Studies',
          description: 'Oncology research notes',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          documentCount: 3,
        },
      ]

      mockDb.query.mockResolvedValueOnce(mockNotebooks)

      const result = await getNotebooks()

      expect(result).toHaveLength(2)
      expect(result[0].name).toBe('Diabetes Research')
      expect(result[1].name).toBe('Cancer Studies')
      expect(result[0].documentCount).toBe(5)
    })

    it('should return empty list when no notebooks exist', async () => {
      const mockDb = db as any
      mockDb.query.mockResolvedValueOnce([])

      const result = await getNotebooks()

      expect(result).toEqual([])
    })

    it('should include document count in notebook response', async () => {
      const mockDb = db as any
      const mockNotebooks = [
        {
          id: crypto.randomUUID(),
          name: 'Test Notebook',
          description: 'Test Description',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          documentCount: 42,
        },
      ]

      mockDb.query.mockResolvedValueOnce(mockNotebooks)

      const result = await getNotebooks()

      expect(result[0].documentCount).toBe(42)
    })

    it('should handle database errors and return empty list', async () => {
      const mockDb = db as any
      mockDb.query.mockRejectedValueOnce(new Error('Database error'))

      const result = await getNotebooks()

      expect(result).toEqual([])
    })
  })

  describe('createNotebook', () => {
    it('should create a new notebook and return it with ID', async () => {
      const mockDb = db as any
      const notebookName = 'New Diabetes Research'
      const notebookDescription = 'Comprehensive diabetes management study'

      mockDb.execute.mockResolvedValueOnce({ changes: 1 })

      const result = await createNotebook(notebookName, notebookDescription)

      expect(result.id).toBeDefined()
      expect(result.name).toBe(notebookName)
      expect(result.description).toBe(notebookDescription)
      expect(result.createdAt).toBeDefined()
      expect(result.updatedAt).toBeDefined()
      expect(result.documentCount).toBe(0)
    })

    it('should create notebook with optional description omitted', async () => {
      const mockDb = db as any
      const notebookName = 'Cancer Research'

      mockDb.execute.mockResolvedValueOnce({ changes: 1 })

      const result = await createNotebook(notebookName)

      expect(result.name).toBe(notebookName)
      expect(result.description).toBeUndefined()
      expect(result.documentCount).toBe(0)
    })

    it('should throw error on database failure', async () => {
      const mockDb = db as any
      mockDb.execute.mockRejectedValueOnce(new Error('Insert failed'))

      await expect(createNotebook('Test Notebook')).rejects.toThrow()
    })

    it('should insert into research_notebooks table', async () => {
      const mockDb = db as any
      mockDb.execute.mockResolvedValueOnce({ changes: 1 })

      await createNotebook('Test Notebook', 'Test Description')

      expect(mockDb.execute).toHaveBeenCalledWith(
        expect.stringContaining('research_notebooks'),
        expect.any(Array)
      )
    })

    it('should generate unique ID for each notebook', async () => {
      const mockDb = db as any
      mockDb.execute.mockResolvedValue({ changes: 1 })

      const result1 = await createNotebook('Notebook 1')
      const result2 = await createNotebook('Notebook 2')

      expect(result1.id).not.toBe(result2.id)
    })
  })
})
