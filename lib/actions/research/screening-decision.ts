export type ScreeningDecisionValue = 'include' | 'exclude' | 'needs_review';
export type ScreeningConfidenceBand = 'high' | 'medium' | 'low';

export interface ScreeningDecisionInput {
  sourceId: string;
  title: string;
  relevanceScore: number;
  supportingQuote?: string;
  explanation?: string;
  manualOverride?: ScreeningDecisionValue;
}

export interface ScreeningDecision {
  decision: ScreeningDecisionValue;
  confidenceBand: ScreeningConfidenceBand;
  supportingQuote?: string;
  explanation: string;
  isManualOverride: boolean;
}

export interface MethodsSnapshotInput {
  query: string;
  sources: Array<{
    id: string;
    sourceType: string;
    decision: ScreeningDecisionValue;
  }>;
  generatedAt: string;
}

export interface MethodsSnapshot {
  query: string;
  generatedAt: string;
  includedCount: number;
  excludedCount: number;
  needsReviewCount: number;
  includedSourceIds: string[];
  narrativeSummary: string;
}

function assertNonEmptyString(value: unknown, errorMessage: string): string {
  if (typeof value !== 'string' || value.trim().length === 0) {
    throw new Error(errorMessage);
  }

  return value.trim();
}

function assertValidScore(score: unknown): number {
  if (typeof score !== 'number' || Number.isNaN(score) || score < 0 || score > 5) {
    throw new Error('Relevance score must be between 0 and 5');
  }

  return score;
}

function toConfidenceBand(score: number): ScreeningConfidenceBand {
  if (score >= 4.0) {
    return 'high';
  }

  if (score >= 2.5) {
    return 'medium';
  }

  return 'low';
}

function deriveDecision(score: number): ScreeningDecisionValue {
  if (score >= 4.0) {
    return 'include';
  }

  if (score >= 2.5) {
    return 'needs_review';
  }

  return 'exclude';
}

export function buildScreeningDecision(input: ScreeningDecisionInput): ScreeningDecision {
  const explanation = assertNonEmptyString(input.explanation, 'Explanation must be a non-empty string');
  const relevanceScore = assertValidScore(input.relevanceScore);
  const decision = input.manualOverride ?? deriveDecision(relevanceScore);

  return {
    decision,
    confidenceBand: toConfidenceBand(relevanceScore),
    ...(input.supportingQuote ? { supportingQuote: input.supportingQuote } : {}),
    explanation,
    isManualOverride: Boolean(input.manualOverride),
  };
}

export function buildMethodsSnapshot(input: MethodsSnapshotInput): MethodsSnapshot {
  const query = assertNonEmptyString(input.query, 'Query must be a non-empty string');
  const includedSources = input.sources.filter((source) => source.decision === 'include');
  const excludedSources = input.sources.filter((source) => source.decision === 'exclude');
  const needsReviewSources = input.sources.filter((source) => source.decision === 'needs_review');

  return {
    query,
    generatedAt: input.generatedAt,
    includedCount: includedSources.length,
    excludedCount: excludedSources.length,
    needsReviewCount: needsReviewSources.length,
    includedSourceIds: includedSources.map((source) => source.id).sort(),
    narrativeSummary:
      `${includedSources.length} included, ` +
      `${excludedSources.length} excluded, ` +
      `${needsReviewSources.length} needs review for query "${query}".`,
  };
}

export function needsSynthesisRerun(previousIncluded: string[], nextIncluded: string[]): boolean {
  if (!Array.isArray(previousIncluded) || !Array.isArray(nextIncluded)) {
    throw new Error('Included source sets must be arrays');
  }

  if (previousIncluded.length !== nextIncluded.length) {
    return true;
  }

  const previousSet = new Set(previousIncluded);
  const nextSet = new Set(nextIncluded);

  if (previousSet.size !== nextSet.size) {
    return true;
  }

  for (const sourceId of previousSet) {
    if (!nextSet.has(sourceId)) {
      return true;
    }
  }

  return false;
}
