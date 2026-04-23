'use server';

import { WikiRepository } from "./wiki-repository";
import { getModel, instrumentedGenerateText } from "@/packages/core/agents/src/voltagent-config";
import { FindingCard, WikiSection } from "@/types/research";
import { revalidatePath } from "next/cache";

/**
 * Orchestrates a multi-agent synthesis of the collected evidence in a notebook.
 * This function acts as the "Meta-Synthesis Agent", distilling heterogeneous
 * evidence into structured wiki sections.
 */
export async function generateSynthesis(notebookId: string): Promise<{ success: boolean; error?: string }> {
  try {
    // 1. Fetch all findings in the Personal Vault
    const findings = await WikiRepository.getFindings(notebookId) as any[];
    
    if (findings.length === 0) {
      return { success: false, error: "No evidence found in the notebook to synthesize." };
    }

    // 2. Prepare context for the LLM
    const evidenceContext = findings.map((f, i) => `[ID: ${f.id}] TITLE: ${f.title}\nFINDINGS: ${f.findings}`).join('\n\n');

    const systemPrompt = `You are the Helix Meta-Synthesis Agent. Your goal is to analyze medical research evidence and generate a structured research wiki.
    
Analyze the provided evidence and generate 3-4 distinct wiki sections. Each section must focus on a specific theme (e.g., Mechanism of Action, Clinical Efficacy, Safety Profile, or Future Directions).

Return ONLY a JSON array of sections. Each section must follow this structure:
{
  "title": "Section Title",
  "content": "A detailed synthesis of the findings in markdown format. Use professional scientific tone.",
  "sourceIds": ["list", "of", "finding", "IDs", "cited"],
  "sectionType": "SUMMARY|PROFILE|SOP|INSIGHT",
  "confidenceScore": 1-100,
  "uncertaintyNotes": "Any conflicting evidence or gaps"
}

Be precise. Cite the specific ID of every finding used in a section.`;

    const userPrompt = `EVIDENCE COLLECTED:\n${evidenceContext}\n\nGenerate the research synthesis wiki sections now.`;

    // 3. Call LLM (Blackwell Reasoning Model)
    const result = await instrumentedGenerateText({
      model: getModel('reasoning'),
      taskName: 'meta-synthesis',
      sessionId: notebookId,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt }
      ],
      temperature: 0.2,
      response_format: { type: 'json_object' }
    });

    // 4. Parse response
    let sections: any[] = [];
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
        sectionType: section.sectionType,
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

  } catch (error: any) {
    console.error("[SYNTHESIS] Orchestration failed:", error);
    return { success: false, error: error.message || "An unexpected error occurred during synthesis." };
  }
}
