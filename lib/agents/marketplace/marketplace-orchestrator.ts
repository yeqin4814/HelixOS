import { MastraOrchestrator } from '../core/mastra-orchestrator';
import { marketplaceWorkflow } from '../mastra-pilot/orchestration/marketplace-workflow';

class MarketplaceOrchestrator extends MastraOrchestrator {
    constructor() {
        super(marketplaceWorkflow, 'marketplace-agent', 'Marketplace Agent');
    }

    public getSubAgents() {
        return [];
    }

    public readonly purpose = 'Strategic Concierge for data asset procurement and fit-for-purpose scoring';
    public readonly version = '2.0.0-MASTRA';
}

const orchestrator = new MarketplaceOrchestrator();

export const marketplacePlatformOrchestrator: any = {
    name: orchestrator.agentName,
    purpose: orchestrator.purpose,
    version: orchestrator.version,
    getSubAgents: () => orchestrator.getSubAgents(),
    generateText: (message: string, options: { threadId?: string } = {}) => 
        orchestrator.execute(message, options.threadId)
};

export const marketplaceAgent = marketplacePlatformOrchestrator;

