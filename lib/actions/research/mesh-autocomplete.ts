import { MeshTerm } from '@/types/research'

// In-memory cache with TTL
export const meshCache = new Map<string, { data: MeshTerm[]; timestamp: number }>()
const CACHE_TTL = 24 * 60 * 60 * 1000 // 24 hours

// Export for testing purposes
export function clearMeshCache() {
  meshCache.clear()
}

interface MeshApiResponseItem {
  id: string;
  label: string;
  scopeNote?: string;
}

/**
 * Fetches MeSH terms matching a query from the PubMed MeSH Browser API.
 * Results are cached for 24 hours.
 *
 * @param query - Search query for MeSH terms
 * @returns Promise<MeshTerm[]> - Array of matching MeSH terms (max 10)
 *
 * @example
 * const terms = await getMeshTerms('diabetes')
 * // Returns: [{ id: 'D003920', preferredLabel: 'Diabetes Mellitus', ... }]
 */
export async function getMeshTerms(query: string): Promise<MeshTerm[]> {
  try {
    // Check cache first
    const cached = meshCache.get(query)
    if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
      return cached.data
    }

    // Call MeSH API
    const response = await fetch(
      `https://meshb.nlm.nih.gov/api/autocomplete?q=${encodeURIComponent(query)}&limit=10`
    )

    if (!response.ok) {
      throw new Error(`MeSH API failed with status ${response.status}`)
    }

    const data = await response.json()
    const terms = (data.result || [])
      .map((item: MeshApiResponseItem) => ({
        id: item.id,
        preferredLabel: item.label,
        scopeNote: item.scopeNote,
      }))
      .slice(0, 10) // Ensure max 10 results

    // Cache result
    meshCache.set(query, { data: terms, timestamp: Date.now() })

    return terms
  } catch (error) {
    console.error('Failed to fetch MeSH terms:', error)
    return []
  }
}
