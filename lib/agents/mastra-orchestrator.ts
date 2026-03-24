import { AbstractOrchestrator } from './core/abstract-orchestrator';
import { AgentRunContext } from './agent-middleware';
import { mastra } from '@/lib/mastra-pilot/broker-workflow';

/**
 * MastraOrchestrator (Phase 5: Unification)
 * 
 * Shims the Mastra workflow engine into the Helix OS AbstractOrchestrator lifecycle.
 * This ensures that Deep Analysis tasks receive the same telemetry, guardrails,
 * and middleware processing as standard VoltAgent runs.
 */
export class MastraOrchestrator extends AbstractOrchestrator<string> {
    protected readonly agentId = 'Mastra-EASL-Orchestrator';
    public readonly agentName = 'Mastra-EASL-Orchestrator';
    public readonly role = 'Deep Reasoning & Policy Execution';

    /**
     * Executes the Mastra deepAnalysis workflow within the standard lifecycle.
     */
    protected async performWork(context: AgentRunContext): Promise<string> {
        const workflow = mastra.getWorkflow('deepAnalysis');
        
        // Extract parameters from context (mapping Helix context to Mastra schema)
        const input = {
            query: context.request || 'Deep Analysis Request',
            assets: (context as any).assets || []
        };

        // Mastra execute returns the output schema result directly in some versions, 
        // or a run object in others. Using any to unblock specific SDK versioning details.
        const run: any = await workflow.execute({ input });
        
        return JSON.stringify({
            status: run.status || 'COMPLETED',
            summary: run.summary || 'Deep analysis complete.',
            mastraRunId: run.runId || 'direct-exec'
        });
    }

    protected handleError(error: any, ctx: AgentRunContext): string {
        console.error(`[MastraOrchestrator] FAILURE: ${error}`);
        return JSON.stringify({ status: 'ERROR', message: error.message });
    }
}

// Singleton for registry
export const mastraOrchestrator = new MastraOrchestrator();
