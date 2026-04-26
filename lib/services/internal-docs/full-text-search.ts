// lib/services/internal-docs/full-text-search.ts

import Database from 'better-sqlite3'
import { InternalDoc, DocumentSearchFilters } from './types'
import { logger } from '@/packages/core/agents/src/voltagent-config'

interface FTSDocRow {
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
  rank: number;
}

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
      
      const params: (string | number)[] = [ftsQuery]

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
      const rows = stmt.all(...params) as FTSDocRow[]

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

      const results = stmt.all(`${prefix}%`, limit) as { title: string }[]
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
  private rowToDocument(row: FTSDocRow): InternalDoc {
    return {
      id: row.id,
      title: row.title,
      content: row.content,
      category: row.category as any,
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
