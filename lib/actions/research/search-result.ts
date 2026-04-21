import { DiscoveryError } from './error-handler'

/**
 * Standardized search result type that surfaces errors instead of silently swallowing them.
 * Used by all external search functions (PubMed, ClinicalTrials, Cochrane).
 */
export interface SearchResult<T> {
  /** The actual result data (may be empty on error) */
  data: T[]
  /** Any errors that occurred during the search */
  errors: DiscoveryError[]
  /** Whether results are partial (some sources succeeded, some failed) */
  partial: boolean
}
