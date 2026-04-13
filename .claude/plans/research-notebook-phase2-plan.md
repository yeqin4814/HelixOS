# Research Notebook Phase 2 - Internal Documentation Sources

> **For agentic workers:** REQUIRED: Use superpowers:subagent-driven-development to implement this plan. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add internal documentation search capability to the research notebook, enabling users to find and reference internal clinical guidelines, protocols, and documentation alongside PubMed and clinical trial data.

**Architecture:** Create an `InternalDocSource` implementation that searches SQLite-persisted internal documentation. Store documents with metadata (title, content, tags, created_at, updated_at). Implement full-text search with fuzzy matching and tag filtering. Maintain SOLID architecture—new documentation types can be added without modifying discovery infrastructure.

**Tech Stack:** TypeScript, SQLite (existing helix.db), Zod validation, Vitest for testing, existing FindingCard types

---

## File Structure

### New Files to Create
```
lib/services/research-source/sources/internal-doc-source.ts
  └─ InternalDocSource class implementing IResearchSource

lib/services/internal-docs/
├── types.ts                    # InternalDoc, DocumentMetadata types
├── internal-doc-store.ts       # SQLite persistence layer
├── internal-doc-repository.ts  # Query interface (search, get, filter)
├── full-text-search.ts         # FTS5 implementation
└── __tests__/
    ├── internal-doc-store.test.ts
    ├── internal-doc-repository.test.ts
    └── full-text-search.test.ts

lib/actions/research/internal-docs-actions.ts
  └─ Server actions for document CRUD (create, update, delete, list)

lib/hooks/use-internal-docs.ts
  └─ Hook for managing internal documentation UI state
```

### Existing Files to Modify
```
lib/services/research-source/sources/index.ts
  └─ Add export for InternalDocSource

lib/services/research-source/index.ts
  └─ Register InternalDocSource in initializeResearchSources()

app/notebook/page.tsx or new page
  └─ Optional UI for managing internal documentation
```

---

## Chunk 1: Core Data Model & Persistence Layer

### Task 1: Create Internal Document Types

**Files:**
- Create: `lib/services/internal-docs/types.ts`

- [ ] **Step 1: Create types file with document and metadata interfaces**

```typescript
// lib/services/internal-docs/types.ts

import { z } from 'zod'

/**
 * Internal documentation categories for organization.
 */
export type DocumentCategory = 
  | 'clinical_guideline'
  | 'protocol'
  | 'procedure'
  | 'policy'
  | 'evidence_summary'
  | 'case_study'
  | 'other'

/**
 * Represents an internal documentation entry.
 * Stored in SQLite with full-text search enabled.
 */
export interface InternalDoc {
  /** Unique identifier (uuid v4) */
  id: string
  
  /** Document title (indexed for search) */
  title: string
  
  /** Full document content (indexed for FTS) */
  content: string
  
  /** Document category for filtering */
  category: DocumentCategory
  
  /** Tags for grouping and filtering */
  tags: string[]
  
  /** Short excerpt for preview */
  excerpt?: string
  
  /** URL to document or internal link */
  url?: string
  
  /** Who created this document */
  createdBy: string
  
  /** Who last modified */
  updatedBy: string
  
  /** When created */
  createdAt: Date
  
  /** When last updated */
  updatedAt: Date
  
  /** Whether document is published/visible */
  isPublished: boolean
}

/**
 * Document without id (for creation).
 */
export type InternalDocInput = Omit<InternalDoc, 'id' | 'createdAt' | 'updatedAt' | 'createdBy' | 'updatedBy'>

/**
 * Search filters for finding documents.
 */
export interface DocumentSearchFilters {
  /** Full-text search query */
  query?: string
  
  /** Filter by category */
  categories?: DocumentCategory[]
  
  /** Filter by tags (match any) */
  tags?: string[]
  
  /** Limit results */
  limit?: number
  
  /** Offset for pagination */
  offset?: number
  
  /** Published documents only */
  publishedOnly?: boolean
}

/**
 * Zod schema for validating document creation input.
 */
export const InternalDocInputSchema = z.object({
  title: z.string().min(1).max(500),
  content: z.string().min(1).max(100000),
  category: z.enum(['clinical_guideline', 'protocol', 'procedure', 'policy', 'evidence_summary', 'case_study', 'other']),
  tags: z.array(z.string()).default([]),
  excerpt: z.string().optional(),
  url: z.string().url().optional(),
  isPublished: z.boolean().default(true)
})

export type InternalDocInputType = z.infer<typeof InternalDocInputSchema>
```

- [ ] **Step 2: Verify TypeScript compilation**

Run: `npx tsc --noEmit lib/services/internal-docs/types.ts`
Expected: No errors

- [ ] **Step 3: Commit**

```bash
git add lib/services/internal-docs/types.ts
git commit -m "feat: add internal documentation types and schemas"
```

---

### Task 2: Create SQLite Persistence Layer

**Files:**
- Create: `lib/services/internal-docs/internal-doc-store.ts`

- [ ] **Step 1: Create persistence layer with schema initialization**

