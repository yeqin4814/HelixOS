export interface MemoryConfigInput {
  nodeEnv: string;
  unifiedBrainUrl?: string;
  memoryGatewayEnabled: boolean;
  qdrantUrl?: string;
  neoFourJUrl?: string;
  postgresEpisodicUrl?: string;
}

export function validateMemoryConfig(input: MemoryConfigInput): void {
  const { nodeEnv, unifiedBrainUrl, memoryGatewayEnabled } = input;

  // Production must have explicit config
  if (nodeEnv === 'production' && memoryGatewayEnabled && !unifiedBrainUrl) {
    throw new Error('Production memory mode requires explicit UNIFIED_BRAIN_URL or memory gateway endpoint.');
  }

  // Validate all stores are configured if dual-write enabled
  if (memoryGatewayEnabled) {
    if (!input.qdrantUrl) {
      console.warn('[memory-config] QDRANT_URL not configured; semantic search will be unavailable');
    }
    if (!input.neoFourJUrl) {
      console.warn('[memory-config] NEO4J_URL not configured; graph traversal will be unavailable');
    }
    if (!input.postgresEpisodicUrl) {
      console.warn('[memory-config] POSTGRES_EPISODIC_URL not configured; episodic memory will be unavailable');
    }
  }
}
