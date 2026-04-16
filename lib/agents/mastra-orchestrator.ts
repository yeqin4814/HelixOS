import { AbstractOrchestrator } from './core/abstract-orchestrator';
import { AgentRunContext } from './agent-middleware';
import { mastra } from '@/lib/agents/mastra-pilot/broker-workflow';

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

        // Correct Mastra SDK Execution Pattern (v1.10.0+): createRun() -> run.start()
        if (workflow) {
            const run = await workflow.createRun();
            const result: any = await run.start({ inputData: input });
            
            // Return stringified result for Helix Orchestrator compatibility
            return JSON.stringify({
                status: result.results?.['final-synthesis']?.status || 'COMPLETED',
                summary: result.results?.['final-synthesis']?.summary || 'Deep analysis execution finished.',
                mastraRunId: run.runId,
                raw: result
            });
        }

        return JSON.stringify({
            status: 'ERROR',
            summary: 'Deep analysis workflow not found.',
            mastraRunId: 'workflow-not-found'
        });
    }
    protected handleError(error: any, ctx: AgentRunContext): string {
        console.error(`[MastraOrchestrator] FAILURE: ${error}`);
        return JSON.stringify({ status: 'ERROR', message: error.message });
    }
}

// Singleton for registry
export const mastraOrchestrator = new MastraOrchestrator();
