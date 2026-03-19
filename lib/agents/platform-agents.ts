/**
 * Platform Agents — Registry & Facade
 * 
 * This file is the single entry point for all platform agents.
 */

import { Agent } from '@voltagent/core';

// Domain agent imports
import { qualityPlatformOrchestrator } from './quality/quality-orchestrator';
import { policyPlatformOrchestrator } from './policy/policy-orchestrator';
import { accessPlatformOrchestrator } from './access/access-orchestrator';
import { kpiPlatformOrchestrator } from './kpi/kpi-orchestrator';
import { searchPlatformOrchestrator } from './search/search-orchestrator';
import { insightsPlatformOrchestrator } from './insights/insights-orchestrator';
import { marketplacePlatformOrchestrator } from './marketplace/marketplace-orchestrator';
import { registryPlatformOrchestrator } from './registry/registry-orchestrator';
import { semanticPlatformOrchestrator } from './semantic/semantic-orchestrator';
import { teamOrchestrator } from './team-orchestrator';

// Backward-compatible named exports
export const qualityAgent = qualityPlatformOrchestrator;
export const policyAgent = policyPlatformOrchestrator;
export const accessAgent = accessPlatformOrchestrator;
export const kpiAgent = kpiPlatformOrchestrator;
export const searchAgent = searchPlatformOrchestrator;
export const insightsAgent = insightsPlatformOrchestrator;
export const marketplaceAgent = marketplacePlatformOrchestrator;
export const registryAgent = registryPlatformOrchestrator;
export const semanticAgent = semanticPlatformOrchestrator;
export const teamAgent = teamOrchestrator;

// Agent Registry
export const platformAgents: Record<string, any> = {
    'quality-agent': qualityAgent,
    'policy-agent': policyAgent,
    'access-agent': accessAgent,
    'kpi-agent': kpiAgent,
    'search-agent': searchAgent,
    'insights-agent': insightsAgent,
    'marketplace-agent': marketplaceAgent,
    'registry-agent': registryAgent,
    'semantic-agent': semanticAgent,
    'team-agent': teamAgent,
};

export type PlatformAgentId = keyof typeof platformAgents;

export function getAgent(agentId: PlatformAgentId): any {
    return platformAgents[agentId];
}

export function getAllAgents(): any[] {
    return Object.values(platformAgents);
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
