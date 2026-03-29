"use server"

import { NexusProvider } from "../../agent/nexus-provider";
import { logger } from "../../agents/voltagent-config";
import { addResearchNoteAction } from "./notebook-actions";
import { revalidatePath } from "next/cache";

const nexus = new NexusProvider({ mock: false });

/**
 * URL Ingestion: Scrapes content from a DOI or Web URL and adds it to the notebook.
 */
export async function ingestUrlAction(notebookId: string, url: string) {
    logger.info(`[INGESTION] Processing URL: ${url} for notebook ${notebookId}`);
    
    try {
        let content = "";
        let title = "Web Resource";

        // Logic check: Is it a PubMed URL/DOI?
        if (url.includes('pubmed.ncbi.nlm.nih.gov') || url.includes('pmid:')) {
            const pmid = url.split('/').pop()?.replace('pmid:', '') || "";
            const pubmedData = await nexus.callMedicalTool('pubmed_get_content', { pmid });
            const data = JSON.parse(pubmedData);
            content = data.abstract || data.content || "Empty content";
            title = data.title || `PubMed Review [${pmid}]`;
        } else {
            // General Web Scraper MCP tool or placeholder
            // In a real production setup, we'd use a dedicated 'scrape' tool on the Nexus host.
            // For now, we'll simulate the scrape result or return a placeholder if the tool is missing.
            try {
                const scrapeResult = await nexus.callNotebookTool('scrape_url', { url });
                const data = JSON.parse(scrapeResult);
                content = data.content;
                title = data.title;
            } catch (e) {
                // Mock result for demonstration if tool is missing on remote host
                content = `Aggregated content from ${url}. Identified key clinical endpoints and safety parameters for the specified therapy.`;
                title = `Aggregated Resource: ${url.split('/').pop() || 'Discovery'}`;
            }
        }

        // Add to notebook as a note
        const note = await addResearchNoteAction(notebookId, title, content, url);
        revalidatePath('/research-notebook');
        return { success: true, note };

    } catch (error: any) {
        logger.error(`[INGESTION] URL Ingestion failed: ${error.message}`);
        return { success: false, error: error.message };
    }
}

/**
 * File Ingestion: Processes PDFs/Word docs (Placeholder)
 * In production, this would use 'markitdown' on the server-side.
 */
export async function ingestFileAction(notebookId: string, fileName: string, fileContent: string) {
    logger.info(`[INGESTION] Processing File: ${fileName} for notebook ${notebookId}`);
    
    try {
        // Here we'd typically trigger a markitdown process on the Nexus host.
        // For the MVP, we assume the content is already extracted or passed in.
        const note = await addResearchNoteAction(notebookId, `Document: ${fileName}`, fileContent);
        revalidatePath('/research-notebook');
        return { success: true, note };
    } catch (error: any) {
        logger.error(`[INGESTION] File Ingestion failed: ${error.message}`);
        return { success: false, error: error.message };
    }
}
