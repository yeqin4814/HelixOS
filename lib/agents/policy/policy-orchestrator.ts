import { logger } from '../voltagent-config';
import { createAgentPipeline, runMiddlewareStage, createRunContext } from '../agent-middleware';
import { sentinelAgent, enforcerAgent, codifierAgent } from './sub-agents';

const pipeline = createAgentPipeline();

/**
 * Platform Adapter for Policy Engine
 */
export const policyPlatformOrchestrator: any = {
    name: 'Policy Agent',
    purpose: 'Manages policy lifecycle, compliance monitoring, and automated enforcement',
    version: '1.2.0',
    getSubAgents: () => [sentinelAgent, enforcerAgent, codifierAgent],
    generateText: async (message: string) => {
        logger.info(`[POLICY] INVOKING GRAPH -> Request: ${message}`);

        try {
            // Initialize Middleware Context
            const ctx = createRunContext('policy-agent', 'POLICY', message);
            await runMiddlewareStage('beforeRun', pipeline, ctx);

            const { policyWorkflow } = await import('../mastra-pilot/orchestration/policy-workflow');
            const run = await policyWorkflow.createRun();
            const graphResult: any = await run.start({ inputData: { query: message } });

            // Trace intent for middleware
            ctx.intent = graphResult.results?.['policy-router']?.output?.intent || 'unknown';
            await runMiddlewareStage('afterClassify', pipeline, ctx);

            // Finalize context
            ctx.results = graphResult.results?.['policy-execute']?.output?.results || {};
            await runMiddlewareStage('afterRun', pipeline, ctx);

            logger.info(`[POLICY] MASTRA COMPLETED -> Intent: ${ctx.intent}`);

            return {
                text: graphResult.results?.['policy-synthesis']?.output?.brief || 'Policy check completed.',
                state: graphResult
            };

        } catch (error) {
            logger.error(`[POLICY] Graph execution failed: ${error}`);
            return {
                text: `Policy check failed: ${error}`,
                state: { error: true }
            };
        }
    },
    execute: async (request: string) => {
        const { runPolicyGraph } = await import('../orchestration/policy-graph');
        return runPolicyGraph(request);
    }
};
;
