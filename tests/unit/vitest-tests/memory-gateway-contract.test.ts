import { describe, it, expect } from 'vitest';
import type { MemoryGateway } from '@/packages/core/agents/src/memory/types';

describe('MemoryGateway contract', () => {
  it('defines required methods', () => {
    const requiredMethods: Array<keyof MemoryGateway> = [
      'upsertMemoryNode',
      'searchMemory',
      'traverseMemory',
      'recordDecision',
      'getStats',
    ];

    expect(requiredMethods).toHaveLength(5);
  });
});
