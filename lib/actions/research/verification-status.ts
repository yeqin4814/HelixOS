/**
 * Pure function — maps a cosine similarity score to a VerificationStatus
 * with an associated confidence adjustment and reasoning string.
 */

export type VerificationStatus = 'PENDING' | 'VERIFIED' | 'DISPUTED' | 'OVERRIDE';

export interface VerificationResult {
  status: VerificationStatus;
  confidenceAdjustment: number;
  reasoning: string;
}

const DEFAULT_THRESHOLD = 0.8;

/**
 * Determines the verification status for a wiki section based on how
 * semantically similar it is to existing content.
 *
 * @param similarity - cosine similarity score in [-1, 1]
 * @param threshold  - overlap threshold (default 0.8, per D-23)
 */
export function determineVerificationStatus(
  similarity: number,
  threshold = DEFAULT_THRESHOLD,
): VerificationResult {
  if (typeof similarity !== 'number' || Number.isNaN(similarity)) {
    throw new Error('Similarity must be a valid number');
  }
  if (similarity < -1 || similarity > 1) {
    throw new Error('Similarity must be between -1 and 1');
  }

  if (similarity < threshold) {
    return {
      status: 'PENDING',
      confidenceAdjustment: 0,
      reasoning: 'No significant overlap detected with existing sections.',
    };
  }

  if (similarity >= 0.95) {
    return {
      status: 'DISPUTED',
      confidenceAdjustment: -0.15,
      reasoning: `Potential duplicate detected: similarity ${(similarity * 100).toFixed(0)}% exceeds high-overlap threshold.`,
    };
  }

  return {
    status: 'DISPUTED',
    confidenceAdjustment: -0.1,
    reasoning: `Semantic overlap above 80% threshold (${(similarity * 100).toFixed(0)}%). Review for potential redundancy.`,
  };
}
