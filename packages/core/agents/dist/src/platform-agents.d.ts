/**
 * Platform Agents — Registry & Facade
 *
 * This file is the single entry point for all platform agents.
 * It uses a registration pattern to break circular dependencies with orchestrators.
 */
/**
 * Register the Team Orchestrator instance.
 * Called by team-orchestrator.ts to break circular dependency.
 */
export declare function registerTeamAgent(instance: any): void;
/**
 * Register the Evidence Orchestrator instance.
 * Called by evidence-orchestrator.ts to break circular dependency.
 */
export declare function registerEvidenceAgent(instance: any): void;
export declare const platformAgents: Record<string, any>;
export type PlatformAgentId = keyof typeof platformAgents;
export declare function getAgent(agentId: PlatformAgentId): any;
export declare function getAllAgents(): any[];
export interface AgentMetadata {
    id: string;
    name: string;
    purpose: string;
    version?: string;
    toolCount: number;
    subAgentCount: number;
    subAgents: {
        name: string;
        purpose: string;
    }[];
}
export declare function getAgentMetadata(agentId: PlatformAgentId): AgentMetadata;
export declare function getAllAgentMetadata(): AgentMetadata[];
export declare function getAgentFleet(): AgentMetadata[];
//# sourceMappingURL=platform-agents.d.ts.map