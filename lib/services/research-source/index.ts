// Export all types
export type { IResearchSource } from './types'
export type { ResearchSourceMetadata } from './types'
export type { SearchFilters } from './types'
export type { MultiSourceSearchResult } from './types'
export { type ResearchSourceType } from './types'
export { type TrustLevel } from './types'

// Export registry - Note: source-registry.ts doesn't exist yet
// export { ResearchSourceRegistry, researchSourceRegistry } from './source-registry'

// Import logger
import { logger } from '@/packages/core/agents/src/voltagent-config'

/**
 * Initialize all research sources and register them with the global registry.
 * This function is called at module load time in voltagent-config.ts
 * to ensure all sources are ready before the app uses them.
 *
 * @throws Will log errors but not throw (errors are caught in voltagent-config.ts)
 */
export function initializeResearchSources(): void {
  logger.info('[RESEARCH-SOURCES] Initialization skipped (sources not yet implemented)')
}
