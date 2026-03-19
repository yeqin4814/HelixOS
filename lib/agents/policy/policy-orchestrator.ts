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

            const { runPolicyGraph } = await import('../orchestration/policy-graph');
            const graphResult = (await runPolicyGraph(message)) as any;

            // Trace intent for middleware
            ctx.intent = graphResult.intent as any;
            await runMiddlewareStage('afterClassify', pipeline, ctx);

            // Finalize context
            ctx.results = graphResult.results;
            await runMiddlewareStage('afterRun', pipeline, ctx);

            logger.info(`[POLICY] GRAPH COMPLETED -> Intent: ${graphResult.intent}`);

            return {
                text: graphResult.finalResponse,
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
