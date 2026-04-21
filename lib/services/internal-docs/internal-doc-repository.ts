// lib/services/internal-docs/internal-doc-repository.ts

import { InternalDocStore } from './internal-doc-store'
import { FullTextSearchEngine } from './full-text-search'
import { InternalDoc, DocumentSearchFilters, DocumentCategory } from './types'
import { logger } from '@/packages/core/agents/src/voltagent-config'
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
