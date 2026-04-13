import { calculatorAgent, forecasterAgent, alerterAgent } from './sub-agents';
import { MastraOrchestrator } from '../core/mastra-orchestrator';
import { kpiWorkflow } from '../mastra-pilot/orchestration/kpi-workflow';

class KPIOrchestrator extends MastraOrchestrator {
    constructor() {
        super(kpiWorkflow, 'kpi-agent', 'KPI Agent');
    }

    public getSubAgents() {
        return [calculatorAgent, forecasterAgent, alerterAgent];
    }

    public readonly purpose = 'Tracks governance metrics, generates reports, and provides insights';
    public readonly version = '2.0.0-MASTRA';
}

const orchestrator = new KPIOrchestrator();

export const kpiPlatformOrchestrator = {
    name: orchestrator.agentName,
    purpose: orchestrator.purpose,
    version: orchestrator.version,
    getSubAgents: () => orchestrator.getSubAgents(),
    generateText: (message: string, options: { threadId?: string } = {}) => 
        orchestrator.execute(message, options.threadId)
};
