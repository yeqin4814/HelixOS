import { gatekeeperAgent, provisionerAgent, reviewerAgent } from './sub-agents';
import { MastraOrchestrator } from '../core/mastra-orchestrator';
// TODO: Fix missing access-workflow import path
// import { accessWorkflow } from '../mastra-pilot/orchestration/access-workflow';

class AccessOrchestrator extends MastraOrchestrator {
    constructor() {
        // TODO: Fix accessWorkflow parameter - currently undefined due to missing import
        super({} as any, 'access-agent', 'Access Agent');
    }

    public getSubAgents() {
        return [gatekeeperAgent, provisionerAgent, reviewerAgent];
    }

    public readonly purpose = 'Handles identity and access management across data assets';
    public readonly version = '2.0.0-MASTRA';
}

const orchestrator = new AccessOrchestrator();

export const accessPlatformOrchestrator = {
    name: orchestrator.agentName,
    purpose: orchestrator.purpose,
    version: orchestrator.version,
    getSubAgents: () => orchestrator.getSubAgents(),
    generateText: (message: string, options: { threadId?: string } = {}) => 
        orchestrator.execute(message, options.threadId)
};
