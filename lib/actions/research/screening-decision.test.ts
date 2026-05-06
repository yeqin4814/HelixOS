import { describe, expect, it } from 'vitest';

import {
  buildMethodsSnapshot,
  buildScreeningDecision,
  needsSynthesisRerun,
} from './screening-decision';

describe('buildScreeningDecision', () => {
  it('should return include for scores at or above 4.0', () => {
    expect(
      buildScreeningDecision({
        sourceId: 'src-1',
        title: 'Study A',
        relevanceScore: 4.2,
        explanation: 'Strong relevance to the query.',
      }),
    ).toMatchObject({
      decision: 'include',
      confidenceBand: 'high',
      isManualOverride: false,
    });
  });

  it('should return include for a score exactly at 4.0', () => {
    expect(
      buildScreeningDecision({
        sourceId: 'src-2',
        title: 'Study B',
        relevanceScore: 4.0,
        explanation: 'Boundary include case.',
      }).decision,
    ).toBe('include');
  });

  it('should return needs_review for scores between 2.5 and 3.9', () => {
    expect(
      buildScreeningDecision({
        sourceId: 'src-3',
        title: 'Study C',
        relevanceScore: 3.1,
        explanation: 'Ambiguous relevance.',
      }),
    ).toMatchObject({
      decision: 'needs_review',
      confidenceBand: 'medium',
    });
  });

  it('should return exclude for scores below 2.5', () => {
    expect(
      buildScreeningDecision({
        sourceId: 'src-4',
        title: 'Study D',
        relevanceScore: 2.4,
        explanation: 'Weak relevance.',
      }),
    ).toMatchObject({
      decision: 'exclude',
      confidenceBand: 'low',
    });
  });

  it('should preserve a supporting quote when provided', () => {
    expect(
      buildScreeningDecision({
        sourceId: 'src-5',
        title: 'Study E',
        relevanceScore: 4.7,
        explanation: 'Strong direct evidence.',
        supportingQuote: 'The intervention significantly improved outcomes.',
      }).supportingQuote,
    ).toBe('The intervention significantly improved outcomes.');
  });

  it('should use manual include override over a low score', () => {
    expect(
      buildScreeningDecision({
        sourceId: 'src-6',
        title: 'Study F',
        relevanceScore: 1.0,
        explanation: 'Manual override by reviewer.',
        manualOverride: 'include',
      }),
    ).toMatchObject({
      decision: 'include',
      isManualOverride: true,
    });
  });

  it('should use manual exclude override over a high score', () => {
    expect(
      buildScreeningDecision({
        sourceId: 'src-7',
        title: 'Study G',
        relevanceScore: 4.9,
        explanation: 'Manual override by reviewer.',
        manualOverride: 'exclude',
      }),
    ).toMatchObject({
      decision: 'exclude',
      isManualOverride: true,
    });
  });

  it('should use manual needs_review override over a high score', () => {
    expect(
      buildScreeningDecision({
        sourceId: 'src-8',
        title: 'Study H',
        relevanceScore: 4.6,
        explanation: 'Manual override by reviewer.',
        manualOverride: 'needs_review',
      }),
    ).toMatchObject({
      decision: 'needs_review',
      isManualOverride: true,
    });
  });

  it('should throw when explanation is blank', () => {
    expect(() =>
      buildScreeningDecision({
        sourceId: 'src-9',
        title: 'Study I',
        relevanceScore: 3.5,
        explanation: '   ',
      }),
    ).toThrowError('Explanation must be a non-empty string');
  });

  it('should throw when score is below 0', () => {
    expect(() =>
      buildScreeningDecision({
        sourceId: 'src-10',
        title: 'Study J',
        relevanceScore: -0.1,
        explanation: 'Invalid score.',
      }),
    ).toThrowError('Relevance score must be between 0 and 5');
  });

  it('should throw when score is above 5', () => {
    expect(() =>
      buildScreeningDecision({
        sourceId: 'src-11',
        title: 'Study K',
        relevanceScore: 5.1,
        explanation: 'Invalid score.',
      }),
    ).toThrowError('Relevance score must be between 0 and 5');
  });
});

describe('buildMethodsSnapshot', () => {
  it('should count included, excluded, and needs-review sources correctly', () => {
    expect(
      buildMethodsSnapshot({
        query: 'metformin lactic acidosis',
        generatedAt: '2026-05-06T12:00:00.000Z',
        sources: [
          { id: 'a', sourceType: 'pubmed', decision: 'include' },
          { id: 'b', sourceType: 'pubmed', decision: 'exclude' },
          { id: 'c', sourceType: 'pmc', decision: 'needs_review' },
          { id: 'd', sourceType: 'pubmed', decision: 'include' },
        ],
      }),
    ).toMatchObject({
      includedCount: 2,
      excludedCount: 1,
      needsReviewCount: 1,
      includedSourceIds: ['a', 'd'],
    });
  });

  it('should preserve included source order', () => {
    expect(
      buildMethodsSnapshot({
        query: 'query',
        generatedAt: '2026-05-06T12:00:00.000Z',
        sources: [
          { id: 'first', sourceType: 'pubmed', decision: 'include' },
          { id: 'second', sourceType: 'pubmed', decision: 'exclude' },
          { id: 'third', sourceType: 'pmc', decision: 'include' },
        ],
      }).includedSourceIds,
    ).toEqual(['first', 'third']);
  });

  it('should generate a narrative summary', () => {
    expect(
      buildMethodsSnapshot({
        query: 'query',
        generatedAt: '2026-05-06T12:00:00.000Z',
        sources: [{ id: 'a', sourceType: 'pubmed', decision: 'include' }],
      }).narrativeSummary,
    ).toContain('1 included');
  });

  it('should allow an empty source set', () => {
    expect(
      buildMethodsSnapshot({
        query: 'empty search',
        generatedAt: '2026-05-06T12:00:00.000Z',
        sources: [],
      }),
    ).toMatchObject({
      includedCount: 0,
      excludedCount: 0,
      needsReviewCount: 0,
      includedSourceIds: [],
    });
  });

  it('should throw when query is blank', () => {
    expect(() =>
      buildMethodsSnapshot({
        query: '   ',
        generatedAt: '2026-05-06T12:00:00.000Z',
        sources: [],
      }),
    ).toThrowError('Query must be a non-empty string');
  });
});

describe('needsSynthesisRerun', () => {
  it('should return false when both arrays are empty', () => {
    expect(needsSynthesisRerun([], [])).toBe(false);
  });

  it('should return false for the same membership in different order', () => {
    expect(needsSynthesisRerun(['a', 'b', 'c'], ['c', 'a', 'b'])).toBe(false);
  });

  it('should return true when a source is added', () => {
    expect(needsSynthesisRerun(['a', 'b'], ['a', 'b', 'c'])).toBe(true);
  });

  it('should return true when a source is removed', () => {
    expect(needsSynthesisRerun(['a', 'b', 'c'], ['a', 'b'])).toBe(true);
  });

  it('should throw when previousIncluded is invalid', () => {
    expect(() =>
      needsSynthesisRerun(null as unknown as string[], ['a']),
    ).toThrowError('Included source sets must be arrays');
  });

  it('should throw when nextIncluded is invalid', () => {
    expect(() =>
      needsSynthesisRerun(['a'], null as unknown as string[]),
    ).toThrowError('Included source sets must be arrays');
  });
});
