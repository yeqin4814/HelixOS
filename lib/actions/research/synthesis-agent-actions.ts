'use server';

import { WikiRepository } from "./wiki-repository";
import { getModel, instrumentedGenerateText } from "@/packages/core/agents/src/voltagent-config";
import { FindingCard, WikiSection } from "@/types/research";
import { revalidatePath } from "next/cache";

interface SynthesisSection {
  title: string;
  content: string;
  sourceIds: string[];
  sectionType: string;
  confidenceScore: number;
  uncertaintyNotes?: string;
}

interface FindingSummary {
    id: string;
    title: string;
    findings: string | null;
}

/**
 * Orchestrates a multi-agent synthesis of the collected evidence in a notebook.
 * This function acts as the "Meta-Synthesis Agent", distilling heterogeneous
 * evidence into structured wiki sections.
 */
export async function generateSynthesis(notebookId: string): Promise<{ success: boolean; error?: string }> {
  try {
    // 1. Fetch all findings and existing sections
    const findings = await WikiRepository.getFindings(notebookId) as FindingSummary[];
    const existingSections = await WikiRepository.getWikiSections(notebookId);
    
    if (findings.length === 0) {
      return { success: false, error: "No evidence found in the notebook to synthesize." };
    }

    // 2. Prepare context for the LLM
    const evidenceContext = findings.map((f) => `[ID: ${f.id}] TITLE: ${f.title}\nFINDINGS: ${f.findings}`).join('\n\n');
    const existingWikiContext = existingSections.length > 0 
        ? existingSections.map(s => `[EXISTING SECTION: ${s.title}]\nTYPE: ${s.sectionType}\nCONTENT_PREVIEW: ${s.content.substring(0, 100)}...`).join('\n\n')
        : "None (Starting from scratch)";

    const systemPrompt = `You are the Helix Meta-Synthesis Agent. Your goal is to analyze medical research evidence and generate a structured research wiki.
    
Analyze the provided evidence and generate 3-4 distinct wiki sections. Each section must focus on a specific theme (e.g., Mechanism of Action, Clinical Efficacy, Safety Profile, or Future Directions).

CRITICAL: Check the EXISTING WIKI SECTIONS context. DO NOT duplicate themes that have already been synthesized unless you have significantly NEW or CONFLICTING evidence that necessitates an update.

Return ONLY a JSON array of sections. Each section must follow this structure:
{
  "title": "Section Title",
  "content": "A detailed synthesis of the findings in markdown format. Use professional scientific tone. Cite [ID: XXX] in the text.",
  "sourceIds": ["list", "of", "finding", "IDs", "cited"],
  "sectionType": "SUMMARY|PROFILE|SOP|INSIGHT",
  "confidenceScore": 1-100 (Assign based on evidence strength: 90-100 = Meta-analysis/Large RCTs, 70-89 = Small RCTs/Observational, 40-69 = Case reports/Mixed, <40 = Speculative/Gaps),
  "uncertaintyNotes": "Explain any conflicting data or significant research gaps",
  "reasoning": "Explain why this section was generated and how it differs from existing sections"
}

Be precise. Cite the specific ID of every finding used in a section.`;

    const userPrompt = `EXISTING WIKI SECTIONS:\n${existingWikiContext}\n\nNEW EVIDENCE COLLECTED:\n${evidenceContext}\n\nGenerate NEW or UPDATED research synthesis wiki sections now.`;

    // 3. Call LLM (Blackwell Reasoning Model)
    const result = await instrumentedGenerateText({
      model: getModel('reasoning'),
      taskName: 'meta-synthesis',
      sessionId: notebookId,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt }
      ],
      temperature: 0.1,
      response_format: { type: 'json_object' }
    });

    // 4. Parse response
    let sections: (SynthesisSection & { reasoning?: string })[] = [];
    try {
      const parsed = JSON.parse(result.text);
      sections = Array.isArray(parsed) ? parsed : (parsed.sections || []);
    } catch (e) {
      console.error("[SYNTHESIS] Failed to parse LLM response:", result.text);
      return { success: false, error: "Failed to parse agent response. Please retry." };
    }

    // 5. Clear existing automated sections (optional, or append?)
    // For now, we append but we could have a "Clear and Re-generate" policy.

    // 6. Persist sections
    for (const section of sections) {
      await WikiRepository.createSection(notebookId, {
        title: section.title,
        content: section.content,
        sourceIds: section.sourceIds,
        sectionType: section.sectionType as any,
        confidenceScore: section.confidenceScore,
        uncertaintyNotes: section.uncertaintyNotes,
        agentId: 'helix-meta-synthesis'
      });
    }

    // 7. Generate Graph Edges (Knowledge Graph Expansion)
    // We create edges between findings that are cited together in the same section
    for (const section of sections) {
        if (section.sourceIds && section.sourceIds.length > 1) {
            for (let i = 0; i < section.sourceIds.length; i++) {
                for (let j = i + 1; j < section.sourceIds.length; j++) {
                    await WikiRepository.createGraphEdge(notebookId, {
                        source: section.sourceIds[i],
                        target: section.sourceIds[j],
                        type: 'SEMANTIC_LATENT',
                        weight: 0.7
                    });
                }
            }
        }
    }

    revalidatePath(`/research-notebook`);
    return { success: true };

  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    console.error("[SYNTHESIS] Orchestration failed:", error);
    return { success: false, error: message || "An unexpected error occurred during synthesis." };
  }
}
