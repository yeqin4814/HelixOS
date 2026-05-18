// lib/services/research-source/sources/internal-doc-source.ts

import { IResearchSource, ResearchSourceMetadata, SearchFilters } from '../types'
import { FindingCard } from '@/types/research'
import { internalDocRepository } from '@/lib/services/internal-docs/internal-doc-repository'
import { logger } from '@/packages/core/agents/src/voltagent-config'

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
        entities: doc.tags,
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
        entities: doc.tags,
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
    void finding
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
