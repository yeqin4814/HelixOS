import { MemoryFragment, MemoryTier, RetrievalResult } from "@/lib/domain/semantic-types";
/**
 * MemoryService — Cognitive layer for agentic memory.
 *
 * Orchestrates ShortTerm, Episodic, and LongTerm memory access patterns.
 * High-frequency writes go through HeartbeatAggregator.
 */
export declare class MemoryService {
    /**
     * Records a new memory fragment.
     * Uses HeartbeatAggregator for efficiency.
     */
    record(fragment: Omit<MemoryFragment, "id" | "timestamp">): Promise<MemoryFragment>;
    /**
     * Retrieves memory context based on session or agent.
     */
    getRecentContext(agentId: string, limit?: number): Promise<MemoryFragment[]>;
    /**
     * Get Episodic context for a specific session.
     */
    getSessionEpisodes(sessionId: string): Promise<MemoryFragment[]>;
    /**
     * Semantic Search (currently basic SQL LIKE, but prepped for Vector)
     */
    searchKnowledge(query: string, tier?: MemoryTier): Promise<RetrievalResult[]>;
    private mapRowToFragment;
}
export declare const memoryService: MemoryService;
//# sourceMappingURL=memory-service.d.ts.map