/**
 * Map a numeric confidence score (0-100) to a qualitative badge level.
 * Used in UI to display confidence as High / Medium / Low badges.
 *
 * Thresholds (per D-09):
 * - High: >= 80
 * - Medium: 50-79
 * - Low: < 50
 *
 * @param score Numeric score between 0 and 100
 * @returns Qualitative badge level: "High" | "Medium" | "Low"
 * @throws Error if score is not a number or outside 0-100 range
 */
export function calculateBadgeLevel(score: number): 'High' | 'Medium' | 'Low' {
  if (typeof score !== 'number' || Number.isNaN(score)) {
    throw new Error('Score must be a number');
  }

  if (score < 0 || score > 100) {
    throw new Error('Score must be between 0 and 100');
  }

  if (score >= 80) {
    return 'High';
  }

  if (score >= 50) {
    return 'Medium';
  }

  return 'Low';
}