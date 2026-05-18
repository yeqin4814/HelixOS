import { calculateTitleSimilarity } from '@/lib/actions/research/utils/deduplication'
import type { FindingCard } from '@/packages/core/domain/src/research/entities'

/**
 * Result of cross-source deduplication
 */
export interface DeduplicatedResults {
  /** Array of unique FindingCards after deduplication */
  unique: FindingCard[]
  /** Number of duplicate entries removed */
  duplicatesRemoved: number
  /** Map of card ID to array of sources where this card was found */
  sourceAttributionMap: Record<string, string[]>
}

/**
 * Threshold for title similarity-based deduplication (Jaccard similarity, 0-1)
 * Same as used in cochrane-search.ts
 */
const TITLE_DEDUP_THRESHOLD = 0.85

/**
 * Deduplicates FindingCards across multiple sources by:
 * 1. Exact DOI match (highest priority)
 * 2. Fuzzy title match using Jaccard similarity ≥ 0.85
 * 3. Preserves multi-source attribution in sources[] field
 *
 * The first card encountered wins — its data is kept, and subsequent duplicate
 * cards have their source added to the sources[] array.
 *
 * @param cards - Array of FindingCards from multiple sources
 * @returns DeduplicatedResults with unique cards, dedup count, and attribution map
 *
 * @example
 * const results = deduplicateCrossSource([
 *   { id: 'p1', title: 'Diabetes Study', source: 'PubMed', ... },
 *   { id: 'c1', title: 'Diabetes Study', source: 'Cochrane', ... },
 * ])
 * // Returns:
 * // {
 * //   unique: [{ ...p1, sources: ['PubMed', 'Cochrane'] }],
 * //   duplicatesRemoved: 1,
 * //   sourceAttributionMap: { 'p1': ['PubMed', 'Cochrane'] }
 * // }
 */
export function deduplicateCrossSource(cards: FindingCard[]): DeduplicatedResults {
  const unique: FindingCard[] = []
  let duplicatesRemoved = 0
  const sourceAttributionMap: Record<string, string[]> = {}

  for (const card of cards) {
    // Step 1: Try DOI-based deduplication (exact match)
    const doiMatch = findDuplicateByDoiMatch(unique, card)
    if (doiMatch !== -1) {
      // Merge sources
      unique[doiMatch] = mergeSourceAttribution(unique[doiMatch], card)
      sourceAttributionMap[unique[doiMatch].id] = unique[doiMatch].sources || [unique[doiMatch].source]
      duplicatesRemoved++
      continue
    }

    // Step 2: Try title-based fuzzy deduplication (if card has title)
    if (card.title && card.title.trim()) {
      const titleMatch = findDuplicateByTitleMatch(unique, card)
      if (titleMatch !== -1) {
        // Merge sources
        unique[titleMatch] = mergeSourceAttribution(unique[titleMatch], card)
        sourceAttributionMap[unique[titleMatch].id] = unique[titleMatch].sources || [unique[titleMatch].source]
        duplicatesRemoved++
        continue
      }
    }

    // Step 3: No match found — add as new unique card
    const cardWithSources: FindingCard = {
      ...card,
      sources: [card.source],
    }
    unique.push(cardWithSources)
    sourceAttributionMap[card.id] = [card.source]
  }

  return {
    unique,
    duplicatesRemoved,
    sourceAttributionMap,
  }
}

/**
 * Finds a duplicate card in the unique array by DOI match
 * @returns Index of matching card, or -1 if no match
 */
function findDuplicateByDoiMatch(unique: FindingCard[], card: FindingCard): number {
  const cardDoi = extractDoi(card)
  if (!cardDoi) return -1

  return unique.findIndex((u) => {
    const uDoi = extractDoi(u)
    return uDoi && uDoi.toLowerCase() === cardDoi.toLowerCase()
  })
}

/**
 * Finds a duplicate card in the unique array by title fuzzy match
 * @returns Index of matching card, or -1 if no match
 */
function findDuplicateByTitleMatch(unique: FindingCard[], card: FindingCard): number {
  if (!card.title || !card.title.trim()) return -1

  return unique.findIndex((u) => {
    if (!u.title || !u.title.trim()) return false
    const similarity = calculateTitleSimilarity(u.title, card.title)
    return similarity >= TITLE_DEDUP_THRESHOLD
  })
}

/**
 * Extracts DOI from a FindingCard by checking:
 * 1. URL field for doi.org/10.* pattern
 * 2. Entities array for strings starting with '10.' (DOI pattern)
 *
 * @returns DOI string if found, or undefined
 */
function extractDoi(card: FindingCard): string | undefined {
  // Check URL field for DOI pattern (https://doi.org/10.xxxx/yyyy)
  if (card.url) {
    const doiMatch = card.url.match(/doi\.org\/(10\.\S+)/)
    if (doiMatch && doiMatch[1]) {
      return doiMatch[1]
    }
  }

  // Check entities array for DOI pattern (starts with '10.')
  if (card.entities && Array.isArray(card.entities)) {
    const doiEntity = card.entities.find((entity) => typeof entity === 'string' && entity.match(/^10\.\S+/))
    if (doiEntity) {
      return doiEntity
    }
  }

  return undefined
}

/**
 * Merges source attribution from duplicate card into existing unique card
 * Ensures no duplicate sources in the sources[] array
 *
 * @param existing - The existing unique card (will be kept)
 * @param duplicate - The duplicate card (sources will be merged)
 * @returns Updated existing card with merged sources
 */
function mergeSourceAttribution(existing: FindingCard, duplicate: FindingCard): FindingCard {
  // Start with existing sources or primary source
  const existingSources = existing.sources || [existing.source]
  const duplicateSources = duplicate.sources || [duplicate.source]

  // Merge and deduplicate
  const mergedSources = Array.from(new Set([...existingSources, ...duplicateSources]))

  return {
    ...existing,
    sources: mergedSources,
  }
}
