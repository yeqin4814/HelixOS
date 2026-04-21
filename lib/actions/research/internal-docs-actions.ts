// lib/actions/research/internal-docs-actions.ts

"use server"

import { internalDocRepository } from "@/lib/services/internal-docs/internal-doc-repository"
import { InternalDocInputSchema, DocumentCategory } from "@/lib/services/internal-docs/types"
import { logger } from "@/packages/core/agents/src/voltagent-config"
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
