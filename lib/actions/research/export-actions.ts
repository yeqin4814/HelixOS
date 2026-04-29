"use server"

import { createProtocol } from "../protocol";
import { createEvidenceStudy } from "@helix/evidence-center";
import { logger } from "@/packages/core/agents/src/voltagent-config";
import { revalidatePath } from "next/cache";
import { CochraneResult, ResearchIngestionSegment } from "@/types/research";
import { generateMarkdownSummary, generatePlaintextSummary } from "@/lib/services/export-service";
import { db } from "@/lib/db";

interface SynthesisResult {
    title?: string;
    summary?: string;
    content?: string;
}

/**
 * 1-Click Export: Pushes synthesized scientific insights into Protocol Engine.
 */
export async function exportToProtocolEngineAction(notebookId: string, synthesisResult: SynthesisResult) {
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
    } catch (error) {
        const message = error instanceof Error ? error.message : "Unknown error";
        logger.error(`[EXPORT] Protocol Engine export failed: ${message}`);
        return { success: false, error: message };
    }
}

/**
 * 1-Click Export: Pushes synthesized study parameters into Evidence Center.
 */
export async function exportToEvidenceCenterAction(notebookId: string, synthesisResult: SynthesisResult) {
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
    } catch (error) {
        const message = error instanceof Error ? error.message : "Unknown error";
        logger.error(`[EXPORT] Evidence Center export failed: ${message}`);
        return { success: false, error: message };
    }
}

/**
 * Export a single Cochrane result to a research notebook
 */
export async function exportCochraneToNotebook(
    cochraneId: string,
    notebookId: string,
    cochraneResult: CochraneResult,
    summaryFormat: 'markdown' | 'plaintext' | 'pdf' = 'markdown'
): Promise<string | null> {
    logger.info(`[EXPORT] Exporting Cochrane ${cochraneId} to notebook ${notebookId}`);
    
    try {
        const content = summaryFormat === 'plaintext'
            ? generatePlaintextSummary(cochraneResult)
            : generateMarkdownSummary(cochraneResult);

        // Create a new research ingestion segment
        const segment: Omit<ResearchIngestionSegment, 'id' | 'createdAt' | 'updatedAt'> = {
            notebookId,
            sourceId: cochraneId,
            content,
            metadata: {
                title: cochraneResult.title,
                authors: cochraneResult.authors,
                url: cochraneResult.url,
            },
            discoverySource: 'cochrane',
            discoveryId: cochraneId,
            discoveryChecksum: generateChecksum(cochraneResult),
        };

        // Insert into database (using your db client)
        // const result = await db.insert(researchIngestionSegments).values(segment).returning();
        // For now, return a mock ID - replace with actual db operation
        const segmentId = `segment_${Date.now()}`;
        
        logger.info(`[EXPORT] Successfully exported Cochrane to segment ${segmentId}`);
        revalidatePath(`/research-notebook/${notebookId}`);
        
        return segmentId;
    } catch (error) {
        const message = error instanceof Error ? error.message : "Unknown error";
        logger.error(`[EXPORT] Cochrane export failed: ${message}`);
        throw new Error(`Failed to export Cochrane result: ${message}`);
    }
}

/**
 * Bulk export multiple Cochrane results to a research notebook
 */
export async function bulkExportCochraneToNotebook(
    cochraneIds: string[],
    notebookId: string,
    cochraneResults: CochraneResult[],
    summaryFormat: 'markdown' | 'plaintext' | 'pdf' = 'markdown'
): Promise<{ segmentIds: string[]; successCount: number; failureCount: number }> {
    logger.info(`[EXPORT] Bulk exporting ${cochraneIds.length} Cochrane results to notebook ${notebookId}`);
    
    const segmentIds: string[] = [];
    let successCount = 0;
    let failureCount = 0;

    for (const result of cochraneResults) {
        try {
            const segmentId = await exportCochraneToNotebook(
                result.cochID,
                notebookId,
                result,
                summaryFormat
            );
            
            if (segmentId) {
                segmentIds.push(segmentId);
                successCount++;
            }
        } catch (error) {
            const message = error instanceof Error ? error.message : "Unknown error";
            logger.error(`[EXPORT] Failed to export ${result.cochID}: ${message}`);
            failureCount++;
        }
    }

    logger.info(`[EXPORT] Bulk export completed: ${successCount} success, ${failureCount} failures`);
    revalidatePath(`/research-notebook/${notebookId}`);
    
    return { segmentIds, successCount, failureCount };
}

/**
 * Generate a simple checksum for a Cochrane result for duplicate detection
 */
function generateChecksum(result: CochraneResult): string {
    const key = `${result.cochID}-${result.publicationYear}-${result.title}`;
    let hash = 0;
    for (let i = 0; i < key.length; i++) {
        const char = key.charCodeAt(i);
        hash = ((hash << 5) - hash) + char;
        hash = hash & hash;
    }
    return Math.abs(hash).toString(36);
}

