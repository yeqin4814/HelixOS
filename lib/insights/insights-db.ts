import { db } from "@/lib/db";
import { InsightResult, InsightMetric } from "@/lib/data/insights-results";
import { localVectorStore } from "@/lib/vectors/memory-store";
import { EmbeddingBroker } from "@/lib/vectors/embeddings";
import { logger } from "@/packages/core/agents/src/voltagent-config";


export async function getInsightsResultsFromDB(): Promise<InsightResult[]> {
    const rows = await db.query("SELECT * FROM insight_results ORDER BY updated_at DESC");
    return rows.map(row => ({
        id: row.id as string,
        stencilId: row.stencil_id as string,
        title: row.title as string,
        status: row.status as any,
        headline: row.headline as string,
        summary: row.summary as string,
        domain: row.domain as string || "Generic",
        confidence: row.confidence as number || 0.5,
        impact: row.impact as "High" | "Medium" | "Low" || "Medium",
        metrics: JSON.parse(row.metrics as string || "[]") as InsightMetric[],
        nextActions: JSON.parse(row.next_actions as string || "[]") as string[],
        updatedAt: row.updated_at as string,
    }));
}

export async function saveInsightResultToDB(result: Partial<InsightResult> & { stencilId: string }): Promise<InsightResult> {
    const id = result.id || `RES-${Date.now()}`;
    const now = new Date().toISOString();
    
    const saved: InsightResult = {
        id,
        stencilId: result.stencilId,
        title: result.title || "Untitled Insight",
        status: result.status || "active",
        headline: result.headline || "Analysis in progress",
        summary: result.summary || "Pending synthesis",
        domain: result.domain || "Generic",
        confidence: result.confidence || 0.5,
        impact: result.impact || "Medium",
        metrics: result.metrics || [],
        nextActions: result.nextActions || [],
        updatedAt: now,
    };

    await db.execute(`
        INSERT INTO insight_results (
            id, stencil_id, title, status, headline, summary, metrics, next_actions, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(id) DO UPDATE SET
            stencil_id = excluded.stencil_id,
            title = excluded.title,
            status = excluded.status,
            headline = excluded.headline,
            summary = excluded.summary,
            metrics = excluded.metrics,
            next_actions = excluded.next_actions,
            updated_at = excluded.updated_at
    `, [
        saved.id, saved.stencilId, saved.title, saved.status, saved.headline, saved.summary,
        JSON.stringify(saved.metrics), JSON.stringify(saved.nextActions), now, now
    ]);

    // Vector Indexing for semantic RAG search
    try {
        const textToIndex = `${saved.title} ${saved.headline} ${saved.summary}`;
        const vector = await EmbeddingBroker.generate(textToIndex);
        await localVectorStore.upsert([{
            id: saved.id,
            vector,
            metadata: { stencilId: saved.stencilId, title: saved.title },
            content: textToIndex
        }]);
        logger.info(`[VECTOR DB] Indexed insight ${saved.id} for semantic search`);
    } catch (ve) {
        logger.error(`[VECTOR DB] Failed to index insight ${saved.id}: ${ve}`);
    }

    return saved;

}
