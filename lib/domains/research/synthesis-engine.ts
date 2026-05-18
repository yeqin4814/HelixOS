import { FindingCard, WikiSection, type NonEmptyArray } from "@helix/core-domain";
import { runWikiAgentMission, AgentModuleId } from "@/packages/core/agents/src/research/wiki-agents";
import { notebookService } from "@/lib/services/research/notebook-service";
import { logger } from "@/packages/core/agents/src/voltagent-config";
import { formatStudyBrief, compileWikiSection } from "@/lib/agents/tools/wiki-compiler";

function toNonEmptyArray<T>(values: T[]): NonEmptyArray<T> | undefined {
    return values.length > 0 ? [values[0], ...values.slice(1)] : undefined;
}

/**
 * SynthesisEngine orchestrates the multi-agent "Synthesis Roundtable".
 * It reviews gathered evidence and generates thematic wiki sections.
 */
export class SynthesisEngine {
    /**
     * Runs a full synthesis roundtable for a notebook.
     * Triggers all specialized agents to review the evidence and update the wiki.
     */
    static async runRoundtable(notebookId: string): Promise<{ success: boolean; sectionsGenerated: number; error?: string }> {
        logger.info(`[SYNTHESIS] Starting roundtable for notebook: ${notebookId}`);
        
        try {
            const notebook = await notebookService.getNotebook(notebookId);
            if (!notebook) {
                return { success: false, sectionsGenerated: 0, error: "Notebook not found." };
            }

            const findings = notebook.findings;
            if (findings.length === 0) {
                return { success: false, sectionsGenerated: 0, error: "No grounded nodes found for synthesis." };
            }

            const sources = findings.map(f => ({
                title: f.title,
                content: f.findings || "",
                type: (f as any).type || 'finding'
            }));

            const agents: AgentModuleId[] = ['Pathway_Architect', 'Trial_Forecaster', 'Gap_Explorer'];
            let sectionsGenerated = 0;

            // Run agents in sequence or parallel (using parallel for speed)
            const results = await Promise.allSettled(
                agents.map(agentId => runWikiAgentMission(agentId, sources))
            );

            for (const result of results) {
                if (result.status === 'fulfilled' && result.value) {
                    const missionResult = result.value;
                    const sectionId = `wiki_${Math.random().toString(36).substring(7)}`;
                    const sourceIds = toNonEmptyArray(findings.map(f => f.id));
                    if (!sourceIds) {
                        continue;
                    }
                    
                    await notebookService.updateWikiSection(notebookId, {
                        id: sectionId,
                        title: missionResult.title,
                        content: missionResult.content,
                        sourceIds,
                        agentId: missionResult.agentId,
                        sectionType: (missionResult.sectionType || 'SUMMARY') as any,
                        confidenceScore: 0.95
                    });
                    sectionsGenerated++;
                }
            }

            // Final Step: High-Fidelity Executive Compilation via llm-wiki-compiler
            if (sectionsGenerated > 0) {
                try {
                    const compilationResult = await (compileWikiSection as any).execute({ 
                        findings, 
                        sectionType: 'EXECUTIVE_SUMMARY',
                        targetPersona: 'Lead Scientific Officer'
                    });
                    
                    if (compilationResult.success) {
                        const sourceIds = toNonEmptyArray(findings.map(f => f.id));
                        if (sourceIds) {
                            await notebookService.updateWikiSection(notebookId, {
                                id: `wiki_exec_${Date.now()}`,
                                title: "Executive Research Synthesis",
                                content: compilationResult.data.content || compilationResult.data,
                                sourceIds,
                                agentId: 'Wiki_Compiler',
                                sectionType: 'SUMMARY',
                                confidenceScore: 0.98
                            });
                            sectionsGenerated++;
                        }
                    }
                } catch (e) {
                    logger.warn(`[SYNTHESIS] Executive compilation skipped: ${e}`);
                }
            }

            return { success: true, sectionsGenerated };

        } catch (error: any) {
            logger.error(`[SYNTHESIS] Roundtable failed: ${error.message}`);
            return { success: false, sectionsGenerated: 0, error: error.message };
        }
    }

    /**
     * Generates a Study Brief (Drafting Canvas backbone)
     */
    static async generateStudyBrief(notebookId: string): Promise<string> {
        const notebook = await notebookService.getNotebook(notebookId);
        const sections = notebook?.wikiSections || [];
        if (sections.length === 0) return "No synthesized evidence available to generate a brief.";

        try {
            // Attempt high-fidelity formatting via llm-wiki-compiler
            const briefResult = await (formatStudyBrief as any).execute({
                sections,
                notebookTitle: notebook?.name || "Research Notebook"
            });

            if (briefResult.success && briefResult.markdown) {
                return briefResult.markdown;
            }
        } catch (e) {
            logger.warn(`[SYNTHESIS] High-fidelity brief formatting failed, using fallback: ${e}`);
        }

        // Fallback to local template
        const brief = `
# Scientific Study Brief: ${notebookId}
*Generated via Helix Autonomous Research Synthesis (Fallback)*

## Executive Summary
${sections.find(s => s.sectionType === 'SUMMARY' || s.agentId === 'Pathway_Architect')?.content || "TBD"}

## Clinical & Regulatory Strategy
${sections.find(s => s.agentId === 'Trial_Forecaster')?.content || "TBD"}

## Identified Evidence Gaps
${sections.find(s => s.agentId === 'Gap_Explorer')?.content || "TBD"}

---
*Grounded in ${sections.reduce((acc, s) => acc + (s.sourceIds?.length || 0), 0)} verified notebook nodes.*
`;
        return brief.trim();
    }
}
