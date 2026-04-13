import { MastraOrchestrator } from '../core/mastra-orchestrator';
import { semanticWorkflow } from '../mastra-pilot/orchestration/semantic-workflow';
import { semanticSubAgents } from './sub-agents';

class SemanticOrchestrator extends MastraOrchestrator {
    constructor() {
        super(semanticWorkflow, 'semantic-agent', 'Semantic Agent');
    }

    public getSubAgents() {
        return semanticSubAgents;
    }

    public readonly purpose = 'Unified cognitive substrate and regulatory memory';
    public readonly version = '2.1.0-MASTRA';
}

const orchestrator = new SemanticOrchestrator();

export const semanticPlatformOrchestrator: any = {
    name: orchestrator.agentName,
    purpose: orchestrator.purpose,
    version: orchestrator.version,
    getSubAgents: () => orchestrator.getSubAgents(),
    generateText: (message: string, options: { threadId?: string } = {}) => 
        orchestrator.execute(message, options.threadId)
};

export const semanticAgent = semanticPlatformOrchestrator;