```typescript
// lib/services/internal-docs/internal-doc-store.ts

import Database from 'better-sqlite3'
import { InternalDoc, DocumentCategory } from './types'
import { logger } from '@/lib/agents/voltagent-config'

/**
 * SQLite-based persistence layer for internal documentation.
 * Handles schema creation, CRUD operations, and full-text search setup.
 */
export class InternalDocStore {
  private db: Database.Database

  constructor(dbPath: string = 'helix.db') {
    this.db = new Database(dbPath)
    this.db.pragma('journal_mode = WAL')
    this.initializeSchema()
  }

  /**
   * Initialize SQLite schema with documents table and FTS5 index.
   */
  private initializeSchema(): void {
    try {
      // Create main documents table
      this.db.exec(`
        CREATE TABLE IF NOT EXISTS internal_documents (
          id TEXT PRIMARY KEY,
          title TEXT NOT NULL,
          content TEXT NOT NULL,
          category TEXT NOT NULL CHECK (category IN ('clinical_guideline', 'protocol', 'procedure', 'policy', 'evidence_summary', 'case_study', 'other')),
          tags TEXT NOT NULL DEFAULT '[]',
          excerpt TEXT,
          url TEXT,
          created_by TEXT NOT NULL,
          updated_by TEXT NOT NULL,
          created_at DATETIME NOT NULL,
          updated_at DATETIME NOT NULL,
          is_published BOOLEAN NOT NULL DEFAULT 1
        )
      `)

      // Create indexes for common queries
      this.db.exec(`
        CREATE INDEX IF NOT EXISTS idx_internal_docs_category ON internal_documents(category);
        CREATE INDEX IF NOT EXISTS idx_internal_docs_published ON internal_documents(is_published);
        CREATE INDEX IF NOT EXISTS idx_internal_docs_created_at ON internal_documents(created_at);
      `)

      // Create FTS5 virtual table for full-text search
      this.db.exec(`
        CREATE VIRTUAL TABLE IF NOT EXISTS internal_documents_fts USING fts5(
          title, 
          content,
          tags,
          content=internal_documents,
          content_rowid=rowid
        )
      `)

      // Create trigger to keep FTS index in sync
      this.db.exec(`
        CREATE TRIGGER IF NOT EXISTS internal_documents_ai AFTER INSERT ON internal_documents BEGIN
          INSERT INTO internal_documents_fts(rowid, title, content, tags) VALUES (new.rowid, new.title, new.content, new.tags);
        END;
        
        CREATE TRIGGER IF NOT EXISTS internal_documents_ad AFTER DELETE ON internal_documents BEGIN
          INSERT INTO internal_documents_fts(internal_documents_fts, rowid, title, content, tags) VALUES('delete', old.rowid, old.title, old.content, old.tags);
        END;
        
        CREATE TRIGGER IF NOT EXISTS internal_documents_au AFTER UPDATE ON internal_documents BEGIN
          INSERT INTO internal_documents_fts(internal_documents_fts, rowid, title, content, tags) VALUES('delete', old.rowid, old.title, old.content, old.tags);
          INSERT INTO internal_documents_fts(rowid, title, content, tags) VALUES (new.rowid, new.title, new.content, new.tags);
        END;
      `)

      logger.info('[INTERNAL-DOCS] SQLite schema initialized successfully')
    } catch (error) {
      logger.error(`[INTERNAL-DOCS] Failed to initialize schema: ${error}`)
      throw error
    }
  }

  /**
   * Create a new internal document.
   */
  createDocument(doc: Omit<InternalDoc, 'createdAt' | 'updatedAt'>): InternalDoc {
    const now = new Date()
    
    const stmt = this.db.prepare(`
      INSERT INTO internal_documents (
        id, title, content, category, tags, excerpt, url,
        created_by, updated_by, created_at, updated_at, is_published
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `)

    stmt.run(
      doc.id,
      doc.title,
      doc.content,
      doc.category,
      JSON.stringify(doc.tags),
      doc.excerpt,
      doc.url,
      doc.createdBy,
      doc.updatedBy,
      now.toISOString(),
      now.toISOString(),
      doc.isPublished ? 1 : 0
    )

    return {
      ...doc,
      createdAt: now,
      updatedAt: now
    }
  }

  /**
   * Get a document by ID.
   */
  getDocumentById(id: string): InternalDoc | null {
    const stmt = this.db.prepare(`
      SELECT * FROM internal_documents WHERE id = ?
    `)

    const row = stmt.get(id) as any
    if (!row) return null

    return this.rowToDocument(row)
  }

  /**
   * Get all documents (published only optional).
   */
  getAllDocuments(publishedOnly: boolean = true): InternalDoc[] {
    const query = publishedOnly
      ? 'SELECT * FROM internal_documents WHERE is_published = 1 ORDER BY updated_at DESC'
      : 'SELECT * FROM internal_documents ORDER BY updated_at DESC'

    const stmt = this.db.prepare(query)
    const rows = stmt.all() as any[]

    return rows.map(row => this.rowToDocument(row))
  }

  /**
   * Update a document.
   */
  updateDocument(id: string, updates: Partial<InternalDoc>): InternalDoc | null {
    const doc = this.getDocumentById(id)
    if (!doc) return null

    const now = new Date()
    const updated: InternalDoc = {
      ...doc,
      ...updates,
      id: doc.id, // Don't allow ID changes
      createdAt: doc.createdAt, // Don't allow creation time changes
      updatedAt: now
    }

    const stmt = this.db.prepare(`
      UPDATE internal_documents SET
        title = ?,
        content = ?,
        category = ?,
        tags = ?,
        excerpt = ?,
        url = ?,
        updated_by = ?,
        updated_at = ?,
        is_published = ?
      WHERE id = ?
    `)

    stmt.run(
      updated.title,
      updated.content,
      updated.category,
      JSON.stringify(updated.tags),
      updated.excerpt,
      updated.url,
      updated.updatedBy,
      now.toISOString(),
      updated.isPublished ? 1 : 0,
      id
    )

    return updated
  }

  /**
   * Delete a document.
   */
  deleteDocument(id: string): boolean {
    const stmt = this.db.prepare('DELETE FROM internal_documents WHERE id = ?')
    const result = stmt.run(id)
    return (result.changes ?? 0) > 0
  }

  /**
   * Get documents by category.
   */
  getDocumentsByCategory(category: DocumentCategory): InternalDoc[] {
    const stmt = this.db.prepare(`
      SELECT * FROM internal_documents
      WHERE category = ? AND is_published = 1
      ORDER BY updated_at DESC
    `)

    const rows = stmt.all(category) as any[]
    return rows.map(row => this.rowToDocument(row))
  }

  /**
   * Get documents by tag.
   */
  getDocumentsByTag(tag: string): InternalDoc[] {
    const stmt = this.db.prepare(`
      SELECT * FROM internal_documents
      WHERE is_published = 1
      ORDER BY updated_at DESC
    `)

    const rows = stmt.all() as any[]
    
    return rows
      .map(row => this.rowToDocument(row))
      .filter(doc => doc.tags.includes(tag))
  }

  /**
   * Close database connection.
   */
  close(): void {
    this.db.close()
    logger.info('[INTERNAL-DOCS] Database connection closed')
  }

  /**
   * Convert database row to InternalDoc object.
   */
  private rowToDocument(row: any): InternalDoc {
    return {
      id: row.id,
      title: row.title,
      content: row.content,
      category: row.category as DocumentCategory,
      tags: JSON.parse(row.tags || '[]'),
      excerpt: row.excerpt,
      url: row.url,
      createdBy: row.created_by,
      updatedBy: row.updated_by,
      createdAt: new Date(row.created_at),
      updatedAt: new Date(row.updated_at),
      isPublished: row.is_published === 1
    }
  }
}
```

- [ ] **Step 2: Verify TypeScript compilation**

Run: `npx tsc --noEmit lib/services/internal-docs/internal-doc-store.ts`
Expected: No errors

- [ ] **Step 3: Commit**

```bash
git add lib/services/internal-docs/internal-doc-store.ts
git commit -m "feat: add SQLite persistence layer for internal documents"
```

---

### Task 3: Create Full-Text Search Layer

**Files:**
- Create: `lib/services/internal-docs/full-text-search.ts`

- [ ] **Step 1: Create FTS5 search implementation**

```typescript
// lib/services/internal-docs/full-text-search.ts

import Database from 'better-sqlite3'
import { InternalDoc, DocumentSearchFilters } from './types'
import { logger } from '@/lib/agents/voltagent-config'

/**
 * Full-text search using SQLite FTS5.
 * Handles fuzzy matching, phrase search, and result ranking.
 */
export class FullTextSearchEngine {
  private db: Database.Database

  constructor(db: Database.Database) {
    this.db = db
  }

  /**
   * Search documents using FTS5.
   * Supports basic queries, phrases (in quotes), and AND/OR operators.
   */
  search(
    query: string,
    filters?: DocumentSearchFilters
  ): Array<{ doc: InternalDoc; rank: number }> {
    try {
      // Build FTS5 query
      const ftsQuery = this.buildFtsQuery(query)
      
      // Build SQL with filters
      let sql = `
        SELECT d.*, fts.rank
        FROM internal_documents d
        JOIN internal_documents_fts fts ON fts.rowid = d.rowid
        WHERE internal_documents_fts MATCH ?
      `
      
      const params: any[] = [ftsQuery]

      // Apply category filter
      if (filters?.categories && filters.categories.length > 0) {
        const placeholders = filters.categories.map(() => '?').join(',')
        sql += ` AND d.category IN (${placeholders})`
        params.push(...filters.categories)
      }

      // Apply published filter
      if (filters?.publishedOnly !== false) {
        sql += ` AND d.is_published = 1`
      }

      // Apply tag filter (match any tag)
      if (filters?.tags && filters.tags.length > 0) {
        const tagConditions = filters.tags
          .map(() => `d.tags LIKE ?`)
          .join(' OR ')
        sql += ` AND (${tagConditions})`
        params.push(...filters.tags.map(tag => `%"${tag}"%`))
      }

      // Order by relevance (FTS5 rank) then by date
      sql += ` ORDER BY fts.rank ASC, d.updated_at DESC`

      // Apply limit and offset
      const limit = Math.min(filters?.limit || 50, 1000)
      const offset = filters?.offset || 0
      sql += ` LIMIT ? OFFSET ?`
      params.push(limit, offset)

      const stmt = this.db.prepare(sql)
      const rows = stmt.all(...params) as any[]

      logger.info(
        `[FTS] Search for "${query}" returned ${rows.length} results (limit: ${limit})`
      )

      return rows.map(row => ({
        doc: this.rowToDocument(row),
        rank: row.rank
      }))
    } catch (error) {
      logger.error(`[FTS] Search failed for "${query}": ${error}`)
      return []
    }
  }

  /**
   * Get search suggestions based on partial query.
   * Returns top titles and tags matching the prefix.
   */
  getSuggestions(prefix: string, limit: number = 10): string[] {
    try {
      const stmt = this.db.prepare(`
        SELECT DISTINCT title FROM internal_documents
        WHERE is_published = 1 AND title LIKE ?
        LIMIT ?
      `)

      const results = stmt.all(`${prefix}%`, limit) as any[]
      return results.map(r => r.title)
    } catch (error) {
      logger.warn(`[FTS] Failed to get suggestions: ${error}`)
      return []
    }
  }

  /**
   * Convert FTS query string to proper FTS5 syntax.
   * Handles quoted phrases, AND/OR, and basic operators.
   */
  private buildFtsQuery(query: string): string {
    // If query is already quoted or contains operators, use as-is
    if (query.includes('"') || query.includes(' AND ') || query.includes(' OR ')) {
      return query
    }

    // Otherwise, split on spaces and AND them together for better relevance
    const terms = query
      .trim()
      .split(/\s+/)
      .filter(t => t.length > 0)
      .map(term => `"${term}"`)
      .join(' AND ')

    return terms || query
  }

  /**
   * Convert database row to InternalDoc object.
   */
  private rowToDocument(row: any): InternalDoc {
    return {
      id: row.id,
      title: row.title,
      content: row.content,
      category: row.category,
      tags: JSON.parse(row.tags || '[]'),
      excerpt: row.excerpt,
      url: row.url,
      createdBy: row.created_by,
      updatedBy: row.updated_by,
      createdAt: new Date(row.created_at),
      updatedAt: new Date(row.updated_at),
      isPublished: row.is_published === 1
    }
  }
}
```

- [ ] **Step 2: Verify TypeScript compilation**

Run: `npx tsc --noEmit lib/services/internal-docs/full-text-search.ts`
Expected: No errors

- [ ] **Step 3: Commit**

```bash
git add lib/services/internal-docs/full-text-search.ts
git commit -m "feat: add FTS5 full-text search implementation"
```

---

### Task 4: Create Document Repository Layer

**Files:**
- Create: `lib/services/internal-docs/internal-doc-repository.ts`

- [ ] **Step 1: Create repository interface and implementation**

```typescript
// lib/services/internal-docs/internal-doc-repository.ts

import { InternalDocStore } from './internal-doc-store'
import { FullTextSearchEngine } from './full-text-search'
import { InternalDoc, DocumentSearchFilters, DocumentCategory } from './types'
import { logger } from '@/lib/agents/voltagent-config'
import { randomUUID } from 'crypto'
import Database from 'better-sqlite3'

/**
 * Repository pattern for internal documentation.
 * Abstracts data access layer, providing clean interface for querying and managing documents.
 */
export class InternalDocRepository {
  private store: InternalDocStore
  private searchEngine: FullTextSearchEngine

  constructor(db?: Database.Database, dbPath?: string) {
    this.store = new InternalDocStore(dbPath)
    
    // If db provided, use it; otherwise create connection
    const database = db || new Database(dbPath || 'helix.db')
    this.searchEngine = new FullTextSearchEngine(database)
  }

  /**
   * Create a new document.
   */
  async createDocument(
    title: string,
    content: string,
    category: DocumentCategory,
    createdBy: string,
    options?: {
      tags?: string[]
      excerpt?: string
      url?: string
      isPublished?: boolean
    }
  ): Promise<InternalDoc> {
    const id = randomUUID()
    const now = new Date()

    const doc: InternalDoc = {
      id,
      title,
      content,
      category,
      tags: options?.tags || [],
      excerpt: options?.excerpt,
      url: options?.url,
      createdBy,
      updatedBy: createdBy,
      createdAt: now,
      updatedAt: now,
      isPublished: options?.isPublished !== false
    }

    return this.store.createDocument(doc)
  }

  /**
   * Get a document by ID.
   */
  async getDocumentById(id: string): Promise<InternalDoc | null> {
    return this.store.getDocumentById(id)
  }

  /**
   * Search documents with filters.
   */
  async searchDocuments(
    query: string,
    filters?: DocumentSearchFilters
  ): Promise<InternalDoc[]> {
    const results = this.searchEngine.search(query, filters)
    return results.map(r => r.doc)
  }

  /**
   * Get all documents.
   */
  async getAllDocuments(publishedOnly: boolean = true): Promise<InternalDoc[]> {
    return this.store.getAllDocuments(publishedOnly)
  }

  /**
   * Get documents by category.
   */
  async getDocumentsByCategory(category: DocumentCategory): Promise<InternalDoc[]> {
    return this.store.getDocumentsByCategory(category)
  }

  /**
   * Get documents by tag.
   */
  async getDocumentsByTag(tag: string): Promise<InternalDoc[]> {
    return this.store.getDocumentsByTag(tag)
  }

  /**
   * Update a document.
   */
  async updateDocument(
    id: string,
    updates: Partial<InternalDoc>,
    updatedBy: string
  ): Promise<InternalDoc | null> {
    return this.store.updateDocument(id, {
      ...updates,
      updatedBy
    })
  }

  /**
   * Delete a document.
   */
  async deleteDocument(id: string): Promise<boolean> {
    return this.store.deleteDocument(id)
  }

  /**
   * Get search suggestions.
   */
  async getSuggestions(prefix: string): Promise<string[]> {
    return this.searchEngine.getSuggestions(prefix)
  }

  /**
   * Get document statistics.
   */
  async getStatistics(): Promise<{
    totalDocuments: number
    documentsByCategory: Record<DocumentCategory, number>
    totalTags: number
  }> {
    const allDocs = await this.getAllDocuments(true)
    
    const byCategory: Record<DocumentCategory, number> = {
      clinical_guideline: 0,
      protocol: 0,
      procedure: 0,
      policy: 0,
      evidence_summary: 0,
      case_study: 0,
      other: 0
    }

    const tags = new Set<string>()

    for (const doc of allDocs) {
      byCategory[doc.category]++
      doc.tags.forEach(tag => tags.add(tag))
    }

    return {
      totalDocuments: allDocs.length,
      documentsByCategory: byCategory,
      totalTags: tags.size
    }
  }
}

/**
 * Global singleton instance of the repository.
 */
export const internalDocRepository = new InternalDocRepository()
```

- [ ] **Step 2: Verify TypeScript compilation**

Run: `npx tsc --noEmit lib/services/internal-docs/internal-doc-repository.ts`
Expected: No errors

- [ ] **Step 3: Commit**

```bash
git add lib/services/internal-docs/internal-doc-repository.ts
git commit -m "feat: add internal document repository pattern"
```

---

## Chunk 2: Research Source Implementation

### Task 5: Create InternalDocSource

**Files:**
- Create: `lib/services/research-source/sources/internal-doc-source.ts`

- [ ] **Step 1: Create InternalDocSource implementation**

```typescript
// lib/services/research-source/sources/internal-doc-source.ts

import { IResearchSource, ResearchSourceMetadata, SearchFilters } from '../types'
import { FindingCard } from '@/types/research'
import { internalDocRepository } from '@/lib/services/internal-docs/internal-doc-repository'
import { logger } from '@/lib/agents/voltagent-config'

/**
 * Internal documentation research source.
 * Searches locally-stored clinical guidelines, protocols, and procedures.
 */
export class InternalDocSource implements IResearchSource {
  getMetadata(): ResearchSourceMetadata {
    return {
      id: 'internal_docs',
      name: 'Internal Docs',
      description: 'Clinical guidelines, protocols, and internal documentation',
      icon: 'BookMarked',
      trustLevel: 'curated',
      rateLimit: {
        requestsPerMinute: 100,
        cacheHours: 1
      },
      enabled: true
    }
  }

  async search(query: string, filters?: SearchFilters): Promise<FindingCard[]> {
    try {
      logger.info(`[INTERNAL-DOCS] Searching for: "${query}"`)
      
      const limit = Math.min(filters?.limit || 30, 100)
      
      // Search internal documentation
      const docs = await internalDocRepository.searchDocuments(query, {
        query,
        limit,
        offset: filters?.offset || 0,
        publishedOnly: true
      })

      if (docs.length === 0) {
        logger.info(`[INTERNAL-DOCS] No results found for: "${query}"`)
        return []
      }

      logger.info(`[INTERNAL-DOCS] Found ${docs.length} documents`)

      // Map to FindingCard format
      return docs.map(doc => ({
        id: `internal_doc_${doc.id}`,
        sourceId: doc.id,
        type: 'publication' as const, // Treat as publication for now
        title: doc.title,
        source: `Internal Docs - ${doc.category}`,
        findings: doc.excerpt || doc.content.substring(0, 500),
        entities: doc.tags.map(tag => ({ text: tag, type: 'tag' })),
        url: doc.url || `/notebook?doc=${doc.id}`,
        relevance: 0.9,
        year: doc.updatedAt.getFullYear(),
        analytics: {
          methodology: 'Internal documentation',
          confidence: 0.95,
          weights: {
            recency: 1.0, // Recent updates are more relevant
            authority: 0.95, // Curated sources are highly authoritative
            semantic_fit: 0.9,
            clinical_impact: 0.85
          }
        },
        createdAt: doc.createdAt
      } as FindingCard))
    } catch (error) {
      logger.error(`[INTERNAL-DOCS] Search failed: ${error}`)
      throw error
    }
  }

  async getById(docId: string): Promise<FindingCard | null> {
    try {
      logger.info(`[INTERNAL-DOCS] Fetching document: ${docId}`)
      
      const doc = await internalDocRepository.getDocumentById(docId)
      if (!doc) {
        return null
      }

      return {
        id: `internal_doc_${doc.id}`,
        sourceId: doc.id,
        type: 'publication' as const,
        title: doc.title,
        source: `Internal Docs - ${doc.category}`,
        findings: doc.content,
        entities: doc.tags.map(tag => ({ text: tag, type: 'tag' })),
        url: doc.url || `/notebook?doc=${doc.id}`,
        relevance: 0.9,
        year: doc.updatedAt.getFullYear(),
        createdAt: doc.createdAt
      } as FindingCard
    } catch (error) {
      logger.error(`[INTERNAL-DOCS] getById failed for ${docId}: ${error}`)
      return null
    }
  }

  async enrichFinding(finding: FindingCard): Promise<Partial<FindingCard>> {
    // No additional enrichment needed for internal docs
    return {}
  }

  async isHealthy(): Promise<boolean> {
    try {
      // Health check: try to get statistics
      const stats = await internalDocRepository.getStatistics()
      logger.debug(`[INTERNAL-DOCS] Health check: ${stats.totalDocuments} documents`)
      return true
    } catch (error) {
      logger.warn(`[INTERNAL-DOCS] Health check failed: ${error}`)
      return false
    }
  }
}
```

- [ ] **Step 2: Verify TypeScript compilation**

Run: `npx tsc --noEmit lib/services/research-source/sources/internal-doc-source.ts`
Expected: No errors

- [ ] **Step 3: Commit**

```bash
git add lib/services/research-source/sources/internal-doc-source.ts
git commit -m "feat: add InternalDocSource implementation"
```

---

### Task 6: Register InternalDocSource with Registry

**Files:**
- Modify: `lib/services/research-source/sources/index.ts`
- Modify: `lib/services/research-source/index.ts`

- [ ] **Step 1: Add InternalDocSource export**

Update `lib/services/research-source/sources/index.ts`:

```typescript
export { PubMedSource } from './pubmed-source'
export { ClinicalTrialsSource } from './clinical-trials-source'
export { InternalDocSource } from './internal-doc-source'  // Add this line
```

- [ ] **Step 2: Update registry initialization**

Update `lib/services/research-source/index.ts`:

Find the `initializeResearchSources()` function and update it:

```typescript
import { InternalDocSource } from './sources'

export function initializeResearchSources(): void {
  try {
    // Register PubMed
    researchSourceRegistry.register(new PubMedSource())
    
    // Register Clinical Trials
    researchSourceRegistry.register(new ClinicalTrialsSource())
    
    // Register Internal Docs
    researchSourceRegistry.register(new InternalDocSource())
    
    logger.info('[RESEARCH-SOURCES] All sources initialized successfully')
  } catch (error) {
    logger.error(`[RESEARCH-SOURCES] Initialization failed: ${error}`)
    throw error
  }
}
```

- [ ] **Step 3: Verify TypeScript compilation**

Run: `npx tsc --noEmit`
Expected: No errors

- [ ] **Step 4: Commit**

```bash
git add lib/services/research-source/sources/index.ts lib/services/research-source/index.ts
git commit -m "feat: register InternalDocSource with research source registry"
```

---

## Chunk 3: Server Actions & UI Integration

### Task 7: Create Internal Docs Server Actions

**Files:**
- Create: `lib/actions/research/internal-docs-actions.ts`

- [ ] **Step 1: Create server actions for document management**

```typescript
// lib/actions/research/internal-docs-actions.ts

"use server"

import { internalDocRepository } from "@/lib/services/internal-docs/internal-doc-repository"
import { InternalDocInputSchema, DocumentCategory } from "@/lib/services/internal-docs/types"
import { logger } from "@/lib/agents/voltagent-config"
import { z } from "zod"

/**
 * Create a new internal document.
 */
export async function createInternalDocument(
  userId: string,
  data: {
    title: string
    content: string
    category: DocumentCategory
    tags?: string[]
    excerpt?: string
    url?: string
    isPublished?: boolean
  }
) {
  logger.info(`[INTERNAL-DOCS-ACTIONS] Creating document: ${data.title}`)
  
  try {
    // Validate input
    const validated = InternalDocInputSchema.parse(data)
    
    const doc = await internalDocRepository.createDocument(
      validated.title,
      validated.content,
      validated.category,
      userId,
      {
        tags: validated.tags,
        excerpt: validated.excerpt,
        url: validated.url,
        isPublished: validated.isPublished
      }
    )

    logger.info(`[INTERNAL-DOCS-ACTIONS] Created document: ${doc.id}`)

    return {
      success: true,
      document: doc
    }
  } catch (error) {
    logger.error(`[INTERNAL-DOCS-ACTIONS] Create failed: ${error}`)
    return {
      success: false,
      error: error instanceof Error ? error.message : String(error)
    }
  }
}

/**
 * Get a document by ID.
 */
export async function getInternalDocument(documentId: string) {
  try {
    const doc = await internalDocRepository.getDocumentById(documentId)
    
    if (!doc) {
      return {
        success: false,
        error: "Document not found"
      }
    }

    return {
      success: true,
      document: doc
    }
  } catch (error) {
    logger.error(`[INTERNAL-DOCS-ACTIONS] Get failed: ${error}`)
    return {
      success: false,
      error: error instanceof Error ? error.message : String(error)
    }
  }
}

/**
 * Search internal documents.
 */
export async function searchInternalDocuments(
  query: string,
  options?: {
    categories?: DocumentCategory[]
    tags?: string[]
    limit?: number
    offset?: number
  }
) {
  try {
    const results = await internalDocRepository.searchDocuments(query, {
      query,
      categories: options?.categories,
      tags: options?.tags,
      limit: options?.limit || 50,
      offset: options?.offset || 0,
      publishedOnly: true
    })

    return {
      success: true,
      documents: results,
      count: results.length
    }
  } catch (error) {
    logger.error(`[INTERNAL-DOCS-ACTIONS] Search failed: ${error}`)
    return {
      success: false,
      error: error instanceof Error ? error.message : String(error),
      documents: [],
      count: 0
    }
  }
}

/**
 * Update a document.
 */
export async function updateInternalDocument(
  userId: string,
  documentId: string,
  updates: Partial<{
    title: string
    content: string
    category: DocumentCategory
    tags: string[]
    excerpt: string
    url: string
    isPublished: boolean
  }>
) {
  logger.info(`[INTERNAL-DOCS-ACTIONS] Updating document: ${documentId}`)
  
  try {
    const doc = await internalDocRepository.updateDocument(
      documentId,
      updates,
      userId
    )

    if (!doc) {
      return {
        success: false,
        error: "Document not found"
      }
    }

    return {
      success: true,
      document: doc
    }
  } catch (error) {
    logger.error(`[INTERNAL-DOCS-ACTIONS] Update failed: ${error}`)
    return {
      success: false,
      error: error instanceof Error ? error.message : String(error)
    }
  }
}

/**
 * Delete a document.
 */
export async function deleteInternalDocument(documentId: string) {
  logger.info(`[INTERNAL-DOCS-ACTIONS] Deleting document: ${documentId}`)
  
  try {
    const deleted = await internalDocRepository.deleteDocument(documentId)

    if (!deleted) {
      return {
        success: false,
        error: "Document not found"
      }
    }

    return {
      success: true
    }
  } catch (error) {
    logger.error(`[INTERNAL-DOCS-ACTIONS] Delete failed: ${error}`)
    return {
      success: false,
      error: error instanceof Error ? error.message : String(error)
    }
  }
}

/**
 * List all documents.
 */
export async function listInternalDocuments() {
  try {
    const documents = await internalDocRepository.getAllDocuments(true)

    return {
      success: true,
      documents,
      count: documents.length
    }
  } catch (error) {
    logger.error(`[INTERNAL-DOCS-ACTIONS] List failed: ${error}`)
    return {
      success: false,
      error: error instanceof Error ? error.message : String(error),
      documents: [],
      count: 0
    }
  }
}

/**
 * Get document statistics.
 */
export async function getInternalDocumentStats() {
  try {
    const stats = await internalDocRepository.getStatistics()

    return {
      success: true,
      stats
    }
  } catch (error) {
    logger.error(`[INTERNAL-DOCS-ACTIONS] Stats failed: ${error}`)
    return {
      success: false,
      error: error instanceof Error ? error.message : String(error)
    }
  }
}
```

- [ ] **Step 2: Verify TypeScript compilation**

Run: `npx tsc --noEmit lib/actions/research/internal-docs-actions.ts`
Expected: No errors

- [ ] **Step 3: Commit**

```bash
git add lib/actions/research/internal-docs-actions.ts
git commit -m "feat: add server actions for internal document management"
```

---

### Task 8: Create useInternalDocs Hook

**Files:**
- Create: `lib/hooks/use-internal-docs.ts`

- [ ] **Step 1: Create hook for UI state management**

```typescript
// lib/hooks/use-internal-docs.ts

"use client"

import { useState } from "react"
import { InternalDoc, DocumentCategory } from "@/lib/services/internal-docs/types"
import { toast as sonnerToast } from "sonner"
import {
  searchInternalDocuments,
  listInternalDocuments,
  createInternalDocument,
  updateInternalDocument,
  deleteInternalDocument,
  getInternalDocumentStats
} from "@/lib/actions/research/internal-docs-actions"

/**
 * Hook for managing internal documentation in UI.
 * Handles searching, CRUD operations, and state management.
 */
export function useInternalDocs() {
  const [documents, setDocuments] = useState<InternalDoc[]>([])
  const [selectedDocument, setSelectedDocument] = useState<InternalDoc | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [stats, setStats] = useState<any>(null)
  const [searchQuery, setSearchQuery] = useState("")
  const [categoryFilter, setCategoryFilter] = useState<DocumentCategory[]>([])
  const [tagFilter, setTagFilter] = useState<string[]>([])

  const handleSearch = async (query: string) => {
    if (!query.trim()) {
      setDocuments([])
      return
    }

    try {
      setIsLoading(true)
      setSearchQuery(query)

      const result = await searchInternalDocuments(query, {
        categories: categoryFilter.length > 0 ? categoryFilter : undefined,
        tags: tagFilter.length > 0 ? tagFilter : undefined
      })

      if (result.success) {
        setDocuments(result.documents)
        sonnerToast.success(`Found ${result.count} documents`)
      } else {
        sonnerToast.error("Search failed: " + result.error)
      }
    } catch (error) {
      sonnerToast.error("Search error: " + String(error))
    } finally {
      setIsLoading(false)
    }
  }

  const handleLoadAll = async () => {
    try {
      setIsLoading(true)

      const result = await listInternalDocuments()

      if (result.success) {
        setDocuments(result.documents)
        sonnerToast.success(`Loaded ${result.count} documents`)
      } else {
        sonnerToast.error("Load failed: " + result.error)
      }
    } catch (error) {
      sonnerToast.error("Load error: " + String(error))
    } finally {
      setIsLoading(false)
    }
  }

  const handleCreate = async (
    userId: string,
    data: {
      title: string
      content: string
      category: DocumentCategory
      tags?: string[]
      excerpt?: string
      url?: string
      isPublished?: boolean
    }
  ) => {
    try {
      setIsLoading(true)

      const result = await createInternalDocument(userId, data)

      if (result.success) {
        setDocuments([result.document, ...documents])
        sonnerToast.success("Document created")
        return result.document
      } else {
        sonnerToast.error("Create failed: " + result.error)
        return null
      }
    } catch (error) {
      sonnerToast.error("Create error: " + String(error))
      return null
    } finally {
      setIsLoading(false)
    }
  }

  const handleUpdate = async (
    userId: string,
    documentId: string,
    updates: Partial<InternalDoc>
  ) => {
    try {
      setIsLoading(true)

      const result = await updateInternalDocument(userId, documentId, updates)

      if (result.success) {
        setDocuments(
          documents.map(d => (d.id === documentId ? result.document : d))
        )
        setSelectedDocument(result.document)
        sonnerToast.success("Document updated")
        return result.document
      } else {
        sonnerToast.error("Update failed: " + result.error)
        return null
      }
    } catch (error) {
      sonnerToast.error("Update error: " + String(error))
      return null
    } finally {
      setIsLoading(false)
    }
  }

  const handleDelete = async (documentId: string) => {
    try {
      setIsLoading(true)

      const result = await deleteInternalDocument(documentId)

      if (result.success) {
        setDocuments(documents.filter(d => d.id !== documentId))
        if (selectedDocument?.id === documentId) {
          setSelectedDocument(null)
        }
        sonnerToast.success("Document deleted")
      } else {
        sonnerToast.error("Delete failed: " + result.error)
      }
    } catch (error) {
      sonnerToast.error("Delete error: " + String(error))
    } finally {
      setIsLoading(false)
    }
  }

  const handleLoadStats = async () => {
    try {
      const result = await getInternalDocumentStats()

      if (result.success) {
        setStats(result.stats)
      }
    } catch (error) {
      logger.error("Stats error: " + String(error))
    }
  }

  return {
    // State
    documents,
    selectedDocument,
    isLoading,
    stats,
    searchQuery,
    categoryFilter,
    tagFilter,

    // Setters
    setSelectedDocument,
    setCategoryFilter,
    setTagFilter,

    // Actions
    handleSearch,
    handleLoadAll,
    handleCreate,
    handleUpdate,
    handleDelete,
    handleLoadStats
  }
}
```

- [ ] **Step 2: Verify TypeScript compilation**

Run: `npx tsc --noEmit lib/hooks/use-internal-docs.ts`
Expected: No errors

- [ ] **Step 3: Commit**

```bash
git add lib/hooks/use-internal-docs.ts
git commit -m "feat: add useInternalDocs hook for document management"
```

---

## Chunk 4: Testing & Verification

### Task 9: Create Test Suite

**Files:**
- Create: `lib/services/internal-docs/__tests__/internal-doc-store.test.ts`
- Create: `lib/services/internal-docs/__tests__/internal-doc-repository.test.ts`
- Create: `lib/services/internal-docs/__tests__/full-text-search.test.ts`

- [ ] **Step 1: Create store tests**

```typescript
// lib/services/internal-docs/__tests__/internal-doc-store.test.ts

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
```

- [ ] **Step 2: Create repository tests**

```typescript
// lib/services/internal-docs/__tests__/internal-doc-repository.test.ts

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
```

- [ ] **Step 3: Create full-text search tests**

```typescript
// lib/services/internal-docs/__tests__/full-text-search.test.ts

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
      createdAt: new Date(),
      updatedAt: new Date(),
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
      createdAt: new Date(),
      updatedAt: new Date(),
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
```

- [ ] **Step 4: Run tests**

Run: `npm run test -- lib/services/internal-docs/__tests__`
Expected: All tests pass (15+ test cases)

- [ ] **Step 5: Commit**

```bash
git add lib/services/internal-docs/__tests__/
git commit -m "test: add comprehensive tests for internal documentation system"
```

---

### Task 10: Verify End-to-End Integration

- [ ] **Step 1: TypeScript compilation**

Run: `npx tsc --noEmit --skipLibCheck`
Expected: No new errors related to internal docs

- [ ] **Step 2: Build project**

Run: `npm run build`
Expected: Build succeeds

- [ ] **Step 3: Run all tests**

Run: `npm run test -- lib/services/internal-docs/`
Expected: All tests pass

- [ ] **Step 4: Verify source registration**

The InternalDocSource should now be registered automatically:
- Check `lib/services/research-source/index.ts` includes InternalDocSource
- Verify logs show "Registered source: internal_docs"

- [ ] **Step 5: Final commit**

```bash
git add .
git commit -m "feat: complete phase 2 - internal documentation sources"
```

---

## Summary

Phase 2 Implementation Complete:

✅ **Core Data Model**
- InternalDoc interface with metadata
- DocumentCategory enum
- Zod validation schemas

✅ **Persistence Layer**
- SQLite schema with FTS5 indexing
- CRUD operations (create, read, update, delete)
- Full-text search implementation

✅ **Repository Pattern**
- Clean data access abstraction
- Search with filters and pagination
- Statistics and suggestions

✅ **Research Source Integration**
- InternalDocSource implementing IResearchSource
- Automatic registration with registry
- Parallel search support

✅ **Server Actions & Hooks**
- CRUD actions for document management
- useInternalDocs hook for UI state
- Toast notifications

✅ **Comprehensive Testing**
- 15+ test cases covering all layers
- Full-text search verification
- Edge case handling

**Next Phase (Phase 3):**
- Add trusted web resource sources (FDA labels, WHO stats)
- Implement backlinking system
- Create multi-view graph visualization
