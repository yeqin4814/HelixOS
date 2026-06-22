import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

/**
 * Observability Tests for Evidence Center
 * 
 * Verifies request correlation ID flows from HTTP headers through logs.
 * 
 * Based on Enterprise Readiness Plan - A3 (Observability Foundation)
 */

const BASE_URL = process.env.TEST_BASE_URL ?? 'http://localhost:3100';

describe('Evidence Center Observability Contract', () => {
  describe('Request Correlation', () => {
    it('returns X-Request-ID header in response when provided in request', async () => {
      // The correlation contract: if caller provides X-Request-ID,
      // it must echo back in the response so callers can trace their requests
      const requestId = `test-${Date.now()}`;
      
      const response = await fetch(`${BASE_URL}/api/evidence-center/health/live`, {
        headers: {
          'X-Request-ID': requestId,
        },
      });
      
      expect(response.headers.get('X-Request-ID')).toBe(requestId);
    });

    it('generates a correlation ID when none is provided', async () => {
      // If the caller doesn't provide an ID, the service generates one
      // so that all requests are traceable
      const response = await fetch(`${BASE_URL}/api/evidence-center/health/live`);
      
      const correlationId = response.headers.get('X-Request-ID');
      expect(correlationId).toBeTruthy();
      expect(typeof correlationId).toBe('string');
      expect(correlationId!.length).toBeGreaterThan(0);
    });

    it('correlation ID is stable across all health endpoints', async () => {
      // Verify the same correlation ID echoing works on /ready too
      const requestId = `trace-${Date.now()}`;
      
      const response = await fetch(`${BASE_URL}/api/evidence-center/health/ready`, {
        headers: { 'X-Request-ID': requestId },
      });
      
      expect(response.headers.get('X-Request-ID')).toBe(requestId);
    });
  });
});
