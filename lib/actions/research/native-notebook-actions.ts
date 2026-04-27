"use server"

import { db, ensureResearchSchema } from "@/packages/core/db/src";
import { NativeResearchNote, ResearchNotebook, FindingCard, NativeNoteSourceType, WikiSection } from "@/types/research";
import { v4 as uuidv4 } from "uuid";
import { revalidatePath } from "next/cache";

type NativeNoteRow = {
    id: string;
    notebook_id: string;
    title: string;
    content: string;
    source_type: NativeNoteSourceType;
    source_label: string | null;
    source_url: string | null;
    file_name: string | null;
    mime_type: string | null;
    native_metadata: string | null;
    created_at: string;
    updated_at: string;
};

type NotebookRow = {
    id: string;
    name: string;
    description: string | null;
    created_at: string;
    updated_at: string;
};

type FindingRow = {
    id: string;
    notebook_id: string;
    title: string;
    type: string | null;
    source: string | null;
    year: number | null;
    findings: string | null;
    entities: string | null;
    url: string | null;
    vault_type: string | null;
};

type WikiSectionRow = {
    id: string;
    notebook_id: string;
    title: string;
    content: string;
    source_ids: string | null;
    agent_id: string | null;
    synthesis_type: string | null;
    confidence_score: number | null;
    uncertainty_notes: string | null;
    updated_at: string;
};

type EdgeRow = {
    id: string;
    notebook_id: string;
    from_id: string;
    to_id: string;
    role: string;
    confidence: number;
};

function mapNativeNote(row: NativeNoteRow): NativeResearchNote {
    return {
        id: row.id,
        notebookId: row.notebook_id,
        title: row.title,
        content: row.content,
        sourceType: row.source_type,
        sourceLabel: row.source_label || undefined,
        sourceUrl: row.source_url || undefined,
        fileName: row.file_name || undefined,
        mimeType: row.mime_type || undefined,
        nativeMetadata: row.native_metadata ? JSON.parse(row.native_metadata) : undefined,
        createdAt: row.created_at ? new Date(row.created_at) : new Date(),
        updatedAt: row.updated_at ? new Date(row.updated_at) : new Date(),
    };
}


/**
 * Fetch all native research notebooks from the local SQLite database.
 */
