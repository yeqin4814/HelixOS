"use server"

import { LocalDB } from "@/lib/db/local";
import { NativeResearchNote, ResearchCollection, FindingCard, NativeNoteSourceType } from "@/types/research";
import { v4 as uuidv4 } from "uuid";
import { revalidatePath } from "next/cache";

type NativeNoteRow = {
    id: string;
    collection_id: string;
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

function mapNativeNote(row: NativeNoteRow): NativeResearchNote {
    return {
        id: row.id,
        collectionId: row.collection_id,
        title: row.title,
        content: row.content,
        sourceType: row.source_type,
        sourceLabel: row.source_label || undefined,
        sourceUrl: row.source_url || undefined,
        fileName: row.file_name || undefined,
        mimeType: row.mime_type || undefined,
        nativeMetadata: row.native_metadata ? JSON.parse(row.native_metadata) : undefined,
        createdAt: new Date(row.created_at),
        updatedAt: new Date(row.updated_at),
    };
}

/**
 * Fetch all native research collections from the local SQLite database.
 */
export async function listNativeCollections() {
    const db = new LocalDB();
    try {
        const rows = await db.query("SELECT * FROM research_collections ORDER BY updated_at DESC") as any[];
        
        const collections: ResearchCollection[] = await Promise.all(rows.map(async (row) => {
            const findingRows = await db.query("SELECT * FROM research_findings WHERE collection_id = ?", [row.id]) as any[];
            
            const findings: FindingCard[] = findingRows.map(f => ({
                id: f.id,
                title: f.title,
                type: f.type || 'publication',
                source: f.source || 'Unknown',
                year: f.year,
                findings: f.findings || '',
                entities: f.entities ? JSON.parse(f.entities) : [],
                url: f.url,
                relevance: 1 // Default relevance for manual collections
            }));

            return {
                id: row.id,
                name: row.name,
                description: row.description,
                createdAt: new Date(row.created_at),
                updatedAt: new Date(row.updated_at),
                findings: findings,
                nativeMetadata: row.native_metadata ? JSON.parse(row.native_metadata) : {}
            } as unknown as ResearchCollection; 
        }));
        
        return { success: true, data: collections };
    } catch (error: any) {
        console.error("[DB] Failed to list native collections:", error);
        return { success: false, error: error.message };
    }
}

/**
 * Create a new native research collection.
 */
export async function createNativeCollection(name: string, description?: string) {
    const db = new LocalDB();
    const id = `col_${uuidv4().substring(0, 8)}`;
    
    try {
        await db.execute(
            "INSERT INTO research_collections (id, name, description) VALUES (?, ?, ?)",
            [id, name, description || null]
        );
        
        revalidatePath("/research-notebook");
        return { success: true, data: { id, name, description, findings: [], createdAt: new Date() } };
    } catch (error: any) {
        console.error("[DB] Failed to create native collection:", error);
        return { success: false, error: error.message };
    }
}

/**
 * Add a finding to a native research collection.
 */
export async function addFindingToNativeCollection(collectionId: string, finding: FindingCard) {
    const db = new LocalDB();
    const id = finding.id || `fnd_${uuidv4().substring(0, 8)}`;
    
    try {
        await db.execute(
            `INSERT INTO research_findings 
            (id, collection_id, title, type, source, year, findings, entities, url) 
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                id, 
                collectionId, 
                finding.title, 
                finding.type, 
                finding.source || null, 
                finding.year || null, 
                finding.findings || null, 
                JSON.stringify(finding.entities || []),
                finding.url || null
            ]
        );
        
        // Update collection timestamp
        await db.execute("UPDATE research_collections SET updated_at = (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) WHERE id = ?", [collectionId]);
        
        revalidatePath("/research-notebook");
        return { success: true, data: { ...finding, id } };
    } catch (error: any) {
        console.error("[DB] Failed to add finding to native collection:", error);
        return { success: false, error: error.message };
    }
}

export async function createNativeNote(
    collectionId: string,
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
    const db = new LocalDB();
    const id = `note_${uuidv4().substring(0, 8)}`;

    try {
        await db.execute(
            `INSERT INTO research_notes
            (id, collection_id, title, content, source_type, source_label, source_url, file_name, mime_type, native_metadata)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                id,
                collectionId,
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
            "UPDATE research_collections SET updated_at = (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) WHERE id = ?",
            [collectionId]
        );

        revalidatePath("/research-notebook");
        return {
            success: true,
            data: {
                id,
                collectionId,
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
    } catch (error: any) {
        console.error("[DB] Failed to create native note:", error);
        return { success: false, error: error.message };
    }
}

export async function listNativeNotes(collectionId: string) {
    const db = new LocalDB();

    try {
        const rows = await db.query(
            "SELECT * FROM research_notes WHERE collection_id = ? ORDER BY created_at DESC",
            [collectionId]
        ) as NativeNoteRow[];

        return { success: true, data: rows.map(mapNativeNote) };
    } catch (error: any) {
        console.error("[DB] Failed to list native notes:", error);
        return { success: false, error: error.message };
    }
}

export async function searchNativeCollectionContent(collectionId: string, query: string) {
    const db = new LocalDB();
    const likeQuery = `%${query}%`;

    try {
        const [noteRows, findingRows] = await Promise.all([
            db.query(
                `SELECT * FROM research_notes
                 WHERE collection_id = ?
                 AND (title LIKE ? OR content LIKE ?)
                 ORDER BY created_at DESC`,
                [collectionId, likeQuery, likeQuery]
            ) as Promise<NativeNoteRow[]>,
            db.query(
                `SELECT * FROM research_findings
                 WHERE collection_id = ?
                 AND (title LIKE ? OR findings LIKE ?)
                 ORDER BY created_at DESC`,
                [collectionId, likeQuery, likeQuery]
            ) as Promise<any[]>,
        ]);

        const findings: FindingCard[] = findingRows.map((row) => ({
            id: row.id,
            title: row.title,
            type: row.type || "publication",
            source: row.source || "Unknown",
            year: row.year || undefined,
            relevance: 1,
            findings: row.findings || "",
            entities: row.entities ? JSON.parse(row.entities) : [],
            url: row.url || undefined,
        }));

        return {
            success: true,
            data: {
                notes: noteRows.map(mapNativeNote),
                findings,
            },
        };
    } catch (error: any) {
        console.error("[DB] Failed to search native collection content:", error);
        return { success: false, error: error.message };
    }
}

export async function getNativeNote(noteId: string) {
    const db = new LocalDB();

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
    } catch (error: any) {
        console.error("[DB] Failed to get native note:", error);
        return { success: false, error: error.message };
    }
}
