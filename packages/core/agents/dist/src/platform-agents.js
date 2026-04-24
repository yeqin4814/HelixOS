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
// References for lazy-loaded agents
let teamAgentInstance = null;
let evidenceAgentInstance = null;
/**
 * Register the Team Orchestrator instance.
 * Called by team-orchestrator.ts to break circular dependency.
 */
export function registerTeamAgent(instance) {
    teamAgentInstance = instance;
}
/**
 * Register the Evidence Orchestrator instance.
 * Called by evidence-orchestrator.ts to break circular dependency.
 */
export function registerEvidenceAgent(instance) {
    evidenceAgentInstance = instance;
}
// Agent Registry
export const platformAgents = {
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
export function getAgent(agentId) {
    return platformAgents[agentId];
}
export function getAllAgents() {
    return Object.keys(platformAgents).map(id => platformAgents[id]).filter(Boolean);
}
export function getAgentMetadata(agentId) {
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
        subAgents: subAgents.map((sa) => ({
            name: sa.name || 'Unknown Agent',
            purpose: sa.purpose || 'Specialized task processing'
        })),
    };
}
export function getAllAgentMetadata() {
    return Object.keys(platformAgents).map(getAgentMetadata);
}
export function getAgentFleet() {
    return getAllAgentMetadata();
}
//# sourceMappingURL=platform-agents.js.map