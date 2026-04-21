import { db } from "@/lib/db";
import { MemoryFragment, MemoryTier, RetrievalResult } from "@/lib/domain/semantic-types";
import { heartbeatAggregator } from "./heartbeat-aggregator";

/**
 * MemoryService — Cognitive layer for agentic memory.
 * 
 * Orchestrates ShortTerm, Episodic, and LongTerm memory access patterns.
 * High-frequency writes go through HeartbeatAggregator.
 */
export class MemoryService {
    
    /**
     * Records a new memory fragment.
     * Uses HeartbeatAggregator for efficiency.
     */
    public async record(fragment: Omit<MemoryFragment, "id" | "timestamp">) {
        const memory: MemoryFragment = {
            ...fragment,
            id: crypto.randomUUID(),
            timestamp: new Date(),
        };

        // Hand off to batcher
        await heartbeatAggregator.addMemory(memory);
        return memory;
    }

    /**
     * Retrieves memory context based on session or agent.
     */
    public async getRecentContext(agentId: string, limit = 10): Promise<MemoryFragment[]> {
        const rows = await db.query(
            `SELECT * FROM memory_fragments 
             WHERE agent_id = ? 
             ORDER BY timestamp DESC 
             LIMIT ?`,
            [agentId, limit]
        );

        return rows.map(this.mapRowToFragment);
    }

    /**
     * Get Episodic context for a specific session.
     */
    public async getSessionEpisodes(sessionId: string): Promise<MemoryFragment[]> {
        const rows = await db.query(
            `SELECT * FROM memory_fragments 
             WHERE session_id = ? AND tier = 'Episodic'
             ORDER BY timestamp ASC`,
            [sessionId]
        );

        return rows.map(this.mapRowToFragment);
    }

    /**
     * Semantic Search (currently basic SQL LIKE, but prepped for Vector)
     */
    public async searchKnowledge(query: string, tier: MemoryTier = 'LongTerm'): Promise<RetrievalResult[]> {
        // High-fidelity Semantic Vector Search via Unified Brain MCP
        try {
            const { searchMemoryGraph } = require("./tools/unified-brain");
            const brainResults = await searchMemoryGraph.execute({ query, topK: 5 }, {});
            
            if (brainResults && Array.isArray(brainResults)) {
                return brainResults.map((node: any) => ({
                    content: node.content,
                    source: `Unified Brain (${node.type})`,
                    confidence: node.score || 0.9,
                    provenance: `Node ID: ${node.id}`
                }));
            }
        } catch (error) {
            console.warn(`[MEMORY SERVICE] Unified Brain search failed, falling back to SQL: ${error}`);
        }

        // Fallback for keyword matching
        const rows = await db.query(
            `SELECT content, score, timestamp FROM memory_fragments 
             WHERE tier = ? AND content LIKE ?
             ORDER BY score DESC LIMIT 5`,
            [tier, `%${query}%`]
        );

        return rows.map(row => ({
            content: row.content as string,
            source: 'Shared Metadata Store',
            confidence: (row.score as number) || 0.7,
            provenance: `Memory Tier: ${tier}`
        }));
    }

    private mapRowToFragment(row: any): MemoryFragment {
        return {
            id: row.id,
            tier: row.tier as MemoryTier,
            sessionId: row.session_id,
            agentId: row.agent_id,
            content: row.content,
            score: row.score,
            factCheckStatus: row.fact_check_status,
            timestamp: new Date(row.timestamp)
        };
    }
}

export const memoryService = new MemoryService();
