'use server'

/**
 * Normalizes a title for comparison: lowercase, trim, and remove common stop words.
 */
export function normalizeTitle(title: string): string {
  const stopWords = new Set([
    'a', 'the', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for',
    'of', 'is', 'are', 'was', 'were', 'be', 'being', 'been', 'have', 'has',
    'had', 'do', 'does', 'did', 'will', 'would', 'should', 'could', 'may',
    'might', 'must', 'can', 'as', 'from', 'by', 'with', 'this', 'that',
    'these', 'those', 'i', 'you', 'he', 'she', 'it', 'we', 'they'
  ]);

  return title
    .toLowerCase()
    .trim()
    .split(/\s+/)
    .filter(word => !stopWords.has(word))
    .join(' ')
    .trim();
}

/**
 * Calculates similarity between two normalized titles using Jaccard index.
 * Returns a value between 0 and 1, where 1 is identical.
 * 
 * Uses a combination of:
 * 1. Exact substring matching (high weight)
 * 2. Jaccard similarity on normalized words
 */
export function calculateTitleSimilarity(title1: string, title2: string): number {
  const normalized1 = normalizeTitle(title1);
  const normalized2 = normalizeTitle(title2);

  // If either normalized title is empty or they're identical, handle accordingly
  if (normalized1 === normalized2) {
    return 1.0;
  }

  if (normalized1.length === 0 || normalized2.length === 0) {
    return 0.0;
  }

  // Check if one is a significant substring of the other
  if (normalized1.includes(normalized2) || normalized2.includes(normalized1)) {
    const longerLength = Math.max(normalized1.length, normalized2.length);
    const shorterLength = Math.min(normalized1.length, normalized2.length);
    return shorterLength / longerLength;
  }

  // Split into words and create sets
  const words1 = new Set(normalized1.split(/\s+/));
  const words2 = new Set(normalized2.split(/\s+/));

  // Calculate intersection and union for Jaccard similarity
  const intersection = new Set([...words1].filter(w => words2.has(w)));
  const union = new Set([...words1, ...words2]);

  if (union.size === 0) {
    return 1.0; // Both empty
  }

  return intersection.size / union.size;
}

/**
 * Deduplicates results by exact DOI match, keeping the first occurrence.
 */
export function deduplicateByDOI<T extends { doi?: string }>(results: T[]): T[] {
  const seen = new Set<string>();
  const deduplicated: T[] = [];

  for (const result of results) {
    if (!result.doi) {
      // Keep results without DOI (can't deduplicate)
      deduplicated.push(result);
    } else if (!seen.has(result.doi)) {
      seen.add(result.doi);
      deduplicated.push(result);
    }
  }

  return deduplicated;
}

/**
 * Deduplicates results by title similarity, keeping the first occurrence of each group.
 * @param results - Array of results with title property
 * @param threshold - Similarity threshold (0-1). Default 0.85 means 85% similar titles are deduplicated.
 */
export function deduplicateByTitle<T extends { title: string }>(
  results: T[],
  threshold: number = 0.85
): T[] {
  const deduplicated: T[] = [];

  for (const result of results) {
    const isDuplicate = deduplicated.some(existing => {
      const similarity = calculateTitleSimilarity(existing.title, result.title);
      return similarity >= threshold;
    });

    if (!isDuplicate) {
      deduplicated.push(result);
    }
  }

  return deduplicated;
}
