import { type NextRequest } from 'next/server';
import { healthOk, healthError, resolveCorrelationId } from '@/lib/health/health-contract';

/**
 * Health: Liveness Probe
 * 
 * Indicates whether the service is running and responsive.
 * Used by container orchestrators (K8s, Nomad) to detect crashes.
 * 
 * Recovery policy: If /live fails, orchestrator will restart the container.
 */
export async function GET(req: NextRequest) {
  const correlationId = resolveCorrelationId(req);
  try {
    return healthOk(correlationId);
  } catch (error) {
    return healthError(error instanceof Error ? error.message : 'Unknown error', correlationId);
  }
}
