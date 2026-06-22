import { type NextRequest } from 'next/server';
import { healthOk, healthError, resolveCorrelationId } from '@/lib/health/health-contract';

/**
 * Health: Startup Probe
 * 
 * Indicates whether the service has completed initial setup.
 * Used during deployment to know when the service is ready for /ready checks.
 * 
 * Recovery policy: If /startup fails, orchestrator will not send traffic until it succeeds.
 */
export async function GET(req: NextRequest) {
  const correlationId = resolveCorrelationId(req);
  try {
    return healthOk(correlationId);
  } catch (error) {
    return healthError(error instanceof Error ? error.message : 'Unknown error', correlationId);
  }
}
