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
import { qualityPlatformAgent } from './quality/quality-platform-agent';
import { policyPlatformAgent } from './policy/policy-platform-agent';
import { accessPlatformAgent } from './access/access-platform-agent';
import { kpiPlatformAgent } from './kpi/kpi-platform-agent';
import { searchPlatformAgent } from './search/search-platform-agent';

// Backward-compatible named exports
export const qualityAgent = qualityPlatformAgent;
export const policyAgent = policyPlatformAgent;
export const accessAgent = accessPlatformAgent;
export const kpiAgent = kpiPlatformAgent;
export const searchAgent = searchPlatformAgent;

// =============================================================================
// Agent Registry
// =============================================================================

export const platformAgents = {
    'quality-agent': qualityAgent,
    'policy-agent': policyAgent,
    'access-agent': accessAgent,
    'kpi-agent': kpiAgent,
    'search-agent': searchAgent,
};

export type PlatformAgentId = keyof typeof platformAgents;

export function getAgent(agentId: PlatformAgentId): Agent {
    return platformAgents[agentId];
}

export function getAllAgents(): Agent[] {
    return Object.values(platformAgents);
}

// =============================================================================
// Agent Metadata (for UI display)
// =============================================================================

export interface AgentMetadata {
    id: string;
    name: string;
    purpose: string;
    toolCount: number;
    subAgentCount: number;
}

export function getAgentMetadata(agentId: PlatformAgentId): AgentMetadata {
    const agent = platformAgents[agentId];
    return {
        id: agentId,
        name: agent.name,
        purpose: agent.purpose || '',
        toolCount: 0,
        subAgentCount: agent.getSubAgents().length,
    };
}

export function getAllAgentMetadata(): AgentMetadata[] {
    return (Object.keys(platformAgents) as PlatformAgentId[]).map(getAgentMetadata);
}
