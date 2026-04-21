import { describe, it, expect } from 'vitest';
import {
  OptimisticLockError,
  checkLockStatus,
  checkVersion,
  incrementVersion,
} from '@/lib/evidence-center/optimistic-lock';

describe('checkLockStatus', () => {
  it('allows "unlocked"', () => {
    expect(() => checkLockStatus('unlocked')).not.toThrow();
  });

  it('allows "draft"', () => {
    expect(() => checkLockStatus('draft')).not.toThrow();
  });

  it('throws for "locked"', () => {
    expect(() => checkLockStatus('locked')).toThrow('Study is locked');
  });

  it('throws for "frozen"', () => {
    expect(() => checkLockStatus('frozen')).toThrow('Study is frozen');
  });
});

describe('checkVersion', () => {
  it('passes when versions match', () => {
    expect(() => checkVersion('1.0.0', '1.0.0')).not.toThrow();
  });

  it('throws OptimisticLockError when versions differ', () => {
    expect(() => checkVersion('1.0.1', '1.0.0')).toThrow(OptimisticLockError);
  });

  it('OptimisticLockError contains currentVersion and expectedVersion', () => {
    try {
      checkVersion('2.0.0', '1.0.0');
      expect.fail('should have thrown');
    } catch (e) {
      expect(e).toBeInstanceOf(OptimisticLockError);
      const err = e as OptimisticLockError;
      expect(err.currentVersion).toBe('2.0.0');
      expect(err.expectedVersion).toBe('1.0.0');
    }
  });
});

describe('incrementVersion', () => {
  it('"1.0.0" → "1.0.1"', () => {
    expect(incrementVersion('1.0.0')).toBe('1.0.1');
  });

  it('"2.3.9" → "2.3.10"', () => {
    expect(incrementVersion('2.3.9')).toBe('2.3.10');
  });

  it('handles non-semver gracefully (returns "1.0.1" as fallback)', () => {
    expect(incrementVersion('banana')).toBe('1.0.1');
  });
});