export async function listNativeNotebooks() {
    try {
        await ensureResearchSchema(db);
        const start = Date.now();
        
        // 1. Fetch all notebooks first
        const notebookRows = await db.query("SELECT * FROM research_notebooks ORDER BY updated_at DESC") as NotebookRow[];
        if (notebookRows.length === 0) {
            return { success: true, data: [] };
        }

        const notebookIds = notebookRows.map(r => r.id);
        const idPlaceholders = notebookIds.map(() => '?').join(',');

        // 2. Fetch all related data in bulk queries (5 total queries instead of N*4)
        console.log(`[DB] Fetching related data for ${notebookIds.length} notebooks in bulk...`);
        const [allFindings, allNotes, allWikiSections, allEdges] = await Promise.all([
            db.query(`SELECT * FROM research_findings WHERE notebook_id IN (${idPlaceholders})`, notebookIds) as Promise<FindingRow[]>,
            db.query(`SELECT * FROM research_notes WHERE notebook_id IN (${idPlaceholders})`, notebookIds) as Promise<NativeNoteRow[]>,
            db.query(`SELECT * FROM research_wiki_sections WHERE notebook_id IN (${idPlaceholders})`, notebookIds) as Promise<WikiSectionRow[]>,
            db.query(`SELECT * FROM research_kg_edges WHERE notebook_id IN (${idPlaceholders})`, notebookIds) as Promise<EdgeRow[]>
        ]);

        // 3. Group data by notebook_id for efficient lookup
        const findingsByNotebook = new Map<string, FindingRow[]>();
        const notesByNotebook = new Map<string, NativeNoteRow[]>();
        const wikiByNotebook = new Map<string, WikiSectionRow[]>();
        const edgesByNotebook = new Map<string, EdgeRow[]>();

        allFindings.forEach(f => {
            const list = findingsByNotebook.get(f.notebook_id) || [];
            list.push(f);
            findingsByNotebook.set(f.notebook_id, list);
        });
        allNotes.forEach(n => {
            const list = notesByNotebook.get(n.notebook_id) || [];
            list.push(n);
            notesByNotebook.set(n.notebook_id, list);
        });
        allWikiSections.forEach(w => {
            const list = wikiByNotebook.get(w.notebook_id) || [];
            list.push(w);
            wikiByNotebook.set(w.notebook_id, list);
        });
        allEdges.forEach(e => {
            const list = edgesByNotebook.get(e.notebook_id) || [];
            list.push(e);
            edgesByNotebook.set(e.notebook_id, list);
        });

        // 4. Map rows to ResearchNotebook objects
        const notebooks: ResearchNotebook[] = notebookRows.map(row => {
            const findings: FindingCard[] = (findingsByNotebook.get(row.id) || []).map(f => ({
                id: f.id,
                title: f.title,
                type: (f.type as any) || 'publication',
                source: f.source || 'Unknown',
                year: f.year || undefined,
                findings: f.findings || '',
                entities: f.entities ? JSON.parse(f.entities) : [],
                url: f.url === null ? undefined : f.url,
                vault: (f.vault_type as 'personal' | 'foundry') || 'personal',
                relevance: 1
            }));

            const wikiSections = (wikiByNotebook.get(row.id) || []).map(w => ({
                id: w.id,
                title: w.title,
                content: w.content,
                sourceIds: w.source_ids ? JSON.parse(w.source_ids) : [],
                agentId: w.agent_id || undefined,
                sectionType: w.synthesis_type as any,
                confidenceScore: w.confidence_score || undefined,
                uncertaintyNotes: w.uncertainty_notes || undefined,
                updatedAt: w.updated_at ? new Date(w.updated_at) : new Date()
            }));

            const edges = edgesByNotebook.get(row.id) || [];

            return {
                id: row.id,
                name: row.name,
                description: row.description || '',
                findings: findings,
                nativeNotes: (notesByNotebook.get(row.id) || []).map(mapNativeNote),
                wikiSections: wikiSections,
                graphData: {
                    nodes: [],
                    links: edges.map(e => ({
                        id: e.id,
                        source: e.from_id,
                        target: e.to_id,
                        type: e.role,
                        weight: e.confidence
                    }))
                },
                createdAt: row.created_at ? new Date(row.created_at) : new Date()
            } as ResearchNotebook;
        });

        console.log(`[DB] listNativeNotebooks took ${Date.now() - start}ms for ${notebooks.length} items`);
        return { success: true, data: notebooks };
    } catch (error) {
        const message = error instanceof Error ? error.message : "Unknown error";
        console.error("[DB] Failed to list native notebooks:", message);
        return { success: false, error: message };
    }
}

/**
 * Create a new native research notebook.
 */
export async function createNativeNotebook(name: string, description?: string) {
    console.log('[ACTION] createNativeNotebook:', { name, description });
    
    try {
        await ensureResearchSchema(db);
        const id = `col_${uuidv4().substring(0, 8)}`;
        
        console.log('[ACTION] Inserting notebook:', id);
        await db.execute(
            "INSERT INTO research_notebooks (id, name, description) VALUES (?, ?, ?)",
            [id, name, description || null]
        );

        console.log('[ACTION] Notebook created successfully:', id);
        try {
            revalidatePath("/notebook");
        } catch (revalidateError) {
            console.warn("[ACTION] Cache revalidation failed (expected in some environments):", revalidateError);
        }
        
        return { 
            success: true, 
            data: { id, name, description: description || "" } 
        };
    } catch (error: any) {
        console.error('[ACTION] CRITICAL FAILURE in createNativeNotebook:', error);
        return { 
            success: false, 
            error: `Database error: ${error instanceof Error ? error.message : String(error)}` 
        };
    }
}

/**
 * Updates the updated_at timestamp for a notebook.
 */
async function touchNotebook(notebookId: string) {
    await db.execute(
        "UPDATE research_notebooks SET updated_at = (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) WHERE id = ?", 
        [notebookId]
    );
}


/**
 * Add a finding to a native research notebook.
 */
