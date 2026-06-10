/**
 * Platform Agents — Registry & Facade
 * 
 * This file is the single entry point for all platform agents.
 * It uses a registration pattern to break circular dependencies with orchestrators.
 */

// Domain agent imports (Static - these don't have circular dependencies back to the registry)
import { qualityPlatformOrchestrator } from './quality/quality-orchestrator';
import { policyPlatformOrchestrator } from './policy/policy-orchestrator';
import { accessPlatformOrchestrator } from './access/access-orchestrator';
import { kpiPlatformOrchestrator } from './kpi/kpi-orchestrator';
import { searchPlatformOrchestrator } from './search/search-orchestrator';
import { insightsPlatformOrchestrator } from './insights/insights-orchestrator';
import { marketplacePlatformOrchestrator } from './marketplace/marketplace-orchestrator';
import { registryPlatformOrchestrator } from './registry/registry-orchestrator';
import { semanticPlatformOrchestrator } from './semantic/semantic-orchestrator';
import { governancePlatformOrchestrator } from './governance/governance-orchestrator';

// References for lazy-loaded agents
let teamAgentInstance: any = null;
let evidenceAgentInstance: any = null;

/**
 * Register the Team Orchestrator instance.
 * Called by team-orchestrator.ts to break circular dependency.
 */
export function registerTeamAgent(instance: any) {
    teamAgentInstance = instance;
}

/**
 * Register the Evidence Orchestrator instance.
 * Called by evidence-orchestrator.ts to break circular dependency.
 */
export function registerEvidenceAgent(instance: any) {
    evidenceAgentInstance = instance;
}

// Agent Registry
export const platformAgents: Record<string, any> = {
    'governance-agent': governancePlatformOrchestrator,
    'quality-agent': qualityPlatformOrchestrator,
    'policy-agent': policyPlatformOrchestrator,
    'access-agent': accessPlatformOrchestrator,
    'kpi-agent': kpiPlatformOrchestrator,
    'search-agent': searchPlatformOrchestrator,
    'insights-agent': insightsPlatformOrchestrator,
    'marketplace-agent': marketplacePlatformOrchestrator,
    'registry-agent': registryPlatformOrchestrator,
    'semantic-agent': semanticPlatformOrchestrator,
    get 'evidence-agent'() { return evidenceAgentInstance; },
    get 'team-agent'() { return teamAgentInstance; }
};

export type PlatformAgentId = keyof typeof platformAgents;

export function getAgent(agentId: PlatformAgentId): any {
    return platformAgents[agentId];
}

export function getAllAgents(): any[] {
    return Object.keys(platformAgents).map(id => platformAgents[id]).filter(Boolean);
}

export interface AgentMetadata {
    id: string;
    name: string;
    purpose: string;
    version?: string;
    toolCount: number;
    subAgentCount: number;
    subAgents: { name: string; purpose: string }[];
}

export function getAgentMetadata(agentId: PlatformAgentId): AgentMetadata {
    const agent = platformAgents[agentId];
    if (!agent) {
        return {
            id: agentId,
            name: 'Initializing...',
            purpose: 'Agent is being loaded',
            toolCount: 0,
            subAgentCount: 0,
            subAgents: []
        };
    }
    const subAgents = agent.getSubAgents ? agent.getSubAgents() : [];
    return {
        id: agentId,
        name: agent.name,
        purpose: agent.purpose || '',
        version: agent.version,
        toolCount: 0,
        subAgentCount: subAgents.length,
        subAgents: subAgents.map((sa: any) => ({
            name: sa.name || 'Unknown Agent',
            purpose: sa.purpose || 'Specialized task processing'
        })),
    };
}

export function getAllAgentMetadata(): AgentMetadata[] {
    return (Object.keys(platformAgents) as PlatformAgentId[]).map(getAgentMetadata);
}

export function getAgentFleet() {
    return getAllAgentMetadata();
}
