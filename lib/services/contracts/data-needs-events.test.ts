import { beforeEach, describe, expect, it } from 'vitest';
import { DomainEventBus } from '@/packages/core/events/src/event-bus';
import { InMemoryEventStore } from '@/packages/core/events/src/event-store';
import type { NeedContract } from '@/packages/domains/contracts/src/schemas';
import {
  DATA_NEEDS_DOMAIN,
  NEED_CONTRACT_EVENT_TYPES,
  buildNeedContractEventInput,
  emitNeedContractLifecycleEvent,
} from './data-needs-events';

const baseNeedContract: NeedContract = {
  id: '11111111-1111-4111-8111-111111111111',
  version: '1.0.0',
  decision_intent: 'Assess protocol cohort viability',
  stakeholder: 'Clinical Ops',
  population: { description: 'Adults', omop_filters: [], code_lists: [] },
  measures: [{ name: 'Cohort size', definition: 'count', unit: 'count', acceptable_thresholds: [] }],
  temporal: { baseline_date: '2026-01-01', lookback_days: 365, freshness_cadence_hours: 24 },
  grain: { atomic_unit: 'patient', dimensions: [] },
  policy_envelope: { pii_handling: 'deidentified', jurisdiction: 'US', retention_days: 180, allowed_uses: ['analysis'] },
  acceptance_gates: { min_completeness_pct: 95, max_latency_hours: 48, quality_score: 90 },
  economic_bound: { cost_ceiling_usd: 10000, expected_roi_usd: 75000 },
  created_by: 'owner@helix.ai',
  created_at: '2026-06-27T00:00:00Z',
  status: 'submitted',
};

describe('data-needs-events', () => {
  it('builds a created event input targeting data-strategy', () => {
    const input = buildNeedContractEventInput('created', baseNeedContract);
    expect(input.domain).toBe(DATA_NEEDS_DOMAIN);
    expect(input.type).toBe(NEED_CONTRACT_EVENT_TYPES.created);
    expect(input.payload.need_contract_id).toBe(baseNeedContract.id);
    expect(input.payload.version).toBe('1.0.0');
    expect(input.payload.stakeholder).toBe('Clinical Ops');
    expect(input.payload.target).toBe('data-strategy');
    expect(input.correlationId).toBe(baseNeedContract.id);
  });

  it('maps approved and activated lifecycle actions to distinct types', () => {
    expect(buildNeedContractEventInput('approved', baseNeedContract).type).toBe(
      NEED_CONTRACT_EVENT_TYPES.approved
    );
    expect(buildNeedContractEventInput('activated', baseNeedContract).type).toBe(
      NEED_CONTRACT_EVENT_TYPES.activated
    );
  });

  describe('emitNeedContractLifecycleEvent (with real bus)', () => {
    let bus: DomainEventBus;

    beforeEach(() => {
      bus = new DomainEventBus(new InMemoryEventStore());
    });

    it('publishes a persisted, queryable event', async () => {
      const event = await emitNeedContractLifecycleEvent(bus, 'created', baseNeedContract);
      expect(event).not.toBeNull();
      const stored = await bus.getEvents({ domain: DATA_NEEDS_DOMAIN });
      expect(stored).toHaveLength(1);
      expect(stored[0].type).toBe(NEED_CONTRACT_EVENT_TYPES.created);
      expect(stored[0].payload.need_contract_id).toBe(baseNeedContract.id);
    });

    it('delivers to a data-strategy subscriber listening on the created type', async () => {
      const received: string[] = [];
      bus.subscribe(DATA_NEEDS_DOMAIN, NEED_CONTRACT_EVENT_TYPES.created, (e) => {
        received.push(String(e.payload.need_contract_id));
      });

      await emitNeedContractLifecycleEvent(bus, 'created', baseNeedContract);
      expect(received).toEqual([baseNeedContract.id]);
    });

    it('returns null and does not throw when the bus publish fails (best-effort)', async () => {
      const brokenBus = {
        publish: async () => {
          throw new Error('bus down');
        },
      } as unknown as DomainEventBus;

      const result = await emitNeedContractLifecycleEvent(brokenBus, 'created', baseNeedContract);
      expect(result).toBeNull();
    });
  });
});
