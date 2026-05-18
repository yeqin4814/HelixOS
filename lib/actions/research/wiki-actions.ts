"use server"

import { notebookService } from "@/lib/services/research/notebook-service"
import { FindingCard, WikiSection, GraphEdge, type NonEmptyArray } from "@helix/core-domain"
import { runWikiAgentMission } from "@/packages/core/agents/src/research/wiki-agents"
import { revalidatePath } from "next/cache"
import { v4 as uuidv4 } from "uuid"

function toNonEmptyArray<T>(values: T[]): NonEmptyArray<T> | undefined {
  return values.length > 0 ? [values[0], ...values.slice(1)] : undefined
}

/**
 * Stage 1: The Librarian analyzes the new evidence against the existing Wiki.
 * It decides whether to update existing concepts or create a new one.
 */
export async function compoundEvidenceToWiki(
  notebookId: string,
  newFindings: FindingCard[],
  existingSections: WikiSection[],
  customPrompt?: string
) {
  const sources = newFindings.map(f => ({
    title: f.title,
    content: f.findings,
    type: f.type || 'finding'
  }))

  if (sources.length === 0 && !customPrompt) return { success: false, error: "No grounded nodes found" }

  // Fetch notebook manifest for intent boundaries
  const notebook = await notebookService.getNotebook(notebookId);
  
  // Prioritize the "Project Objectives" wiki section if it exists
  const researchMission = existingSections.find(s => s.title.toLowerCase() === 'project objectives');
  const intentManifest = researchMission?.content || notebook?.description;
  
  interface WikiAgentResult {
    content: string;
    mode: 'create' | 'update';
    targetId?: string;
    title: string;
    agentId?: string;
    sectionType?: string;
    confidenceScore?: number;
    uncertaintyNotes?: string;
  }
  const missionResult = await runWikiAgentMission('Pathway_Architect', sources) as WikiAgentResult | null
  
  if (missionResult) {
    // Resolve cross-links before saving
    const titles = existingSections.map(s => s.title);
    const resolvedContent = await resolveWikiLinks(missionResult.content, titles);
    
    if (missionResult.mode === 'update' && missionResult.targetId) {
      console.log(`[WIKI] Updating existing section: ${missionResult.targetId}`)
      
      const existing = existingSections.find(s => s.id === missionResult.targetId);
      const mergedSources = toNonEmptyArray(Array.from(new Set([
        ...(existing?.sourceIds || []),
        ...newFindings.map(f => f.id)
      ])));

      if (!mergedSources) {
        return { success: false, error: "Cannot update a wiki section without grounded source IDs" }
      }

      await notebookService.updateWikiSection(notebookId, {
        id: missionResult.targetId,
        title: missionResult.title,
        content: resolvedContent,
        sourceIds: mergedSources,
        agentId: missionResult.agentId || 'Librarian',
        sectionType: (missionResult.sectionType || 'SUMMARY') as any,
        confidenceScore: missionResult.confidenceScore || 1.0,
        uncertaintyNotes: missionResult.uncertaintyNotes || undefined
      });
      
      await finalizeWikiAction(notebookId);
      return { success: true, mode: 'update', section: { ...missionResult, id: missionResult.targetId, content: resolvedContent } }

    } else {
      const id = `wiki_${uuidv4().substring(0, 8)}`
      const sourceIds = toNonEmptyArray(newFindings.map(f => f.id))
      if (!sourceIds) {
        return { success: false, error: "Cannot create a wiki section without grounded source IDs" }
      }

      await notebookService.updateWikiSection(notebookId, {
        id,
        title: missionResult.title,
        content: resolvedContent,
        sourceIds,
        agentId: missionResult.agentId || 'Librarian',
        sectionType: (missionResult.sectionType || 'SUMMARY') as any,
        confidenceScore: missionResult.confidenceScore || 1.0,
        uncertaintyNotes: missionResult.uncertaintyNotes || undefined
      });
      
      await finalizeWikiAction(notebookId);
      return { success: true, mode: 'create', section: { ...missionResult, id, content: resolvedContent } }
    }
  }

  return { success: false, error: "Synthesis failed" }
}

