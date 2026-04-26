"use server"

import { db } from "@/lib/db";
import { KnowledgeRelationship, SemanticRole } from "@/types/research-kg";
import { v4 as uuidv4 } from "uuid";
import { revalidatePath } from "next/cache";

interface KGEdgeRow {
    id: string;
    notebook_id: string;
    from_id: string;
    to_id: string;
    role: string;
    context_snippet: string | null;
    confidence: number;
    created_at: string;
}

/**
 * Ensure the research_kg_edges table exists.
 * Uses CREATE TABLE IF NOT EXISTS for idempotency.
 */
async function ensureKGTable() {
    try {
        await db.execute(`
            CREATE TABLE IF NOT EXISTS research_kg_edges (
                id TEXT PRIMARY KEY,
                notebook_id TEXT NOT NULL,
                from_id TEXT NOT NULL,
                to_id TEXT NOT NULL,
                role TEXT NOT NULL,
                context_snippet TEXT,
                confidence REAL DEFAULT 0.5,
                created_at TEXT DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
                FOREIGN KEY (notebook_id) REFERENCES research_notebooks(id) ON DELETE CASCADE
            )
        `);
    } catch (e) {
        // Table already exists — safe to ignore
    }
}

/**
 * Persist a single KG semantic edge to SQLite.
 * Deduplicates by (notebook_id, from_id, to_id, role) — 
 * same pair can't have duplicate roles.
 */
export async function persistKGEdge(
    notebookId: string,
    edge: KnowledgeRelationship
) {
    await ensureKGTable();

    const id = edge.id || `kge_${uuidv4().substring(0, 8)}`;

    try {
        // Check for existing edge with same (from, to, role) to avoid duplicates
        const existing = await db.query(
            `SELECT id FROM research_kg_edges 
             WHERE notebook_id = ? AND from_id = ? AND to_id = ? AND role = ?`,
            [notebookId, edge.fromId, edge.toId, edge.role]
        ) as { id: string }[];

        if (existing.length > 0) {
            // Update confidence and context if the relationship already exists
            await db.execute(
                `UPDATE research_kg_edges 
                 SET confidence = ?, context_snippet = ?
                 WHERE id = ?`,
                [edge.confidence, edge.contextSnippet || null, existing[0].id]
            );
            return { success: true, id: existing[0].id, updated: true };
        }

        await db.execute(
            `INSERT INTO research_kg_edges (id, notebook_id, from_id, to_id, role, context_snippet, confidence)
             VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [id, notebookId, edge.fromId, edge.toId, edge.role, edge.contextSnippet || null, edge.confidence]
        );

        return { success: true, id, updated: false };
    } catch (error) {
        const message = error instanceof Error ? error.message : "Unknown error";
        console.error("[KG-DB] Failed to persist KG edge:", message);
        return { success: false, error: message };
    }
}

/**
 * Persist multiple KG edges in batch (after extraction completes).
 * Much more efficient than individual persists.
 */
export async function persistKGEdgesBatch(
    notebookId: string,
    edges: KnowledgeRelationship[]
) {
    await ensureKGTable();

    let persisted = 0;
    let skipped = 0;

    try {
        for (const edge of edges) {
            const result = await persistKGEdge(notebookId, edge);
            if (result.success) {
                persisted++;
            } else {
                skipped++;
            }
        }

        return { success: true, persisted, skipped };
    } catch (error) {
        const message = error instanceof Error ? error.message : "Unknown error";
        console.error("[KG-DB] Batch persist failed:", message);
        return { success: false, error: message, persisted, skipped };
    }
}

/**
 * Load all KG semantic edges for a notebook.
 * Returns KnowledgeRelationship[] ready for React Context hydration.
 */
export async function loadKGEdges(
    notebookId: string
): Promise<{ success: boolean; data?: KnowledgeRelationship[]; error?: string }> {
    await ensureKGTable();

    try {
        const rows = await db.query(
            `SELECT id, from_id, to_id, role, context_snippet, confidence, created_at
             FROM research_kg_edges 
             WHERE notebook_id = ?
             ORDER BY created_at DESC`,
            [notebookId]
        ) as any as KGEdgeRow[];

        const edges: KnowledgeRelationship[] = rows.map(row => ({
            id: row.id,
            fromId: row.from_id,
            toId: row.to_id,
            role: row.role as SemanticRole,
            contextSnippet: row.context_snippet || undefined,
            confidence: row.confidence
        }));

        return { success: true, data: edges };
    } catch (error) {
        const message = error instanceof Error ? error.message : "Unknown error";
        console.error("[KG-DB] Failed to load KG edges:", message);
        return { success: false, error: message };
    }
}

/**
 * Remove a specific KG edge.
 */
export async function removeKGEdge(
    notebookId: string,
    edgeId: string
) {
    await ensureKGTable();

    try {
        await db.execute(
            `DELETE FROM research_kg_edges WHERE id = ? AND notebook_id = ?`,
            [edgeId, notebookId]
        );
        return { success: true };
    } catch (error) {
        const message = error instanceof Error ? error.message : "Unknown error";
        console.error("[KG-DB] Failed to remove KG edge:", message);
        return { success: false, error: message };
    }
}

/**
 * Remove all KG edges referencing a specific finding (when finding is unpinned).
 */
export async function removeKGEdgesForFinding(
    notebookId: string,
    findingId: string
) {
    await ensureKGTable();

    try {
        await db.execute(
            `DELETE FROM research_kg_edges 
             WHERE notebook_id = ? AND (from_id = ? OR to_id = ?)`,
            [notebookId, findingId, findingId]
        );
        return { success: true };
    } catch (error) {
        const message = error instanceof Error ? error.message : "Unknown error";
        console.error("[KG-DB] Failed to remove KG edges for finding:", message);
        return { success: false, error: message };
    }
}

/**
 * Clear all KG edges for a notebook (full reset).
 */
export async function clearKGEdges(notebookId: string) {
    await ensureKGTable();

    try {
        await db.execute(
            `DELETE FROM research_kg_edges WHERE notebook_id = ?`,
            [notebookId]
        );
        revalidatePath("/research-notebook");
        return { success: true };
    } catch (error) {
        const message = error instanceof Error ? error.message : "Unknown error";
        console.error("[KG-DB] Failed to clear KG edges:", message);
        return { success: false, error: message };
    }
}
