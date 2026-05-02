import { describe, expect, it } from 'vitest';

import { calculateBadgeLevel } from './confidence-scoring';

describe('calculateBadgeLevel', () => {
  it('should return High for a score above 80', () => {
    expect(calculateBadgeLevel(90)).toBe('High');
  });

  it('should return High for a score exactly at 80', () => {
    expect(calculateBadgeLevel(80)).toBe('High');
  });

  it('should return Medium for a score just below 80', () => {
    expect(calculateBadgeLevel(79)).toBe('Medium');
  });

  it('should return Medium for a score exactly at 50', () => {
    expect(calculateBadgeLevel(50)).toBe('Medium');
  });

  it('should return Low for a score just below 50', () => {
    expect(calculateBadgeLevel(49)).toBe('Low');
  });

  it('should return Low for a score of 0', () => {
    expect(calculateBadgeLevel(0)).toBe('Low');
  });

  it('should throw for a negative score', () => {
    expect(() => calculateBadgeLevel(-5)).toThrowError('Score must be between 0 and 100');
  });

  it('should throw for a score above 100', () => {
    expect(() => calculateBadgeLevel(101)).toThrowError('Score must be between 0 and 100');
  });

  it('should throw for NaN input', () => {
    expect(() => calculateBadgeLevel(Number.NaN)).toThrowError('Score must be a number');
  });

  it('should throw for null input', () => {
    expect(() => calculateBadgeLevel(null as unknown as number)).toThrowError('Score must be a number');
  });
});