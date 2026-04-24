/**
 * MemoryConsolidationEngine — The "Distillation" layer.
 *
 * Takes high-frequency 'Episodic' memories (logs, event streams)
 * and distills them into durable 'LongTerm' semantic facts.
 */
export declare class MemoryConsolidationEngine {
    /**
     * Consolidates session episodes into long-term knowledge.
     */
    consolidateSession(sessionId: string): Promise<number>;
}
export declare const memoryConsolidationEngine: MemoryConsolidationEngine;
//# sourceMappingURL=consolidation-engine.d.ts.map