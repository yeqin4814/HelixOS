import { MastraOrchestrator } from '../core/mastra-orchestrator';
import { searchWorkflow } from '../mastra-pilot/orchestration/search-workflow';

class SearchOrchestrator extends MastraOrchestrator {
    constructor() {
        super(searchWorkflow, 'search-agent', 'Search Agent');
    }

    public getSubAgents() {
        return [];
    }

    public readonly purpose = 'Enables asset discovery, semantic search, and cross-catalog federation';
    public readonly version = '1.2.0-MASTRA';
}

const orchestrator = new SearchOrchestrator();

export const searchPlatformOrchestrator: any = {
    name: orchestrator.agentName,
    purpose: orchestrator.purpose,
    version: orchestrator.version,
    getSubAgents: () => orchestrator.getSubAgents(),
    generateText: (message: string, options: { threadId?: string } = {}) => 
        orchestrator.execute(message, options.threadId)
};
