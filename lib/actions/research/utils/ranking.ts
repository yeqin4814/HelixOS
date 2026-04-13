'use server'

/**
 * Represents a result that can be ranked by relevance.
 */
export interface RankableResult {
  title: string
  abstract?: string
  studyType?: string
}

/**
 * A rankable result with an added relevance score.
 */
export interface RankedResult extends RankableResult {
  relevanceScore: number
}

/**
 * Calculates a relevance score for a result based on search terms.
 * Scoring:
 * - Exact term match in title: 10 points
 * - Partial term match in title: 7 points
 * - Term match in abstract: 5 points
 * - Boost for Systematic Review: +2 points
 * - Boost for study type match: +1 point
 * 
 * Note: We count the highest scoring category only once per term.
 */
export function calculateRelevanceScore(result: RankableResult, searchTerms: string[]): number {
  let score = 0;
  const titleLower = result.title.toLowerCase();
  const abstractLower = (result.abstract || '').toLowerCase();

  for (const term of searchTerms) {
    const termLower = term.toLowerCase();
    let termScore = 0;

    // Check for exact phrase match in title (highest priority)
    if (titleLower.includes(termLower)) {
      termScore = 10;
    } else {
      // Check for partial word matches in title
      const titleWords = titleLower.split(/\s+/);
      const termWords = termLower.split(/\s+/);

      let titleWordMatch = false;
      for (const termWord of termWords) {
        if (titleWords.some(w => w.includes(termWord) || termWord.length > 2 && w.startsWith(termWord))) {
          titleWordMatch = true;
          break;
        }
      }

      if (titleWordMatch) {
        termScore = 7;
      } else {
        // Check for match in abstract (lower priority)
        if (abstractLower.includes(termLower)) {
          termScore = 5;
        } else {
          // Check for partial word matches in abstract
          const abstractWords = abstractLower.split(/\s+/);
          for (const termWord of termWords) {
            if (abstractWords.some(w => w.includes(termWord) || termWord.length > 2 && w.startsWith(termWord))) {
              termScore = 3;
              break;
            }
          }
        }
      }
    }

    score += termScore;
  }

  // Boost for Systematic Review (most authoritative)
  if (result.studyType) {
    const studyTypeLower = result.studyType.toLowerCase();
    if (studyTypeLower.includes('systematic review')) {
      score += 2;
    } else if (studyTypeLower.includes('meta-analysis')) {
      score += 1.5;
    } else if (studyTypeLower.includes('rapid review')) {
      score += 0.5;
    }
  }

  return Math.max(0, score);
}

/**
 * Ranks an array of results by relevance score in descending order.
 * Adds a relevanceScore property to each result.
 */
export function rankResults<T extends RankableResult>(
  results: T[],
  searchTerms: string[]
): (T & { relevanceScore: number })[] {
  // Calculate scores for each result
  const scoredResults = results.map(result => ({
    ...result,
    relevanceScore: calculateRelevanceScore(result, searchTerms)
  }));

  // Sort by relevance score descending (highest first)
  return scoredResults.sort((a, b) => b.relevanceScore - a.relevanceScore);
}
