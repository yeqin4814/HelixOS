import { describe, expect, it } from 'vitest';

import { detectSemanticOverlap, isOverlapping } from './embedding-similarity';

// ---------------------------------------------------------------------------
// isOverlapping
// ---------------------------------------------------------------------------
describe('isOverlapping', () => {
  it('should return true when similarity is above the default threshold', () => {
    expect(isOverlapping(0.85)).toBe(true);
  });

  it('should return true when similarity equals the default threshold (boundary inclusive)', () => {
    expect(isOverlapping(0.80)).toBe(true);
  });

  it('should return false when similarity is just below the default threshold', () => {
    expect(isOverlapping(0.79)).toBe(false);
  });

  it('should return false when similarity is 0 with a 0.5 custom threshold', () => {
    expect(isOverlapping(0, 0.5)).toBe(false);
  });

  it('should return true when similarity equals the custom threshold (boundary inclusive)', () => {
    expect(isOverlapping(0.5, 0.5)).toBe(true);
  });

  it('should return true for perfect match', () => {
    expect(isOverlapping(1.0)).toBe(true);
  });

  it('should return false for negative similarity using default threshold', () => {
    expect(isOverlapping(-0.1)).toBe(false);
  });

  it('should throw when similarity is NaN', () => {
    expect(() => isOverlapping(Number.NaN)).toThrowError('Similarity must be a number');
  });

  it('should throw when threshold is null', () => {
    expect(() => isOverlapping(0.5, null as unknown as number)).toThrowError('Threshold must be a number');
  });
});

// ---------------------------------------------------------------------------
// detectSemanticOverlap
// ---------------------------------------------------------------------------
// Uses real unit vectors so cosine similarity is computable inline without
// mocking any external module.

const vecA = [1, 0, 0];
const vecB = [0, 1, 0]; // orthogonal to vecA — similarity = 0
const vecAlmost = [0.999, 0.044, 0]; // very close to vecA — similarity ≈ 0.9990
const vec90 = [0.9, 0.436, 0]; // similarity with vecA ≈ 0.9 (rough)

describe('detectSemanticOverlap', () => {
  it('should return no overlap when there are no existing embeddings', () => {
    const result = detectSemanticOverlap(vecA, []);
    expect(result.hasOverlap).toBe(false);
    expect(result.bestMatch).toBeUndefined();
    expect(result.allMatches).toEqual([]);
  });

  it('should return no overlap when the only existing embedding is orthogonal', () => {
    const result = detectSemanticOverlap(vecA, [{ id: 'sec1', embedding: vecB }]);
    expect(result.hasOverlap).toBe(false);
    expect(result.bestMatch).toBeUndefined();
  });

  it('should detect overlap when the existing embedding is nearly identical', () => {
    const result = detectSemanticOverlap(vecA, [{ id: 'sec1', embedding: vecAlmost }]);
    expect(result.hasOverlap).toBe(true);
    expect(result.bestMatch?.id).toBe('sec1');
    expect(result.bestMatch?.similarity).toBeGreaterThan(0.8);
  });

  it('should return only the matching embedding in allMatches', () => {
    const result = detectSemanticOverlap(vecA, [
      { id: 'high', embedding: vecAlmost },
      { id: 'low', embedding: vecB },
    ]);
    expect(result.allMatches).toHaveLength(1);
    expect(result.allMatches[0].id).toBe('high');
  });

  it('should sort allMatches by similarity descending when multiple matches exceed threshold', () => {
    const result = detectSemanticOverlap(vecA, [
      { id: 'b', embedding: vec90 },     // ≈ 0.9
      { id: 'a', embedding: vecAlmost }, // ≈ 0.999
    ]);
    expect(result.allMatches[0].id).toBe('a');
    expect(result.allMatches[1].id).toBe('b');
  });

  it('should respect a custom threshold of 0.5', () => {
    const result = detectSemanticOverlap(vecA, [{ id: 'sec1', embedding: vec90 }], 0.5);
    expect(result.hasOverlap).toBe(true);
  });

  it('should throw when newEmbedding is null', () => {
    expect(() => detectSemanticOverlap(null as unknown as number[], [])).toThrowError('New embedding must not be empty');
  });

  it('should throw when newEmbedding is an empty array', () => {
    expect(() => detectSemanticOverlap([], [])).toThrowError('New embedding must not be empty');
  });

  it('should throw when an existing entry has an empty id', () => {
    expect(() =>
      detectSemanticOverlap(vecA, [{ id: '', embedding: [1, 0, 0] }])
    ).toThrowError('All existing embeddings must have id and embedding');
  });
});
