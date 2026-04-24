import { WikiSection } from "@/types/research";
export type AgentModuleId = 'Pathway_Architect' | 'Trial_Forecaster' | 'Trend_Scouter' | 'Gap_Explorer';
/**
 * Orchestrates a specialized agent mission to generate a wiki section.
 */
export declare function runWikiAgentMission(agentId: AgentModuleId, sources: {
    title: string;
    content: string;
    type: string;
}[]): Promise<WikiSection | null>;
//# sourceMappingURL=wiki-agents.d.ts.map