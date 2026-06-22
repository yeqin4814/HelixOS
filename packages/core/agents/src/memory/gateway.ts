import type { MemoryGateway } from './types';

export type MemoryGatewayMode = 'legacy-only' | 'dual-write' | 'gateway-first';

interface CreateMemoryGatewayOptions {
  mode: MemoryGatewayMode;
  legacy: MemoryGateway;
  gateway?: MemoryGateway;
}

function requireGatewayAdapter(
  mode: MemoryGatewayMode,
  gateway?: MemoryGateway
): MemoryGateway {
  if (mode === 'legacy-only') {
    return gateway as MemoryGateway;
  }

  if (!gateway) {
    throw new Error('memory gateway adapter is required for dual-write and gateway-first modes');
  }

  return gateway;
}

export function createMemoryGateway(options: CreateMemoryGatewayOptions): MemoryGateway {
  const { mode, legacy } = options;

  if (mode !== 'legacy-only' && options.gateway === legacy) {
    throw new Error('memory gateway adapter must not reuse legacy adapter in dual-write or gateway-first modes');
  }

  const modern = requireGatewayAdapter(mode, options.gateway);

  const readTarget = mode === 'gateway-first' ? modern : legacy;

  return {
    async upsertMemoryNode(input) {
      if (mode === 'legacy-only') {
        return legacy.upsertMemoryNode(input);
      }

      if (mode === 'gateway-first') {
        return modern.upsertMemoryNode(input);
      }

      const result = await legacy.upsertMemoryNode(input);
      await modern.upsertMemoryNode(input);
      return result;
    },

    searchMemory(input) {
      return readTarget.searchMemory(input);
    },

    traverseMemory(input) {
      return readTarget.traverseMemory(input);
    },

    async recordDecision(input) {
      if (mode === 'legacy-only') {
        await legacy.recordDecision(input);
        return;
      }

      if (mode === 'gateway-first') {
        await modern.recordDecision(input);
        return;
      }

      await legacy.recordDecision(input);
      await modern.recordDecision(input);
    },

    getStats(input) {
      return readTarget.getStats(input);
    },
  };
}
