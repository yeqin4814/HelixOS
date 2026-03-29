import { platformAgents, registerTeamAgent, registerEvidenceAgent } from '../lib/agents/platform-agents';
import { teamOrchestrator } from '../lib/agents/team-orchestrator';
import { evidencePlatformOrchestrator } from '../lib/agents/evidence-orchestrator';
import { logger } from '../lib/agents/voltagent-config';

// Ensure agents are registered
registerTeamAgent(teamOrchestrator);
registerEvidenceAgent(evidencePlatformOrchestrator);

async function testAgents() {
    const agentsToTest = [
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

    console.log(`\n--- NEXUS ORCHESTRATION TEST ---\n`);
    
    for (const agentId of agentsToTest) {
        const agent = platformAgents[agentId];
        if (!agent) {
            console.error(`[FAIL] Agent ${agentId} not found in registry.`);
            continue;
        }

        console.log(`[TESTING] ${agent.name} (${agentId})...`);
        try {
            const start = Date.now();
            const result = await agent.generateText("Hello, please confirm your identity and current operational status.");
            const latency = Date.now() - start;
            
            console.log(`[SUCCESS] ${agentId} responded in ${latency}ms`);
            console.log(` >> Response: ${result.text.substring(0, 100)}...`);
        } catch (error: any) {
            console.error(`[FAIL] ${agentId} failed: ${error.message}`);
        }
    }
}

testAgents();
