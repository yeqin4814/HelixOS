"use server"

import { db } from "@/lib/db"
import { listNotes, getNote } from "./notebook-actions"
import { analyzeNoteIntelligence } from "./notebook-intelligence"
import { v4 as uuidv4 } from "uuid"

/**
 * Re-indexes the Research Notebook Knowledge Graph by analyzing connections between all notes.
 * This is a local process using Blackwell for semantic relationship discovery.
 */
export async function reindexNotebookGraph() {
    const notes = await listNotes()
    console.log(`[NOTEBOOK-KG] Re-indexing graph for ${notes.length} notes...`)

    // Ensure table exists
    await db.execute(`
        CREATE TABLE IF NOT EXISTS notebook_kg_edges (
            id TEXT PRIMARY KEY,
            from_filename TEXT NOT NULL,
            to_filename TEXT NOT NULL,
            type TEXT NOT NULL,
            confidence REAL DEFAULT 0.5,
            metadata TEXT,
            created_at TEXT DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
        )
    `)

    // Clear old edges for notebook
    await db.execute(`DELETE FROM notebook_kg_edges`)

    const edges: any[] = []

    for (let i = 0; i < notes.length; i++) {
        const noteA = await getNote(notes[i].filename)
        
        // 1. Manual Wikilinks [[link]]
        const wikiLinks = noteA.content.match(/\[\[([^\]]+)\]\]/g)
        if (wikiLinks) {
            for (const link of wikiLinks) {
                const targetTitle = link.replace('[[', '').replace(']]', '')
                const targetNote = notes.find(n => n.title.toLowerCase() === targetTitle.toLowerCase())
                if (targetNote) {
                    edges.push({
                        from: notes[i].filename,
                        to: targetNote.filename,
                        type: 'WIKILINK',
                        confidence: 1.0
                    })
                }
            }
        }

        // 2. Omega Typed Relationships from Intelligence
        if (noteA.metadata.relationships) {
            for (const rel of noteA.metadata.relationships) {
                const targetNote = notes.find(n => n.title.toLowerCase() === rel.target.toLowerCase())
                if (targetNote) {
                    edges.push({
                        from: notes[i].filename,
                        to: targetNote.filename,
                        type: rel.type.toUpperCase(), // EXTENDS, CONTRADICTS, etc.
                        confidence: 0.9
                    })
                }
            }
        }

        // 3. Keyword Overlap (Latent)
        for (let j = i + 1; j < notes.length; j++) {
            const noteB = await getNote(notes[j].filename)
            const overlap = (noteA.metadata.keywords || []).filter((k: string) => (noteB.metadata.keywords || []).includes(k))
            
            if (overlap.length >= 3) {
                edges.push({
                    from: notes[i].filename,
                    to: notes[j].filename,
                    type: 'SEMANTIC_OVERLAP',
                    confidence: 0.6,
                    metadata: JSON.stringify({ commonKeywords: overlap })
                })
            }
        }
    }

    // Persist edges
    for (const edge of edges) {
        await db.execute(
            `INSERT INTO notebook_kg_edges (id, from_filename, to_filename, type, confidence, metadata)
             VALUES (?, ?, ?, ?, ?, ?)`,
            [uuidv4(), edge.from, edge.to, edge.type, edge.confidence, edge.metadata || null]
        )
    }

    return { success: true, edgeCount: edges.length }
}

/**
 * Loads the graph data in a format ready for D3 or Force-Directed Visualization.
 */
export async function loadNotebookGraph() {
    try {
        // Ensure table exists before querying
        await db.execute(`
            CREATE TABLE IF NOT EXISTS notebook_kg_edges (
                id TEXT PRIMARY KEY,
                from_filename TEXT NOT NULL,
                to_filename TEXT NOT NULL,
                type TEXT NOT NULL,
                confidence REAL DEFAULT 0.5,
                metadata TEXT,
                created_at TEXT DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
            )
        `)

        const notes = await listNotes()
        const edges = await db.query(`SELECT * FROM notebook_kg_edges`) as any[]

        const nodes = notes.map(n => ({
            id: n.filename,
            title: n.title,
            group: (n.metadata as any)?.type || 'note',
            val: 1 + ((n.metadata as any)?.trustScore || 0) * 5
        }))

        const links = edges.map(e => ({
            source: e.from_filename,
            target: e.to_filename,
            type: e.type,
            confidence: e.confidence
        }))

        return { nodes, links }
    } catch (error) {
        console.error("[NOTEBOOK-KG] Failed to load graph:", error)
        return { nodes: [], links: [] }
    }
}
