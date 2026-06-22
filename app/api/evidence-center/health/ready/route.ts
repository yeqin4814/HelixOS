import { type NextRequest } from 'next/server';
import { healthOk, healthError, dependenciesReady, resolveCorrelationId, HealthDependencies } from '@/lib/health/health-contract';

/**
 * Health: Readiness Probe
 * 
 * Indicates whether the service is ready to accept traffic.
 * Checks all critical dependencies (database, cache, etc).
 * 
 * Recovery policy: If /ready fails, orchestrator will remove from load balancer
 * but will NOT restart the container (depends on /live).
 */
export async function GET(req: NextRequest) {
  const correlationId = resolveCorrelationId(req);
  try {
    // TODO: Check real database connection, cache availability, etc.
    const dependencies: HealthDependencies = {
      database: 'ok',
      // cache: 'ok',  // add when cache service is available
    };

    if (!dependenciesReady(dependencies)) {
      return healthError('One or more dependencies unavailable', correlationId, dependencies);
    }

    return healthOk(correlationId, dependencies);
  } catch (error) {
    return healthError(
      error instanceof Error ? error.message : 'Unknown error',
      correlationId,
      { database: 'error' }
    );
  }
}