export async function addFindingToNotebook(notebookId: string, finding: FindingCard, vault: 'personal' | 'foundry' = 'personal') {

    const id = finding.id || `fnd_${uuidv4().substring(0, 8)}`;
    
    try {
        await db.execute(
            `INSERT INTO research_findings 
            (id, notebook_id, title, type, source, year, findings, entities, url, vault_type) 
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                id, 
                notebookId, 
                finding.title, 
                finding.type, 
                finding.source || null, 
                finding.year || null, 
                finding.findings || null, 
                JSON.stringify(finding.entities || []),
                finding.url || null,
                vault
            ]
        );
        
        // Update notebook timestamp
        await touchNotebook(notebookId);
        
        try {
            revalidatePath("/research-notebook");
        } catch (e) {
            console.warn("[DB] Revalidate failed:", e);
        }
        return { success: true, data: { ...finding, id, vault } };
    } catch (error) {
        const message = error instanceof Error ? error.message : "Unknown error";
        console.error("[DB] Failed to add finding to native notebook:", message);
        return { success: false, error: message };
    }
}

/**
 * Promotes a finding from the Agent Vault (foundry) to the Personal Vault.
 */
export async function promoteFoundryFinding(notebookId: string, findingId: string) {
    try {
        await db.execute(
            "UPDATE research_findings SET vault_type = 'personal' WHERE id = ? AND notebook_id = ?",
            [findingId, notebookId]
        );
        
        await touchNotebook(notebookId);
        
        revalidatePath("/research-notebook");
        return { success: true };
    } catch (error) {
        const message = error instanceof Error ? error.message : "Unknown error";
        console.error("[DB] Failed to promote finding:", message);
        return { success: false, error: message };
    }
}

export async function createNativeNote(
    notebookId: string,
    note: {
        title: string;
        content: string;
        sourceType: NativeNoteSourceType;
        sourceLabel?: string;
        sourceUrl?: string;
        fileName?: string;
        mimeType?: string;
        nativeMetadata?: Record<string, unknown>;
    }
) {

    const id = `note_${uuidv4().substring(0, 8)}`;

    try {
        await db.execute(
            `INSERT INTO research_notes
            (id, notebook_id, title, content, source_type, source_label, source_url, file_name, mime_type, native_metadata)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                id,
                notebookId,
                note.title,
                note.content,
                note.sourceType,
                note.sourceLabel || null,
                note.sourceUrl || null,
                note.fileName || null,
                note.mimeType || null,
                note.nativeMetadata ? JSON.stringify(note.nativeMetadata) : null,
            ]
        );

        await db.execute(
            "UPDATE research_notebooks SET updated_at = (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) WHERE id = ?",
            [notebookId]
        );

        revalidatePath("/research-notebook");
        return {
            success: true,
            data: {
                id,
                notebookId,
                title: note.title,
                content: note.content,
                sourceType: note.sourceType,
                sourceLabel: note.sourceLabel,
                sourceUrl: note.sourceUrl,
                fileName: note.fileName,
                mimeType: note.mimeType,
                nativeMetadata: note.nativeMetadata,
                createdAt: new Date(),
                updatedAt: new Date(),
            } satisfies NativeResearchNote,
        };
    } catch (error) {
        const message = error instanceof Error ? error.message : "Unknown error";
        console.error("[DB] Failed to create native note:", message);
        return { success: false, error: message };
    }
}

export async function listNativeNotes(notebookId: string) {


    try {
        const rows = await db.query(
            "SELECT * FROM research_notes WHERE notebook_id = ? ORDER BY created_at DESC",
            [notebookId]
        ) as NativeNoteRow[];

        return { success: true, data: rows.map(mapNativeNote) };
    } catch (error) {
        const message = error instanceof Error ? error.message : "Unknown error";
        console.error("[DB] Failed to list native notes:", message);
        return { success: false, error: message };
    }
}

export async function searchNativeNotebookContent(notebookId: string, query: string) {

    const likeQuery = `%${query}%`;

    try {
        const [noteRows, findingRows] = await Promise.all([
            db.query(
                `SELECT * FROM research_notes
                 WHERE notebook_id = ?
                 AND (title LIKE ? OR content LIKE ?)
                 ORDER BY created_at DESC`,
                [notebookId, likeQuery, likeQuery]
            ) as Promise<NativeNoteRow[]>,
            db.query(
                `SELECT * FROM research_findings
                 WHERE notebook_id = ?
                 AND (title LIKE ? OR findings LIKE ?)
                 ORDER BY created_at DESC`,
                [notebookId, likeQuery, likeQuery]
            ) as Promise<FindingRow[]>,
        ]);

        const findings: FindingCard[] = findingRows.map((row) => ({
            id: row.id,
            title: row.title,
            type: (row.type as any) || "publication",
            source: row.source || "Unknown",
            year: row.year || undefined,
            relevance: 1,
            findings: row.findings || "",
            entities: row.entities ? JSON.parse(row.entities) : [],
            url: row.url === null ? undefined : row.url,
        }));

        return {
            success: true,
            data: {
                notes: noteRows.map(mapNativeNote),
                findings,
            },
        };
    } catch (error) {
        const message = error instanceof Error ? error.message : "Unknown error";
        console.error("[DB] Failed to search native notebook content:", message);
        return { success: false, error: message };
    }
}

