import { logger } from '../voltagent-config';

export interface MemoryMetrics {
  operation: string;
  tenantId: string;
  latencyMs: number;
  storeRouted: string;
  success: boolean;
  errorMessage?: string;
}

/**
 * Observability layer for memory gateway operations.
 * Tracks latency, store routing, and errors for alerting and analytics.
 */
export class MemoryObservability {
  private metrics: MemoryMetrics[] = [];

  /**
   * Record an operation metric.
   */
  recordMetric(metric: MemoryMetrics): void {
    this.metrics.push(metric);

    // Log for real-time observability
    const status = metric.success ? '✓' : '✗';
    logger.info(
      `[MEMORY] ${status} ${metric.operation} | tenant=${metric.tenantId} | latency=${metric.latencyMs}ms | store=${metric.storeRouted}`,
      metric.errorMessage ? { error: metric.errorMessage } : {},
    );

    // Alert on high latency
    if (metric.latencyMs > 1000) {
      logger.warn(
        `[MEMORY] High latency detected: ${metric.operation} took ${metric.latencyMs}ms (threshold: 1000ms)`,
      );
    }

    // Alert on failures
    if (!metric.success) {
      logger.error(
        `[MEMORY] Operation failed: ${metric.operation} | ${metric.errorMessage}`,
      );
    }
  }

  /**
   * Get aggregated metrics for dashboarding.
   */
  getAggregates(): {
    totalOperations: number;
    failureRate: number;
    avgLatencyMs: number;
    byStore: Record<string, { count: number; avgLatency: number }>;
  } {
    if (this.metrics.length === 0) {
      return {
        totalOperations: 0,
        failureRate: 0,
        avgLatencyMs: 0,
        byStore: {},
      };
    }

    const failed = this.metrics.filter((m) => !m.success).length;
    const byStore: Record<string, { count: number; avgLatency: number }> = {};

    this.metrics.forEach((m) => {
      if (!byStore[m.storeRouted]) {
        byStore[m.storeRouted] = { count: 0, avgLatency: 0 };
      }
      byStore[m.storeRouted].count += 1;
      byStore[m.storeRouted].avgLatency =
        (byStore[m.storeRouted].avgLatency * (byStore[m.storeRouted].count - 1) + m.latencyMs) /
        byStore[m.storeRouted].count;
    });

    return {
      totalOperations: this.metrics.length,
      failureRate: failed / this.metrics.length,
      avgLatencyMs: this.metrics.reduce((sum, m) => sum + m.latencyMs, 0) / this.metrics.length,
      byStore,
    };
  }

  /**
   * Clear metrics (for testing).
   */
  clear(): void {
    this.metrics = [];
  }
}
