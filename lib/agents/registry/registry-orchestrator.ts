import { MastraOrchestrator } from '../core/mastra-orchestrator';
import { registryWorkflow } from '../mastra-pilot/orchestration/registry-workflow';

class RegistryOrchestrator extends MastraOrchestrator {
    constructor() {
        super(registryWorkflow, 'registry-agent', 'Registry Agent');
    }

    public getSubAgents() {
        return [];
    }

    public readonly purpose = 'AI Model Registry Concierge for search and benchmarking';
    public readonly version = '2.0.0-MASTRA';
}

const orchestrator = new RegistryOrchestrator();

export const registryPlatformOrchestrator: any = {
    name: orchestrator.agentName,
    purpose: orchestrator.purpose,
    version: orchestrator.version,
    getSubAgents: () => orchestrator.getSubAgents(),
    generateText: (message: string, options: { threadId?: string } = {}) => 
        orchestrator.execute(message, options.threadId)
};

export const registryAgent = registryPlatformOrchestrator;