export async function getNativeNote(noteId: string) {


    try {
        const rows = await db.query(
            "SELECT * FROM research_notes WHERE id = ? LIMIT 1",
            [noteId]
        ) as NativeNoteRow[];

        const row = rows[0];
        if (!row) {
            return { success: false, error: "Note not found" };
        }

        return { success: true, data: mapNativeNote(row) };
    } catch (error) {
        const message = error instanceof Error ? error.message : "Unknown error";
        console.error("[DB] Failed to get native note:", message);
        return { success: false, error: message };
    }
}

export async function removeFindingFromNotebook(notebookId: string, findingId: string) {

    try {
        await db.execute("DELETE FROM research_findings WHERE id = ? AND notebook_id = ?", [findingId, notebookId]);
        await db.execute("UPDATE research_notebooks SET updated_at = (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) WHERE id = ?", [notebookId]);
        revalidatePath("/research-notebook");
        return { success: true };
    } catch (error) {
        const message = error instanceof Error ? error.message : "Unknown error";
        console.error("[DB] Failed to remove finding:", message);
        return { success: false, error: message };
    }
}

export async function removeNativeNote(notebookId: string, noteId: string) {

    try {
        await db.execute("DELETE FROM research_notes WHERE id = ? AND notebook_id = ?", [noteId, notebookId]);
        await db.execute("UPDATE research_notebooks SET updated_at = (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) WHERE id = ?", [notebookId]);
        revalidatePath("/research-notebook");
        return { success: true };
    } catch (error) {
        const message = error instanceof Error ? error.message : "Unknown error";
        console.error("[DB] Failed to remove note:", message);
        return { success: false, error: message };
    }
}
export async function updateNotebookWikiSection(
    notebookId: string,
    section: Partial<WikiSection> & { id?: string }
) {

    const id = section.id || `wiki_${uuidv4().substring(0, 8)}`;
    
    try {
        await db.execute(
            `INSERT INTO research_wiki_sections (
                id, notebook_id, title, content, source_ids, agent_id,
                synthesis_type, confidence_score, uncertainty_notes
            )
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
             ON CONFLICT(id) DO UPDATE SET
             title = excluded.title,
             content = excluded.content,
             source_ids = excluded.source_ids,
             agent_id = excluded.agent_id,
             synthesis_type = excluded.synthesis_type,
             confidence_score = excluded.confidence_score,
             uncertainty_notes = excluded.uncertainty_notes,
             updated_at = (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))`,
            [
                id,
                notebookId,
                section.title || "Untitled Section",
                section.content || "",
                JSON.stringify(section.sourceIds || []),
                section.agentId || null,
                section.sectionType || 'SUMMARY',
                section.confidenceScore || 1.0,
                section.uncertaintyNotes || null
            ]
        );
        
        await db.execute("UPDATE research_notebooks SET updated_at = (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) WHERE id = ?", [notebookId]);
        revalidatePath("/research-notebook");
        return { success: true, data: { ...section, id } };
    } catch (error) {
        const message = error instanceof Error ? error.message : "Unknown error";
        console.error("[DB] Failed to update wiki section:", message);
        return { success: false, error: message };
    }
}

export async function deleteWikiSection(notebookId: string, sectionId: string) {
    // Use the shared database singleton
    const localDb = db;
    try {
        await db.execute("DELETE FROM research_wiki_sections WHERE id = ? AND notebook_id = ?", [sectionId, notebookId]);
        await db.execute("UPDATE research_notebooks SET updated_at = (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) WHERE id = ?", [notebookId]);
        revalidatePath("/research-notebook");
        return { success: true };
    } catch (error) {
        const message = error instanceof Error ? error.message : "Unknown error";
        console.error("[DB] Failed to delete wiki section:", message);
        return { success: false, error: message };
    }
}

export async function createKnowledgeEdge(notebookId: string, fromId: string, toId: string, role: string, confidence: number = 1.0) {
    const id = `edge_${uuidv4().substring(0, 8)}`;
    try {
        await db.execute(
            `INSERT INTO research_kg_edges (id, notebook_id, from_id, to_id, role, confidence)
             VALUES (?, ?, ?, ?, ?, ?)`,
            [id, notebookId, fromId, toId, role, confidence]
        );
        return { success: true, data: { id } };
    } catch (error) {
        const message = error instanceof Error ? error.message : "Unknown error";
        console.error("[DB] Failed to create knowledge edge:", message);
        return { success: false, error: message };
    }
}
