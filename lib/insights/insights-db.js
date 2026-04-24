import { db } from "@/lib/db";
import { localVectorStore } from "@/lib/vectors/memory-store";
import { EmbeddingBroker } from "@/lib/vectors/embeddings";
import { logger } from "@/packages/core/agents/src/voltagent-config";
export async function getInsightsResultsFromDB() {
    const rows = await db.query("SELECT * FROM insight_results ORDER BY updated_at DESC");
    return rows.map(row => ({
        id: row.id,
        stencilId: row.stencil_id,
        title: row.title,
        status: row.status,
        headline: row.headline,
        summary: row.summary,
        domain: row.domain || "Generic",
        confidence: row.confidence || 0.5,
        impact: row.impact || "Medium",
        metrics: JSON.parse(row.metrics || "[]"),
        nextActions: JSON.parse(row.next_actions || "[]"),
        updatedAt: row.updated_at,
    }));
}
export async function saveInsightResultToDB(result) {
    const id = result.id || `RES-${Date.now()}`;
    const now = new Date().toISOString();
    const saved = {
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
    }
    catch (ve) {
        logger.error(`[VECTOR DB] Failed to index insight ${saved.id}: ${ve}`);
    }
    return saved;
}
//# sourceMappingURL=insights-db.js.map