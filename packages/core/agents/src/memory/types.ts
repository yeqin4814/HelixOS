export interface UpsertMemoryInput {
  tenantId: string;
  idempotencyKey: string;
  nodeType: string;
  label: string;
  content: string;
  metadata?: Record<string, unknown>;
}

export interface SearchMemoryInput {
  tenantId: string;
  query: string;
  topK?: number;
  filters?: Record<string, unknown>;
}

export interface MemoryGateway {
  upsertMemoryNode(input: UpsertMemoryInput): Promise<{ memoryId: string }>;
  searchMemory(input: SearchMemoryInput): Promise<{ results: Array<Record<string, unknown>> }>;
  traverseMemory(input: { tenantId: string; startNodeId: string; depth?: number }): Promise<{ path: Array<Record<string, unknown>> }>;
  recordDecision(input: { tenantId: string; sessionId: string; agent: string; decisionText: string; confidence?: number }): Promise<void>;
  getStats(input: { tenantId: string }): Promise<{ totalNodes: number; totalEdges: number }>;
}
