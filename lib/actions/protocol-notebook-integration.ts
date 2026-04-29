"use server"

import { notebookService } from "@/lib/services/research/notebook-service";
import { ProtocolOrchestrator } from "@/packages/core/agents/src/protocol-engine/orchestrator";

/**
 * Imports synthesis data from a research notebook and initializes a protocol.
 */
export async function createProtocolFromNotebook(notebookId: string, title: string) {
    console.log(`[INTELLIGENCE] Creating protocol from notebook: ${notebookId}`);
    
    try {
        // 1. Fetch wiki sections (synthesis results)
        const notebook = await notebookService.getNotebook(notebookId);
        const sections = notebook?.wikiSections || [];
        
        if (sections.length === 0) {
            throw new Error("Notebook has no synthesized wiki sections. Please run 'Synthesize' in the Research Notebook first.");
        }

        // 2. Concatenate sections into a single "draft concept"
        const conceptText = sections.map(s => `## ${s.title}\n${s.content}`).join('\n\n');

        // 3. Initialize the Orchestrator
        const orchestrator = new ProtocolOrchestrator();
        
        // 4. Run the process
        // We only run the first few stages (Planning/Decomposition) to get the initial PICO
        const result = await orchestrator.process({
            draft: conceptText,
            threadId: `nb-import-${Date.now()}`
        });

        return {
            success: true,
            data: {
                title: `Protocol: ${title}`,
                description: conceptText.substring(0, 500) + "...",
                pico: result.pico,
                tasks: result.tasks,
                status: 'planning',
                groundingLinks: sections.map(s => `notebook://${notebookId}/section/${s.id}`)
            }
        };

    } catch (error: any) {
        console.error("[IMPORT ERROR]", error);
        return {
            success: false,
            error: error.message
        };
    }
}

/**
 * Lists available notebooks with their synthesis status.
 */
export async function listAvailableNotebooks() {
    const { listNativeNotebooks } = await import("./research/native-notebook-actions");
    const result = await listNativeNotebooks();
    return result;
}
