"use server";

import { nexus } from "../agent/nexus-provider";
import { DiscoveryDirector, EvidenceItem } from "../agent/discovery-strategies";
import { translatePicoToSql } from "../evidence-center/pico-to-sql-engine";
import { db } from "../db";

function parseNotebookToolResult(result: string) {
    const parsed = JSON.parse(result);
    return parsed?.data ?? parsed;
}

export async function listNotesAction(notebookId: string) {
    try {
        const result = await nexus.callNotebookTool('list_notes', { notebook_id: notebookId });
        return parseNotebookToolResult(result);
    } catch (e) {
        console.error("Failed to list notes:", e);
        return [];
    }
}

export async function addNoteAction(notebookId: string, title: string, content: string) {
    try {
        const result = await nexus.callNotebookTool('create_note', { 
            notebook_id: notebookId, 
            title, 
            content 
        });
        return { success: true, result };
    } catch (e) {
        console.error("Failed to add note:", e);
        return { success: false, error: e instanceof Error ? e.message : "Failed to add note" };
    }
}

export async function getNotebookAction(notebookId: string) {
    try {
        const result = await nexus.callNotebookTool('get_notebook', { notebook_id: notebookId });
        return parseNotebookToolResult(result);
    } catch (e) {
        console.error("Failed to get notebook:", e);
        return null;
    }
}

export async function initializeStudyNotebookAction(studyId: string, studyTitle: string) {
    try {
        const result = await nexus.callNotebookTool('create_notebook', { 
            name: `Research Notebook - ${studyTitle}`,
            description: `Collaborative research insight for Helix RWE Study ${studyId}`
        });
        
        const notebook = parseNotebookToolResult(result);
        const notebookId = notebook.id;
        
        const artifact = {
            id: notebookId,
            type: "notebook",
            name: "Research Notebook",
            uri: `mcp://open-notebook/notebooks/${notebookId}`,
            source: "agent",
            metadata: { 
                notebook_id: notebookId,
                status: 'provisioned'
            }
        };

        return { success: true, artifact };
    } catch (e) {
        console.error("Failed to initialize study notebook:", e);
        return { success: false, error: e instanceof Error ? e.message : "Initialization failed" };
    }
}

export async function verifyNoteAction(notebookId: string, noteId: string) {
    try {
        await nexus.callNotebookTool('update_note', { 
            notebook_id: notebookId, 
            note_id: noteId,
            metadata: { status: 'finalized', verified_at: new Date().toISOString() }
        });
        return { success: true };
    } catch (e) {
        console.error("Failed to verify note:", e);
        return { success: false };
    }
}

export async function rejectNoteAction(notebookId: string, noteId: string) {
    try {
        await nexus.callNotebookTool('delete_note', { 
            notebook_id: notebookId, 
            note_id: noteId 
        });
        return { success: true };
    } catch (e) {
        console.error("Failed to reject note:", e);
        return { success: false };
    }
}

export async function flagConflictAction(notebookId: string, noteId: string, reason: string) {
    try {
        await nexus.callNotebookTool('update_note', {
            notebook_id: notebookId,
            note_id: noteId,
            metadata: { status: 'conflict', conflict_reason: reason }
        });
        return { success: true };
    } catch (e) {
        return { success: false };
    }
}

/**
 * Semantic Discovery Search: Interfaces with the Protocol Engine's Discovery Module.
 * Fuses local notebook search with external medical evidence discovery.
 */
export async function searchNotebookAction(notebookId: string, query: string, discovery: boolean = false) {
    const director = new DiscoveryDirector();

    try {
        const [localResult, externalFindings] = await Promise.all([
            nexus.callNotebookTool('query_notebook', { 
                notebook_id: notebookId, 
                query,
                limit: 10
            }).catch(e => {
                console.error("Local component search failed:", e);
                return { result: { content: [] } };
            }),
            discovery ? director.discover(nexus, query).catch(e => {
                console.error("External component discovery failed:", e);
                return [];
            }) : Promise.resolve([])
        ]);
        
        const rawContent = (localResult as any)?.result?.content || (localResult as any)?.content;
        let localNotes = [];
        
        if (rawContent?.[0]?.text) {
            try {
                localNotes = JSON.parse(rawContent[0].text);
            } catch (p) {
                console.error("Failed to parse local search results:", p);
            }
        }
        
        let finalExternal = externalFindings as EvidenceItem[];

        if (discovery && finalExternal.length === 0) {
            finalExternal.push({
                id: 'ext-fallback',
                title: 'No external high-confidence matches found',
                description: 'The Evidence Librarian scanned the bio-graph and authoritative registries for your query but found no additional high-confidence signals beyond local awareness at this moment.',
                source: 'Nexus Registry Agent',
                relevance: 1.0,
                type: 'status'
            });
        }

        return { 
            notes: Array.isArray(localNotes) ? localNotes : [], 
            external: finalExternal.length > 15 ? finalExternal.slice(0, 15) : finalExternal
        };

    } catch (e) {
        console.error("Discovery search failure:", e);
        return { notes: [], external: [] };
    }
}

/**
 * PICO Bridge: Exports a Research Note's clinical findings to an executable OMOP Cohort.
 */
export async function exportNoteToCohortAction(notebookId: string, noteId: string) {
    try {
        const result = await nexus.callNotebookTool('get_note', { notebook_id: notebookId, note_id: noteId });
        const note = parseNotebookToolResult(result);
        if (!note) throw new Error("Note not found");
        const pico = note.metadata?.pico_mapping;
        
        if (!pico || (!pico.population && !pico.intervention)) {
            throw new Error("No valid PICO mapping found in note metadata.");
        }

        const sqlResult = await translatePicoToSql(pico, 'OMOP');
        
        return { 
            success: true, 
            sql: sqlResult.sql, 
            explanation: sqlResult.explanation,
            conceptIds: sqlResult.conceptIds 
        };
    } catch (e) {
        console.error("Export to Cohort failed:", e);
        return { success: false, error: e instanceof Error ? e.message : "Export failed" };
    }
}

/**
 * Persists a generated cohort into the OMOP Gold schema.
 */
export async function persistCohortAction(name: string, sql: string, conceptIds: number[]) {
    try {
        await db.execute(`CREATE TABLE IF NOT EXISTS omop_cohort_definition (
            cohort_definition_id INTEGER PRIMARY KEY AUTOINCREMENT,
            cohort_definition_name TEXT,
            cohort_definition_description TEXT,
            definition_syntax TEXT,
            concept_ids_included TEXT,
            created_at DATETIME
        )`);

        await db.execute(
            `INSERT INTO omop_cohort_definition (cohort_definition_name, definition_syntax, concept_ids_included, created_at) VALUES (?, ?, ?, ?)`,
            [name, sql, conceptIds.join(','), new Date().toISOString()]
        );

        return { success: true };
    } catch (e) {
        console.error("Persist cohort failed:", e);
        return { success: false };
    }
}
