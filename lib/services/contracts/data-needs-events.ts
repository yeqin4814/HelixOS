import { DomainEventBus } from '@/packages/core/events/src/event-bus';
import { InMemoryEventStore } from '@/packages/core/events/src/event-store';
import type { DomainEvent, PublishInput } from '@/packages/core/events/src/types';
import type { NeedContract } from '@/packages/domains/contracts/src/schemas';

/**
 * Cross-domain event wiring for Data Needs -> Data Strategy. A NeedContract
 * lifecycle change is published on the shared DomainEventBus so the Data
 * Strategy module can react (e.g. auto-generate FitAssessmentContract
 * candidates in Phase 20) without the Data Needs module depending on it.
 */
export const DATA_NEEDS_DOMAIN = 'data-needs';

export type NeedContractLifecycleAction = 'created' | 'approved' | 'activated';

export const NEED_CONTRACT_EVENT_TYPES: Record<NeedContractLifecycleAction, string> = {
  created: 'NeedContractCreated',
  approved: 'NeedContractApproved',
  activated: 'NeedContractActivated',
};

/**
 * Pure mapping from a NeedContract lifecycle action to a bus PublishInput.
 * `target: 'data-strategy'` documents the intended downstream consumer; the
 * correlationId is the contract id so the full lifecycle can be replayed.
 */
export function buildNeedContractEventInput(
  action: NeedContractLifecycleAction,
  needContract: NeedContract
): PublishInput {
  return {
    domain: DATA_NEEDS_DOMAIN,
    type: NEED_CONTRACT_EVENT_TYPES[action],
    correlationId: needContract.id,
    payload: {
      need_contract_id: needContract.id,
      version: needContract.version,
      status: needContract.status,
      stakeholder: needContract.stakeholder,
      decision_intent: needContract.decision_intent,
      target: 'data-strategy',
    },
  };
}

/**
 * Publish a NeedContract lifecycle event. Best-effort: a publish failure is
 * swallowed and returns null so the caller's request path is never blocked by
 * event delivery (mirrors the audit-logging contract).
 */
export async function emitNeedContractLifecycleEvent(
  bus: DomainEventBus,
  action: NeedContractLifecycleAction,
  needContract: NeedContract
): Promise<DomainEvent | null> {
  try {
    return await bus.publish(buildNeedContractEventInput(action, needContract));
  } catch {
    return null;
  }
}

/**
 * Process-wide DomainEventBus for the data-needs domain. In-memory by default;
 * sufficient for in-process subscribers and event replay within a server
 * instance. Swap the store here if durable cross-instance delivery is needed.
 */
let sharedBus: DomainEventBus | null = null;

export function getDataNeedsEventBus(): DomainEventBus {
  if (!sharedBus) {
    sharedBus = new DomainEventBus(new InMemoryEventStore());
  }
  return sharedBus;
}
