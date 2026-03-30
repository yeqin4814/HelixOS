"use server"

import { LocalDB } from "@/lib/db/local";
import { ResearchCollection, FindingCard } from "@/types/research";
import { v4 as uuidv4 } from "uuid";
import { revalidatePath } from "next/cache";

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
