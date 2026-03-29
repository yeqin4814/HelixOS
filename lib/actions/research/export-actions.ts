"use server"

import { createProtocol } from "../protocol";
import { createEvidenceStudy } from "../evidence-actions";
import { logger } from "@/lib/agents/voltagent-config";
import { revalidatePath } from "next/cache";

/**
 * 1-Click Export: Pushes synthesized scientific insights into Protocol Engine.
 */
export async function exportToProtocolEngineAction(notebookId: string, synthesisResult: any) {
    logger.info(`[EXPORT] Exporting synthesis from ${notebookId} to Protocol Engine`);
    try {
        const protocol = await createProtocol({
            name: synthesisResult.title || `Protocol from Research [${notebookId.substring(0, 8)}]`,
            description: synthesisResult.summary || synthesisResult.content || "Imported from Research Notebook",
            status: "draft",
            metadata: {
                source_notebook: notebookId,
                origin: "Research Notebook Synthesis Hub"
            }
        });
        
        revalidatePath('/protocol-engine');
        return { success: true, protocol };
    } catch (error: any) {
        logger.error(`[EXPORT] Protocol Engine export failed: ${error.message}`);
        return { success: false, error: error.message };
    }
}

/**
 * 1-Click Export: Pushes synthesized study parameters into Evidence Center.
 */
export async function exportToEvidenceCenterAction(notebookId: string, synthesisResult: any) {
    logger.info(`[EXPORT] Exporting synthesis from ${notebookId} to Evidence Center`);
    try {
        const study = await createEvidenceStudy({
            title: synthesisResult.title || `Study from Research [${notebookId.substring(0, 8)}]`,
            description: synthesisResult.summary || synthesisResult.content || "Synthesized evidence blueprint",
            status: "drafting",
            metadata: {
                source_notebook: notebookId,
                origin: "Research Notebook Synthesis Hub"
            }
        });
        
        revalidatePath('/evidence-center');
        return { success: true, study };
    } catch (error: any) {
        logger.error(`[EXPORT] Evidence Center export failed: ${error.message}`);
        return { success: false, error: error.message };
    }
}
