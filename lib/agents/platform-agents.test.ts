import { describe, it, expect } from "vitest";
import { platformAgents, getAgentMetadata, getAllAgentMetadata } from "./platform-agents";

// Import orchestrators to trigger their registration
import "./team-orchestrator";
import "./evidence-orchestrator";

describe("Platform Agent Registry (Registry Integrity & Decoupling)", () => {
    it("should have all 11 core platform agents registered", () => {
        const expectedAgents = [
            'quality-agent',
            'policy-agent',
            'access-agent',
            'kpi-agent',
            'search-agent',
            'insights-agent',
            'marketplace-agent',
            'registry-agent',
            'semantic-agent',
            'evidence-agent',
            'team-agent'
        ];
        
        expectedAgents.forEach(id => {
            const agent = platformAgents[id];
            expect(agent, `Agent ${id} should be registered`).toBeDefined();
        });
        
        expect(Object.keys(platformAgents)).toHaveLength(11);
    });

    it("should provide correct metadata including sub-agents", () => {
        const metadata = getAgentMetadata('team-agent');
        
        expect(metadata.id).toBe('team-agent');
        expect(metadata.name).toBe('Team Orchestrator');
        // Team agent has sub-agents: Decomposer, Executor, Synthesizer
        expect(metadata.subAgentCount).toBeGreaterThan(0);
        expect(metadata.subAgents.map(s => s.name)).toContain('Decomposer');
    });

    it("should have sub-agents for the semantic agent", () => {
        const metadata = getAgentMetadata('semantic-agent');
        
        expect(metadata.id).toBe('semantic-agent');
        // Semantic agent (Ontology Gatekeeper) usually has many specialist sub-agents
        expect(metadata.subAgentCount).toBeGreaterThan(0);
    });

    it("all agents should have a generateText method", () => {
        Object.keys(platformAgents).forEach(id => {
            const agent = platformAgents[id];
            expect(typeof agent.generateText).toBe('function');
        });
    });

    it("getAllAgentMetadata should return fleet information for all 11 agents", () => {
        const fleet = getAllAgentMetadata();
        expect(fleet).toHaveLength(11);
        expect(fleet.some(a => a.id === 'evidence-agent')).toBe(true);
    });
});
