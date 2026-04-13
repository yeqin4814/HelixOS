/**
 * Rate Limiting Utilities for Research Discovery
 * Prevents abuse by limiting requests per user
 */

interface RateLimitConfig {
  maxRequests: number;
  windowMs: number; // Time window in milliseconds
}

interface RateLimitState {
  count: number;
  resetTime: number;
}

// Map to store rate limit state per user
const rateLimitMap = new Map<string, RateLimitState>();

/**
 * Default rate limit configuration
 * 10 searches per minute per user
 */
const DEFAULT_CONFIG: RateLimitConfig = {
  maxRequests: 10,
  windowMs: 60000 // 1 minute
};

/**
 * Rate limiter class for managing per-user request limits
 */
export class RateLimiter {
  private config: RateLimitConfig;
  private key: string;

  constructor(userId: string, config: Partial<RateLimitConfig> = {}) {
    this.key = userId;
    this.config = { ...DEFAULT_CONFIG, ...config };
  }

  /**
   * Checks if a request is allowed under the rate limit
   * Returns true if allowed, false if rate limit exceeded
   */
  checkLimit(): boolean {
    const now = Date.now();
    let state = rateLimitMap.get(this.key);

    // Initialize or reset if window has expired
    if (!state || now >= state.resetTime) {
      state = {
        count: 0,
        resetTime: now + this.config.windowMs
      };
      rateLimitMap.set(this.key, state);
    }

    // Check if limit exceeded
    if (state.count >= this.config.maxRequests) {
      return false;
    }

    // Increment and allow
    state.count++;
    return true;
  }

  /**
   * Gets the remaining requests available in current window
   */
  getRemainingRequests(): number {
    const now = Date.now();
    const state = rateLimitMap.get(this.key);

    if (!state || now >= state.resetTime) {
      return this.config.maxRequests;
    }

    return Math.max(0, this.config.maxRequests - state.count);
  }

  /**
   * Gets the time (in seconds) until the current rate limit window resets
   */
  getResetTime(): number {
    const state = rateLimitMap.get(this.key);

    if (!state) {
      return 0;
    }

    const now = Date.now();
    const remaining = state.resetTime - now;

    return remaining > 0 ? Math.ceil(remaining / 1000) : 0;
  }

  /**
   * Resets the rate limit for this user
   */
  reset(): void {
    rateLimitMap.delete(this.key);
  }
}

/**
 * Factory function to get or create a rate limiter for a user
 */
export function getRateLimiter(
  userId: string,
  config?: Partial<RateLimitConfig>
): RateLimiter {
  return new RateLimiter(userId, config);
}

/**
 * Clears all rate limit state (useful for testing)
 */
export function clearAllRateLimits(): void {
  rateLimitMap.clear();
}

/**
 * Rate limit middleware for server actions
 * Checks rate limit and throws error if exceeded
 */
export async function checkRateLimit(
  userId: string,
  config?: Partial<RateLimitConfig>
): Promise<void> {
  const limiter = getRateLimiter(userId, config);

  if (!limiter.checkLimit()) {
    const resetTime = limiter.getResetTime();
    throw new Error(
      `Rate limit exceeded. Maximum 10 requests per minute. Try again in ${resetTime} seconds.`
    );
  }
}
