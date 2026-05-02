/**
 * Pure cosine-similarity helpers for pre-synthesis semantic overlap detection.
 *
 * Deliberately avoids importing EmbeddingBroker so this module stays
 * side-effect free and synchronously testable.
 */

export interface EmbeddingEntry {
  id: string;
  embedding: number[];
}

export interface OverlapMatch {
  id: string;
  similarity: number;
}

export interface OverlapResult {
  hasOverlap: boolean;
  bestMatch?: OverlapMatch;
  allMatches: OverlapMatch[];
}

const DEFAULT_THRESHOLD = 0.8;

// ---------------------------------------------------------------------------
// Internal cosine similarity (no external dep)
// ---------------------------------------------------------------------------
function cosineSimilarity(a: number[], b: number[]): number {
  let dot = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  const denom = Math.sqrt(normA) * Math.sqrt(normB);
  return denom === 0 ? 0 : dot / denom;
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

/**
 * Returns true when the given similarity score meets or exceeds the threshold.
 */
export function isOverlapping(similarity: number, threshold = DEFAULT_THRESHOLD): boolean {
  if (typeof similarity !== 'number' || Number.isNaN(similarity)) {
    throw new Error('Similarity must be a number');
  }
  if (typeof threshold !== 'number' || Number.isNaN(threshold)) {
    throw new Error('Threshold must be a number');
  }
  return similarity >= threshold;
}

/**
 * Detects semantic overlap between a new embedding and a set of existing ones.
 *
 * @param newEmbedding  - vector for the new wiki section
 * @param existing      - list of {id, embedding} for existing sections
 * @param threshold     - overlap threshold (default 0.8)
 */
export function detectSemanticOverlap(
  newEmbedding: number[],
  existing: EmbeddingEntry[],
  threshold = DEFAULT_THRESHOLD,
): OverlapResult {
  if (!newEmbedding || !Array.isArray(newEmbedding) || newEmbedding.length === 0) {
    throw new Error('New embedding must not be empty');
  }

  for (const entry of existing) {
    if (!entry.id || !entry.embedding || entry.embedding.length === 0) {
      throw new Error('All existing embeddings must have id and embedding');
    }
  }

  const allMatches: OverlapMatch[] = existing
    .map((entry) => ({ id: entry.id, similarity: cosineSimilarity(newEmbedding, entry.embedding) }))
    .filter((m) => m.similarity >= threshold)
    .sort((a, b) => b.similarity - a.similarity);

  const bestMatch = allMatches.length > 0 ? allMatches[0] : undefined;

  return { hasOverlap: allMatches.length > 0, bestMatch, allMatches };
}
