import { NextRequest, NextResponse } from 'next/server';
import { randomUUID } from 'crypto';

/**
 * Health Contract Primitives
 * 
 * Shared utilities for implementing the standard health contract across all
 * platform services. Ensures consistent response shape and error handling.
 * 
 * Contract:
 * - GET /api/{module}/health/live    → liveness probe (service is running)
 * - GET /api/{module}/health/ready   → readiness probe (dependencies ready)
 * - GET /api/{module}/health/startup → startup probe  (initialization complete)
 * 
 * Observability Contract (A3):
 * - All responses echo X-Request-ID from request header, or generate one if absent
 */

export type HealthStatus = 'ok' | 'error' | 'degraded';

/**
 * SLO tier classification for a route.
 * - critical: user-facing APIs with strict SLAs (p99 < 200ms, 99.9% uptime)
 * - standard: user-facing APIs with normal SLAs (p99 < 500ms, 99.5% uptime)
 * - internal: internal/infra APIs (health, metrics) with relaxed SLAs
 * - batch:    async batch jobs with no latency SLA
 */
export type SloTier = 'critical' | 'standard' | 'internal' | 'batch';

export interface HealthDependencies {
  [key: string]: HealthStatus;
}

export interface HealthResponse {
  status: HealthStatus;
  timestamp: string;
  dependencies?: HealthDependencies;
  error?: string;
}

/**
 * Extract or generate a request correlation ID.
 * If the request provides X-Request-ID, use it; otherwise generate a UUID.
 */
export function resolveCorrelationId(req: NextRequest): string {
  return req.headers.get('X-Request-ID') ?? req.headers.get('x-request-id') ?? randomUUID();
}

/**
 * Build a successful health response.
 */
export function healthOk(
  correlationId?: string,
  dependencies?: HealthDependencies,
  sloTier: SloTier = 'internal'
): NextResponse<HealthResponse> {
  const response = NextResponse.json(
    {
      status: 'ok' as const,
      timestamp: new Date().toISOString(),
      ...(dependencies ? { dependencies } : {}),
    },
    { status: 200 }
  );
  if (correlationId) response.headers.set('X-Request-ID', correlationId);
  response.headers.set('X-SLO-Tier', sloTier);
  return response;
}

/**
 * Build an error health response.
 */
export function healthError(
  error: string,
  correlationId?: string,
  dependencies?: HealthDependencies,
  sloTier: SloTier = 'internal'
): NextResponse<HealthResponse> {
  const response = NextResponse.json(
    {
      status: 'error' as const,
      timestamp: new Date().toISOString(),
      error,
      ...(dependencies ? { dependencies } : {}),
    },
    { status: 503 }
  );
  if (correlationId) response.headers.set('X-Request-ID', correlationId);
  response.headers.set('X-SLO-Tier', sloTier);
  return response;
}

/**
 * Check whether all dependencies are OK.
 * Returns false if any dependency has status 'error'.
 */
export function dependenciesReady(deps: HealthDependencies): boolean {
  return Object.values(deps).every((status) => status === 'ok' || status === 'degraded');
}
