// lib/services/internal-docs/internal-doc-store.ts

import Database from 'better-sqlite3'
import { InternalDoc, DocumentCategory } from './types'
import { logger } from '@/packages/core/agents/src/voltagent-config'

interface InternalDocRow {
  id: string;
  title: string;
  content: string;
  category: string;
  tags: string;
  excerpt: string | null;
  url: string | null;
  created_by: string;
  updated_by: string;
  created_at: string;
  updated_at: string;
  is_published: number;
}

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

    const row = stmt.get(id) as InternalDocRow | undefined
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
    const rows = stmt.all() as InternalDocRow[]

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

    const rows = stmt.all(category) as InternalDocRow[]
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

    const rows = stmt.all() as InternalDocRow[]
    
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
  private rowToDocument(row: InternalDocRow): InternalDoc {
    return {
      id: row.id,
      title: row.title,
      content: row.content,
      category: row.category as DocumentCategory,
      tags: JSON.parse(row.tags || '[]'),
      excerpt: row.excerpt || undefined,
      url: row.url || undefined,
      createdBy: row.created_by || 'system',
      updatedBy: row.updated_by || 'system',
      createdAt: new Date(row.created_at),
      updatedAt: new Date(row.updated_at),
      isPublished: row.is_published === 1
    }
  }
}
