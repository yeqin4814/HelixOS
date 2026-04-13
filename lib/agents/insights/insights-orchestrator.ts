import { MastraOrchestrator } from '../core/mastra-orchestrator';
import { insightsWorkflow } from '../mastra-pilot/orchestration/insights-workflow';

class InsightsOrchestratorShim extends MastraOrchestrator {
    constructor() {
        super(insightsWorkflow, 'insights-agent', 'Insights Agent');
    }

    public getSubAgents() {
        return [];
    }

    public readonly purpose = 'Strategic AI Concierge for analytical stencils and on-demand simulations';
    public readonly version = '1.2.0-MASTRA';
}

const orchestrator = new InsightsOrchestratorShim();

export const insightsPlatformOrchestrator: any = {
    name: orchestrator.agentName,
    purpose: orchestrator.purpose,
    version: orchestrator.version,
    getSubAgents: () => orchestrator.getSubAgents(),
    generateText: (message: string, options: { threadId?: string } = {}) => 
        orchestrator.execute(message, options.threadId)
};

/**
 * InsightsOrchestrator Class Wrapper (Legacy/Direct API)
 */
export class InsightsOrchestrator {
    private request: string;

    constructor(request: string) {
        this.request = request;
    }

    async run() {
        try {
            const { runInsightsGraph } = await import('../orchestration/insights-graph');
            return await runInsightsGraph(this.request);
        } catch (error) {
            console.error("[INSIGHTS ORCHESTRATOR] Graph failure:", error);
            throw error;
        }
    }
}
