import { describe, expect, it } from 'vitest';

import { determineVerificationStatus } from './verification-status';

// VerificationStatus values: 'PENDING' | 'VERIFIED' | 'DISPUTED' | 'OVERRIDE'

describe('determineVerificationStatus', () => {
  it('should return PENDING when similarity is below threshold', () => {
    const result = determineVerificationStatus(0.7);
    expect(result.status).toBe('PENDING');
    expect(result.confidenceAdjustment).toBe(0);
  });

  it('should return PENDING with zero adjustment when similarity is 0', () => {
    const result = determineVerificationStatus(0);
    expect(result.status).toBe('PENDING');
    expect(result.confidenceAdjustment).toBe(0);
  });

  it('should return DISPUTED when similarity is exactly 0.8 (at threshold)', () => {
    const result = determineVerificationStatus(0.8);
    expect(result.status).toBe('DISPUTED');
    expect(result.confidenceAdjustment).toBe(-0.1);
  });

  it('should include "80%" in reasoning for DISPUTED below 0.95', () => {
    const result = determineVerificationStatus(0.85);
    expect(result.status).toBe('DISPUTED');
    expect(result.reasoning).toMatch(/80%/);
  });

  it('should return DISPUTED with -0.1 adjustment for similarity 0.9', () => {
    const result = determineVerificationStatus(0.9);
    expect(result.status).toBe('DISPUTED');
    expect(result.confidenceAdjustment).toBeCloseTo(-0.1);
  });

  it('should return DISPUTED with -0.15 adjustment when similarity >= 0.95', () => {
    const result = determineVerificationStatus(0.95);
    expect(result.status).toBe('DISPUTED');
    expect(result.confidenceAdjustment).toBeCloseTo(-0.15);
  });

  it('should include "Potential duplicate" in reasoning when similarity >= 0.95', () => {
    const result = determineVerificationStatus(0.99);
    expect(result.reasoning).toMatch(/Potential duplicate/i);
  });

  it('should return DISPUTED with -0.15 adjustment for similarity 1.0', () => {
    const result = determineVerificationStatus(1.0);
    expect(result.status).toBe('DISPUTED');
    expect(result.confidenceAdjustment).toBeCloseTo(-0.15);
  });

  it('should use a custom threshold when provided', () => {
    // with threshold 0.5: similarity 0.6 should be DISPUTED, not PENDING
    const result = determineVerificationStatus(0.6, 0.5);
    expect(result.status).toBe('DISPUTED');
  });

  it('should throw when similarity is NaN', () => {
    expect(() => determineVerificationStatus(Number.NaN)).toThrowError('Similarity must be a valid number');
  });

  it('should throw when similarity is below -1', () => {
    expect(() => determineVerificationStatus(-1.5)).toThrowError('Similarity must be between -1 and 1');
  });

  it('should throw when similarity is above 1', () => {
    expect(() => determineVerificationStatus(1.5)).toThrowError('Similarity must be between -1 and 1');
  });
});
