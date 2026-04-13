"use server"

import { oracleSearch } from "./research/discovery-actions"
import { ingestFileAction } from "./research/ingestion-actions"
import { saveNote } from "./notebook-actions"
import { analyzeNoteIntelligence } from "./notebook-intelligence"
import { logger } from "@/lib/agents/voltagent-config"
import { db } from "@/lib/db"
import { addFindingToNotebook } from "./research/native-notebook-actions"

/**
 * Performs a scientific search across PubMed and ClinicalTrials
 * and returns discovery cards designed for the Research Notebook.
 */
export async function notebookScientificSearch(query: string) {
    logger.info(`[NOTEBOOK-DISCOVERY] Scientific search for: ${query}`)
    const result = await oracleSearch({ query })
    
    if (!result.success) {
        throw new Error(result.error || "Search failed")
    }

    return result.findings
}

/**
 * Resolves the primary folder ID for cross-module synchronization.
 */
async function getExistingFolderId(): Promise<string> {
    // 1. Try to find the user's primary "Active Collection"
    const active = await db.query("SELECT id FROM research_notebooks WHERE name = ? LIMIT 1", ["Active Collection"]) as any[]
    if (active.length > 0) return active[0].id
    
    // 2. Fallback to the most recently updated notebook
    const recent = await db.query("SELECT id FROM research_notebooks ORDER BY updated_at DESC LIMIT 1") as any[]
    if (recent.length > 0) return recent[0].id
    
    // 3. Last resort: Create a stable "Research Folder"
    const { createNativeNotebook } = await import("./research/native-notebook-actions")
    const newNb = await createNativeNotebook("Research Folder", "Primary folder for scientific discovery insights.")
    return newNb.data?.id || "default_folder"
}

/**
 * Adds a discovery finding as a markdown note in the Notebook folder.
 * Now enhanced to fetch and ingest full article content if available.
 */
export async function importFindingToFolder(finding: any) {
    const folderId = await getExistingFolderId()
    
    logger.info(`[NOTEBOOK-DISCOVERY] Importing finding ${finding.id} to folder with full-text expansion`)

    // 1. Try to fetch the full article content first
    let finalContentMarkdown = finding.findings // Default to abstract
    try {
        const type = finding.type === 'publication' ? 'pubmed' : 'trial'
        const fullRes = await getNotebookSourceContent(finding.id, type)
        if (fullRes.success && fullRes.isFullText && fullRes.content) {
            finalContentMarkdown = fullRes.content
        }
    } catch (e) {
        logger.warn(`[NOTEBOOK-DISCOVERY] Prompt full-text fetch failed for ${finding.id}, falling back to summary.`)
    }

    // 2. Save as Markdown file in the local filesystem for Notebook
    const filename = `discovery-${finding.id}.md`
    const fileBody = `
# ${finding.title}

**Source:** ${finding.source} (${finding.year})
**Type:** ${finding.type}
**URL:** ${finding.url || 'N/A'}

## Evidence Summary
${finding.findings}

## Full Article
${finalContentMarkdown}

## Metadata
- Authors: ${finding.authors || 'Unknown'}
- Trust Score: ${finding.relevance.toFixed(2)}
- Keywords: ${finding.entities?.join(', ') || ''}

---
*Imported via Research Notebook Engine (Full-Text Ingest)*
`
    const metadata = {
        title: finding.title,
        source: finding.source,
        type: finding.type,
        trustScore: finding.relevance,
        pico: finding.metadata?.pico || {}, 
        keywords: finding.entities || []
    }

    await saveNote(filename, fileBody, metadata)

    // 3. Simultaneously add to the underlying research database for Shadow Intelligence
    // We send the full expanded content here too
    await addFindingToNotebook(folderId, {
        id: finding.id,
        title: finding.title,
        type: finding.type,
        source: finding.source,
        year: finding.year,
        findings: finalContentMarkdown, // Use full text for intelligence
        entities: finding.entities,
        url: finding.url,
        relevance: finding.relevance
    })

    return { success: true, filename }
}

/**
 * Handles file uploads and converts them to Notebook markdown notes
 * while retaining semantic structure.
 */
export async function uploadToNotebook(fileName: string, base64Content: string) {
    const folderId = await getExistingFolderId()
    
    // We use the resolved folderId instead of a hardcoded string to ensure existing folder integration
    const result = await ingestFileAction(folderId, fileName, base64Content)
    
    if (!result.success) {
        throw new Error(result.error || "Ingestion failed")
    }

    const filename = `${fileName.split('.')[0]}.md`
    const content = `
# ${fileName}

${result.source?.sourceType === 'pdf' ? `*Extracted from PDF (${result.source.pageCount} pages)*` : '*Extracted Document*'}

${result.segments?.map(s => s.content).join('\n\n') || ''}

---
*Processed via Research Notebook Ingestion*
`
    // Auto-analyze intelligence for the uploaded file
    const intel = await analyzeNoteIntelligence(content)

    const metadata = {
        title: fileName.split('.')[0],
        sourceType: result.source?.sourceType,
        originalFile: fileName,
        ...(intel || {})
    }

    await saveNote(filename, content, metadata)
    return { success: true, filename }
}

/**
 * Retrieves full text or detailed protocol from a medical source.
 */
export async function getNotebookSourceContent(sourceId: string, type: "pubmed" | "trial" | "other") {
    const { getMedicalSourceContent } = await import("./research/discovery-actions")
    return getMedicalSourceContent(sourceId, type)
}
