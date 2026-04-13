import { MastraOrchestrator } from '../core/mastra-orchestrator';
import { qualityWorkflow } from '../mastra-pilot/orchestration/quality-workflow';
import { watchmanOrchestrator } from './watchman-orchestrator';
import { auditorOrchestrator } from './auditor-orchestrator';
import { investigatorOrchestrator } from './investigator-orchestrator';
import { diagnosticianAgent, governorAgent } from './sub-agents';

class QualityOrchestrator extends MastraOrchestrator {
    constructor() {
        super(qualityWorkflow, 'quality-agent', 'Quality Agent');
    }

    public getSubAgents() {
        return [watchmanOrchestrator, auditorOrchestrator, investigatorOrchestrator, diagnosticianAgent, governorAgent];
    }

    public readonly purpose = 'Orchestrates data quality monitoring, validation, anomaly detection, and reporting';
    public readonly version = '2.0.0-MASTRA';
}

const orchestrator = new QualityOrchestrator();

export const qualityPlatformOrchestrator = {
    name: orchestrator.agentName,
    purpose: orchestrator.purpose,
    version: orchestrator.version,
    getSubAgents: () => orchestrator.getSubAgents(),
    generateText: (message: string, options: { threadId?: string } = {}) => 
        orchestrator.execute(message, options.threadId)
};