export async function getWikiSections(notebookId: string) {
    try {
        const notebook = await notebookService.getNotebook(notebookId);
        return { success: true, sections: notebook?.wikiSections || [] };
    } catch (error) {
        const message = error instanceof Error ? error.message : 'Unknown error';
        return { success: false, error: message };
    }
}

export async function updateWikiSection(section: WikiSection & { notebookId?: string }) {
    try {
        if (!section.notebookId) {
            throw new Error("notebookId is required");
        }
        await notebookService.updateWikiSection(section.notebookId, section);
        revalidatePath("/notebook");
        return { success: true };
    } catch (error) {
        const message = error instanceof Error ? error.message : 'Unknown error';
        return { success: false, error: message };
    }
}

export async function deleteWikiSection(sectionId: string, notebookId?: string) {
    try {
        if (!notebookId) throw new Error("Notebook ID required for deletion");
        await notebookService.deleteWikiSection(notebookId, sectionId);
        revalidatePath("/notebook");
        return { success: true };
    } catch (error) {
        const message = error instanceof Error ? error.message : 'Unknown error';
        return { success: false, error: message };
    }
}

async function finalizeWikiAction(notebookId: string) {
  // Timestamp update is handled by the service/repository
  await discoverLatentRelationships(notebookId);
  revalidatePath("/notebook");
}

/**
 * Stage 3: Graph-Mason (Latent Relationship Discovery)
 */
export async function discoverLatentRelationships(notebookId: string) {
    console.log(`[GRAPH-MASON] Scanning notebook ${notebookId} for hidden connections...`);
    
    const notebook = await notebookService.getNotebook(notebookId);
    const sections = notebook?.wikiSections || [];

    if (sections.length < 2) return { success: true, connections: 0 };

    let newConnections = 0;
    
    for (let i = 0; i < sections.length; i++) {
        for (let j = i + 1; j < sections.length; j++) {
            const s1 = sections[i];
            const s2 = sections[j];
            
            const alreadyLinked = s1.content.includes(`[[${s2.title}]]`) || s2.content.includes(`[[${s1.title}]]`);
            
            if (!alreadyLinked) {
                if (await evaluateLatentRelation(s1, s2)) {
                    await notebookService.createKnowledgeEdge(notebookId, {
                        source: s1.id,
                        target: s2.id,
                        type: 'SEMANTIC_LATENT',
                        weight: 0.8
                    });
                    newConnections++;
                }
            }
        }
    }

    if (newConnections > 0) {
        console.log(`[GRAPH-MASON] Discovered ${newConnections} latent connections.`);
        revalidatePath("/notebook");
    }
    
    return { success: true, connections: newConnections };
}

export async function evaluateLatentRelation(s1: WikiSection, s2: WikiSection): Promise<boolean> {
    const entities1 = new Set(s1.content.match(/\*\*([^*]+)\*\*/g) || []);
    const entities2 = new Set(s2.content.match(/\*\*([^*]+)\*\*/g) || []);
    
    const intersection = [...entities1].filter(e => entities2.has(e));
    
    return (
        intersection.length >= 2 || 
        s1.content.toLowerCase().includes(s2.title.toLowerCase()) ||
        s2.content.toLowerCase().includes(s1.title.toLowerCase())
    );
}

export async function resolveWikiLinks(content: string, existingTitles: string[]) {
    if (!existingTitles.length) return content;
    
    let resolved = content;
    const sorted = [...existingTitles].sort((a,b) => b.length - a.length);
    
    for (const title of sorted) {
        if (!title) continue;
        const escaped = title.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const regex = new RegExp(`(?<!\\[\\[)${escaped}(?!\\]\\])`, 'gi');
        resolved = resolved.replace(regex, `[[${title}]]`);
    }
    
    return resolved;
}
