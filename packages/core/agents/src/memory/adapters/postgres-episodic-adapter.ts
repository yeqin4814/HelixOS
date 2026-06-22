import type { MemoryEventsRepository } from '@/packages/core/db/src/repositories/memory-events-repository';

import type { MemoryGateway } from '../types';

type DecisionRepository = Pick<MemoryEventsRepository, 'recordMemoryEvent'>;

/**
 * Postgres adapter for episodic and audit-style memory writes.
 * Non-episodic operations are intentionally no-ops until read models are added.
 */
export function createPostgresEpisodicAdapter(repository: DecisionRepository): MemoryGateway {
  return {
    async upsertMemoryNode(input) {
      await repository.recordMemoryEvent({
        tenantId: input.tenantId,
        sessionId: input.idempotencyKey,
        agent: 'memory-gateway',
        eventType: 'finding',
        payload: {
          nodeType: input.nodeType,
          label: input.label,
          content: input.content,
          metadata: input.metadata ?? {},
        },
      });

      return { memoryId: input.idempotencyKey };
    },

    async searchMemory() {
      throw new Error('Postgres episodic adapter does not support searchMemory.');
    },

    async traverseMemory() {
      throw new Error('Postgres episodic adapter does not support traverseMemory.');
    },

    async recordDecision(input) {
      await repository.recordMemoryEvent({
        tenantId: input.tenantId,
        sessionId: input.sessionId,
        agent: input.agent,
        eventType: 'decision',
        payload: {
          decisionText: input.decisionText,
          confidence: input.confidence ?? 0.5,
        },
      });
    },

    async getStats() {
      throw new Error('Postgres episodic adapter does not support getStats.');
    },
  };
}
