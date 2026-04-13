import { z } from 'zod'
import { FindingCard } from '@/types/research'

/**
 * Union type for supported research source types.
 * Each type represents a different research data provider.
 */
export type ResearchSourceType =
  | 'pubmed'
  | 'clinical_trials'
  | 'internal_docs'
  | 'fda_drug_labels'
  | 'who_statistics'
  | 'trusted_web'

/**
 * Trust level classification for research sources.
 * Indicates the curation and validation level of findings from the source.
 */
export type TrustLevel = 'trusted' | 'curated' | 'user-submitted'

/**
 * Rate limiting configuration for API-based sources.
 */
export interface RateLimit {
  /** Maximum number of requests allowed per minute */
  requestsPerMinute: number
  /** Cache duration in hours for API responses */
  cacheHours: number
}

/**
 * Metadata describing a research source.
 * Provides configuration and classification information for the source.
 */
export interface ResearchSourceMetadata {
  /** Unique identifier matching ResearchSourceType */
  id: ResearchSourceType
  /** Display name of the source */
  name: string
  /** Description of what the source provides and its coverage */
  description: string
  /** Optional icon identifier for UI display */
  icon?: string
  /** Trust level classification of this source */
  trustLevel: TrustLevel
  /** Optional rate limiting configuration for API-based sources */
  rateLimit?: RateLimit
  /** Whether this source is currently enabled for use */
  enabled: boolean
}

/**
 * Zod schema for validating search filter parameters.
 * Used for runtime validation of search requests.
 */
export const SearchFiltersSchema = z
  .object({
    /** Maximum number of results to return (default: 30) */
    limit: z.number().int().min(1).max(1000).optional().default(30),
    /** Number of results to skip for pagination (default: 0) */
    offset: z.number().int().min(0).optional().default(0),
    /** Filter results from this year onwards (inclusive) */
    yearFrom: z.number().int().min(1900).optional(),
    /** Filter results up to this year (inclusive) */
    yearTo: z.number().int().max(new Date().getFullYear()).optional(),
    /** Language code for filtering results (e.g., 'en', 'es') */
    language: z.string().optional(),
    /** Sort order for results (default: 'relevance') */
    sortBy: z
      .enum(['relevance', 'recency', 'authority'])
      .optional()
      .default('relevance'),
  })
  .passthrough() // Allow additional filter options for extensibility

/**
 * Type derived from SearchFiltersSchema for use in TypeScript code.
 */
export type SearchFilters = z.infer<typeof SearchFiltersSchema>

/**
 * Result from searching a single research source.
 * Includes findings, metadata about the execution, and any errors encountered.
 */
export interface MultiSourceSearchResult {
  /** The research source that was searched */
  source: ResearchSourceType
  /** Array of findings returned from the search */
  findings: FindingCard[]
  /** Optional error message if the search failed */
  error?: string
  /** Time taken to execute the search in milliseconds */
  executionTimeMs?: number
}

/**
 * Core interface that defines the contract for all research source implementations.
 * Every research source (PubMed, Clinical Trials, FDA, etc.) must implement this interface.
 *
 * @example
 * ```typescript
 * class PubMedSource implements IResearchSource {
 *   getMetadata() { return { ... } }
 *   async search(query, filters) { ... }
 *   async getById(sourceId) { ... }
 *   async isHealthy() { ... }
 * }
 * ```
 */
export interface IResearchSource {
  /**
   * Returns metadata describing this research source.
   * This should be called to get information about the source's capabilities,
   * trust level, and configuration.
   *
   * @returns Metadata object with source information
   */
  getMetadata(): ResearchSourceMetadata

  /**
   * Search the research source for findings matching the query.
   * Supports filtering, pagination, and sorting of results.
   *
   * @param query - The search query string (e.g., disease name, drug, procedure)
   * @param filters - Optional search parameters including pagination and sorting
   * @returns Promise resolving to array of matching FindingCard objects
   * @throws May throw if the search fails or the source is unavailable
   */
  search(query: string, filters?: SearchFilters): Promise<FindingCard[]>

  /**
   * Retrieve a specific finding by its source-specific ID.
   * Used to fetch individual findings when you have their ID.
   *
   * @param sourceId - The source-specific identifier for the finding
   * @returns Promise resolving to the FindingCard or null if not found
   * @throws May throw if the lookup fails or the source is unavailable
   */
  getById(sourceId: string): Promise<FindingCard | null>

  /**
   * Optional method to enrich a finding with additional data.
   * This allows sources to augment findings with extra metadata,
   * citations, or other enrichment data not available in the base search.
   *
   * @param finding - The FindingCard to enrich
   * @returns Promise resolving to a partial FindingCard with enriched fields
   * @optional - Sources may not implement this if enrichment isn't applicable
   */
  enrichFinding?(finding: FindingCard): Promise<Partial<FindingCard>>

  /**
   * Check if the research source is currently healthy and accessible.
   * Used for health checks and source availability monitoring.
   *
   * @returns Promise resolving to true if healthy, false otherwise
   */
  isHealthy(): Promise<boolean>
}
