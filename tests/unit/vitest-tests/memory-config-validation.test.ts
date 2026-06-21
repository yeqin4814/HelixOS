import { describe, it, expect } from 'vitest';
import { validateMemoryConfig } from '@/packages/core/agents/src/memory/config';

describe('memory config validation', () => {
  it('rejects empty production endpoint config', () => {
    expect(() => validateMemoryConfig({
      nodeEnv: 'production',
      unifiedBrainUrl: '',
      memoryGatewayEnabled: true,
    })).toThrow(/UNIFIED_BRAIN_URL|memory gateway/i);
  });

  it('allows development mode without memory gateway url', () => {
    expect(() => validateMemoryConfig({
      nodeEnv: 'development',
      unifiedBrainUrl: '',
      memoryGatewayEnabled: false,
    })).not.toThrow();
  });

  it('passes with valid production config', () => {
    expect(() => validateMemoryConfig({
      nodeEnv: 'production',
      unifiedBrainUrl: 'http://unified-brain:3000',
      memoryGatewayEnabled: true,
    })).not.toThrow();
  });
});
