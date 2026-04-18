import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import {
  RateLimiter,
  clearAllRateLimits,
} from '@/lib/actions/research/rate-limiter';
import {
  SearchCancellationManager,
  searchCancellation,
} from '@/lib/actions/research/cancellation';

// ─── RateLimiter tests ───

describe('RateLimiter', () => {
  beforeEach(() => {
    clearAllRateLimits();
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('allows requests under the limit', () => {
    const limiter = new RateLimiter('user1', { maxRequests: 3, windowMs: 60000 });
    expect(limiter.checkLimit()).toBe(true);
    expect(limiter.checkLimit()).toBe(true);
    expect(limiter.checkLimit()).toBe(true);
  });

  it('blocks requests over the limit', () => {
    const limiter = new RateLimiter('user2', { maxRequests: 2, windowMs: 60000 });
    expect(limiter.checkLimit()).toBe(true);
    expect(limiter.checkLimit()).toBe(true);
    expect(limiter.checkLimit()).toBe(false);
  });

  it('resets after window expires', () => {
    const limiter = new RateLimiter('user3', { maxRequests: 1, windowMs: 10000 });
    expect(limiter.checkLimit()).toBe(true);
    expect(limiter.checkLimit()).toBe(false);

    vi.advanceTimersByTime(10000);

    expect(limiter.checkLimit()).toBe(true);
  });

  it('getRemainingRequests returns correct count', () => {
    const limiter = new RateLimiter('user4', { maxRequests: 5, windowMs: 60000 });
    expect(limiter.getRemainingRequests()).toBe(5);
    limiter.checkLimit();
    limiter.checkLimit();
    expect(limiter.getRemainingRequests()).toBe(3);
  });

  it('getResetTime returns seconds until reset', () => {
    const limiter = new RateLimiter('user5', { maxRequests: 5, windowMs: 30000 });
    expect(limiter.getResetTime()).toBe(0); // no window yet
    limiter.checkLimit();
    expect(limiter.getResetTime()).toBe(30);

    vi.advanceTimersByTime(10000);
    expect(limiter.getResetTime()).toBe(20);
  });

  it('reset() clears the state', () => {
    const limiter = new RateLimiter('user6', { maxRequests: 1, windowMs: 60000 });
    limiter.checkLimit();
    expect(limiter.checkLimit()).toBe(false);

    limiter.reset();
    expect(limiter.checkLimit()).toBe(true);
  });

  it('clearAllRateLimits clears all users', () => {
    const limiter1 = new RateLimiter('userA', { maxRequests: 1, windowMs: 60000 });
    const limiter2 = new RateLimiter('userB', { maxRequests: 1, windowMs: 60000 });
    limiter1.checkLimit();
    limiter2.checkLimit();

    expect(limiter1.checkLimit()).toBe(false);
    expect(limiter2.checkLimit()).toBe(false);

    clearAllRateLimits();

    expect(limiter1.checkLimit()).toBe(true);
    expect(limiter2.checkLimit()).toBe(true);
  });
});

// ─── SearchCancellationManager tests ───

describe('SearchCancellationManager', () => {
  let manager: SearchCancellationManager;

  beforeEach(() => {
    manager = new SearchCancellationManager();
  });

  it('startSearch creates an AbortController', () => {
    const controller = manager.startSearch('s1');
    expect(controller).toBeInstanceOf(AbortController);
  });

  it('startSearch returns working AbortController (signal not aborted)', () => {
    const controller = manager.startSearch('s2');
    expect(controller.signal.aborted).toBe(false);
  });

  it('cancelSearch aborts the controller', () => {
    const controller = manager.startSearch('s3');
    manager.cancelSearch('s3');
    expect(controller.signal.aborted).toBe(true);
  });

  it('cancelSearch returns false for unknown searchId', () => {
    expect(manager.cancelSearch('unknown')).toBe(false);
  });

  it('cancelAll cancels all active searches', () => {
    const c1 = manager.startSearch('a1');
    const c2 = manager.startSearch('a2');
    manager.cancelAll();
    expect(c1.signal.aborted).toBe(true);
    expect(c2.signal.aborted).toBe(true);
  });

  it('cancelAll returns correct count', () => {
    manager.startSearch('b1');
    manager.startSearch('b2');
    manager.startSearch('b3');
    expect(manager.cancelAll()).toBe(3);
  });

  it('isActive returns true for active searches', () => {
    manager.startSearch('c1');
    expect(manager.isActive('c1')).toBe(true);
  });

  it('isActive returns false after cancel', () => {
    manager.startSearch('d1');
    manager.cancelSearch('d1');
    expect(manager.isActive('d1')).toBe(false);
  });

  it('getActiveCount tracks correctly', () => {
    expect(manager.getActiveCount()).toBe(0);
    manager.startSearch('e1');
    manager.startSearch('e2');
    expect(manager.getActiveCount()).toBe(2);
    manager.cancelSearch('e1');
    expect(manager.getActiveCount()).toBe(1);
  });

  it('cleanup removes from tracking', () => {
    manager.startSearch('f1');
    expect(manager.isActive('f1')).toBe(true);
    manager.cleanup('f1');
    expect(manager.isActive('f1')).toBe(false);
    expect(manager.getActiveCount()).toBe(0);
  });

  it('exports a singleton instance', () => {
    expect(searchCancellation).toBeInstanceOf(SearchCancellationManager);
  });
});
