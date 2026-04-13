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
