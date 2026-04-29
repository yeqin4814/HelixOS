"use server"

import { notebookService } from "@/lib/services/research/notebook-service";
import { 
    NativeResearchNote, 
    ResearchNotebook, 
    FindingCard, 
    WikiSection,
    GraphEdge
} from "@helix/core-domain";
import { revalidatePath } from "next/cache";

/**
 * Fetch all native research notebooks.
 */
export async function listNativeNotebooks() {
    try {
        const notebooks = await notebookService.listNotebooks();
        return { success: true, data: notebooks };
    } catch (error) {
        const message = error instanceof Error ? error.message : "Unknown error";
        console.error("[ACTION] Failed to list native notebooks:", message);
        return { success: false, error: message };
    }
}

/**
 * Create a new native research notebook.
 */
export async function createNativeNotebook(name: string, description?: string) {
    try {
        const notebook = await notebookService.createNotebook(name, description);
        revalidatePath("/notebook");
        return { success: true, data: notebook };
    } catch (error: any) {
        console.error('[ACTION] Failed to create native notebook:', error);
        return { 
            success: false, 
            error: error instanceof Error ? error.message : String(error)
        };
    }
}

/**
 * Add a finding to a native research notebook.
 */
export async function addFindingToNotebook(notebookId: string, finding: FindingCard, vault: 'personal' | 'foundry' = 'personal') {
    try {
        const savedFinding = await notebookService.addFinding(notebookId, finding, vault);
        revalidatePath("/research-notebook");
        return { success: true, data: savedFinding };
    } catch (error) {
        const message = error instanceof Error ? error.message : "Unknown error";
        console.error("[ACTION] Failed to add finding:", message);
        return { success: false, error: message };
    }
}

/**
 * Promotes a finding from the Agent Vault (foundry) to the Personal Vault.
 */
export async function promoteFoundryFinding(notebookId: string, findingId: string) {
    try {
        await notebookService.promoteFinding(notebookId, findingId);
        revalidatePath("/research-notebook");
        return { success: true };
    } catch (error) {
        const message = error instanceof Error ? error.message : "Unknown error";
        console.error("[ACTION] Failed to promote finding:", message);
        return { success: false, error: message };
    }
}

/**
 * Create a new native research note.
 */
export async function createNativeNote(
    notebookId: string,
    note: Partial<NativeResearchNote>
) {
    try {
        const createdNote = await notebookService.addNote(notebookId, note);
        revalidatePath("/research-notebook");
        return { success: true, data: createdNote };
    } catch (error) {
        const message = error instanceof Error ? error.message : "Unknown error";
        console.error("[ACTION] Failed to create native note:", message);
        return { success: false, error: message };
    }
}

/**
 * List all notes in a notebook.
 */
export async function listNativeNotes(notebookId: string) {
    try {
        const notebook = await notebookService.getNotebook(notebookId);
        return { success: true, data: notebook?.nativeNotes || [] };
    } catch (error) {
        const message = error instanceof Error ? error.message : "Unknown error";
        console.error("[ACTION] Failed to list notes:", message);
        return { success: false, error: message };
    }
}

/**
 * Search content within a notebook.
 */
export async function searchNativeNotebookContent(notebookId: string, query: string) {
    try {
        const results = await notebookService.searchContent(notebookId, query);
        return { success: true, data: results };
    } catch (error) {
        const message = error instanceof Error ? error.message : "Unknown error";
        console.error("[ACTION] Failed to search notebook content:", message);
        return { success: false, error: message };
    }
}

/**
 * Get a specific note by ID.
 */
export async function getNativeNote(noteId: string) {
    try {
        const note = await notebookService.getNote(noteId);
        if (!note) return { success: false, error: "Note not found" };
        return { success: true, data: note };
    } catch (error) {
        const message = error instanceof Error ? error.message : "Unknown error";
        console.error("[ACTION] Failed to get native note:", message);
        return { success: false, error: message };
    }
}

/**
 * Remove a finding from a notebook.
 */
export async function removeFindingFromNotebook(notebookId: string, findingId: string) {
    try {
        await notebookService.removeFinding(notebookId, findingId);
        revalidatePath("/research-notebook");
        return { success: true };
    } catch (error) {
        const message = error instanceof Error ? error.message : "Unknown error";
        console.error("[ACTION] Failed to remove finding:", message);
        return { success: false, error: message };
    }
}

/**
 * Remove a note from a notebook.
 */
export async function removeNativeNote(notebookId: string, noteId: string) {
    try {
        await notebookService.removeNote(notebookId, noteId);
        revalidatePath("/research-notebook");
        return { success: true };
    } catch (error) {
        const message = error instanceof Error ? error.message : "Unknown error";
        console.error("[ACTION] Failed to remove note:", message);
        return { success: false, error: message };
    }
}

/**
 * Update or create a wiki section in a notebook.
 */
export async function updateNotebookWikiSection(
    notebookId: string,
    section: Partial<WikiSection> & { id?: string }
) {
    try {
        const updated = await notebookService.updateWikiSection(notebookId, section);
        revalidatePath("/research-notebook");
        return { success: true, data: updated };
    } catch (error) {
        const message = error instanceof Error ? error.message : "Unknown error";
        console.error("[ACTION] Failed to update wiki section:", message);
        return { success: false, error: message };
    }
}

/**
 * Delete a wiki section.
 */
export async function deleteWikiSection(notebookId: string, sectionId: string) {
    try {
        await notebookService.deleteWikiSection(notebookId, sectionId);
        revalidatePath("/research-notebook");
        return { success: true };
    } catch (error) {
        const message = error instanceof Error ? error.message : "Unknown error";
        console.error("[ACTION] Failed to delete wiki section:", message);
        return { success: false, error: message };
    }
}

/**
 * Create a relationship edge between two nodes in the knowledge graph.
 */
export async function createKnowledgeEdge(notebookId: string, fromId: string, toId: string, role: string, confidence: number = 1.0) {
    try {
        const edge: Partial<GraphEdge> = {
            source: fromId,
            target: toId,
            type: role as any,
            weight: confidence
        };
        await notebookService.createKnowledgeEdge(notebookId, edge);
        return { success: true };
    } catch (error) {
        const message = error instanceof Error ? error.message : "Unknown error";
        console.error("[ACTION] Failed to create knowledge edge:", message);
        return { success: false, error: message };
    }
}
