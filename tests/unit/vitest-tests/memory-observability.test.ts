import { describe, it, expect } from 'vitest';
import { MemoryObservability } from '@/packages/core/agents/src/memory/observability';

describe('memory observability', () => {
  it('records and aggregates metrics', () => {
    const obs = new MemoryObservability();

    obs.recordMetric({
      operation: 'upsertMemoryNode',
      tenantId: 'tenant_a',
      latencyMs: 42,
      storeRouted: 'postgres',
      success: true,
    });

    obs.recordMetric({
      operation: 'searchMemory',
      tenantId: 'tenant_a',
      latencyMs: 128,
      storeRouted: 'qdrant',
      success: true,
    });

    const agg = obs.getAggregates();
    expect(agg.totalOperations).toBe(2);
    expect(agg.failureRate).toBe(0);
    expect(agg.avgLatencyMs).toBeGreaterThan(0);
    expect(agg.byStore.postgres).toBeDefined();
    expect(agg.byStore.qdrant).toBeDefined();
  });

  it('tracks failures and latency warnings', () => {
    const obs = new MemoryObservability();

    obs.recordMetric({
      operation: 'traverseMemory',
      tenantId: 'tenant_b',
      latencyMs: 2500,
      storeRouted: 'neo4j',
      success: false,
      errorMessage: 'Connection timeout',
    });

    const agg = obs.getAggregates();
    expect(agg.failureRate).toBe(1);
    expect(agg.byStore.neo4j.avgLatency).toBe(2500);
  });

  it('clears metrics', () => {
    const obs = new MemoryObservability();

    obs.recordMetric({
      operation: 'upsertMemoryNode',
      tenantId: 'tenant_a',
      latencyMs: 50,
      storeRouted: 'postgres',
      success: true,
    });

    let agg = obs.getAggregates();
    expect(agg.totalOperations).toBe(1);

    obs.clear();
    agg = obs.getAggregates();
    expect(agg.totalOperations).toBe(0);
  });
});
