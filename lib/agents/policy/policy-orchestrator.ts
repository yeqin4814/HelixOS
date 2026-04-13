import { MastraOrchestrator } from '../core/mastra-orchestrator';
import { policyWorkflow } from '../mastra-pilot/orchestration/policy-workflow';
import { sentinelAgent, enforcerAgent, codifierAgent } from './sub-agents';

class PolicyOrchestrator extends MastraOrchestrator {
    constructor() {
        super(policyWorkflow, 'policy-agent', 'Policy Agent');
    }

    public getSubAgents() {
        return [sentinelAgent, enforcerAgent, codifierAgent];
    }

    public readonly purpose = 'Manages policy lifecycle, compliance monitoring, and automated enforcement';
    public readonly version = '1.2.0-MASTRA';
}

const orchestrator = new PolicyOrchestrator();

export const policyPlatformOrchestrator: any = {
    name: orchestrator.agentName,
    purpose: orchestrator.purpose,
    version: orchestrator.version,
    getSubAgents: () => orchestrator.getSubAgents(),
    generateText: (message: string, options: { threadId?: string } = {}) => 
        orchestrator.execute(message, options.threadId)
};
