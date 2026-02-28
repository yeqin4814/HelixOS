/**
 * Platform Agents — Registry & Facade
 * 
 * This file is the single entry point for all platform agents.
 * Agent definitions are split into domain modules (SRP):
 * 
 * lib/agents/
 * ├── quality/       — Quality Agent (tools, sub-agents, platform agent)
 * ├── policy/        — Policy Agent
 * ├── access/        — Access Agent
 * ├── kpi/           — KPI Agent
 * └── search/        — Search Agent
 * 
 * Adding a new agent only requires:
 * 1. Creating a new domain module
 * 2. Adding one line to the registry below (OCP)
 */

import { Agent } from '@voltagent/core';

// Domain agent imports
import { qualityPlatformOrchestrator } from './quality/quality-orchestrator';
import { policyPlatformOrchestrator } from './policy/policy-orchestrator';
import { accessPlatformOrchestrator } from './access/access-orchestrator';
import { kpiPlatformOrchestrator } from './kpi/kpi-orchestrator';
import { searchPlatformOrchestrator } from './search/search-orchestrator';
import { insightsPlatformOrchestrator } from './insights-orchestrator';
import { semanticPlatformOrchestrator } from './semantic/semantic-orchestrator';

// Backward-compatible named exports
export const qualityAgent = qualityPlatformOrchestrator;
export const policyAgent = policyPlatformOrchestrator;
export const accessAgent = accessPlatformOrchestrator;
export const kpiAgent = kpiPlatformOrchestrator;
export const searchAgent = searchPlatformOrchestrator;
export const insightsAgent = insightsPlatformOrchestrator;
export const semanticAgent = semanticPlatformOrchestrator;

// =============================================================================
// Agent Registry
// =============================================================================

export const platformAgents: Record<string, any> = {
    'quality-agent': qualityAgent,
    'policy-agent': policyAgent,
    'access-agent': accessAgent,
    'kpi-agent': kpiAgent,
    'search-agent': searchAgent,
    'insights-agent': insightsAgent,
    'semantic-agent': semanticAgent,
};

export type PlatformAgentId = keyof typeof platformAgents;

export function getAgent(agentId: PlatformAgentId): any {
    return platformAgents[agentId];
}

export function getAllAgents(): any[] {
    return Object.values(platformAgents);
}

// =============================================================================
// Agent Metadata (for UI display)
// =============================================================================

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
