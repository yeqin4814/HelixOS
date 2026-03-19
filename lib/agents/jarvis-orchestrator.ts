/**
 * JARVIS Orchestrator — LLM-driven CDO command interface
 *
 * Connects to Clinivisa-served LLM to generate structured UI cards
 * (not just text responses). The LLM returns typed payloads that
 * the Modal Theater renders as dynamic briefing cards, agent panels,
 * and investigation results.
 *
 * SRP: This file handles LLM invocation and structured output parsing.
 * OCP: New card types can be added to the schema without modifying orchestration.
 * DIP: Uses the platform's model-invoke abstraction (not direct HTTP).
 */

import { logger } from './voltagent-config';
import { createAgentPipeline, runMiddlewareStage, createRunContext } from './agent-middleware';
import { type JarvisResponse } from './jarvis-schema';

const pipeline = createAgentPipeline();

/**
 * Process a CDO directive through JARVIS via Graph Orchestration
 */
export async function processJarvisDirective(
    userMessage: string,
    context?: { currentView?: string; recentCards?: string[]; threadId?: string }
): Promise<JarvisResponse> {
    const threadId = context?.threadId || "default-jarvis";
    logger.info(`[JARVIS] INVOKING GRAPH -> Thread: ${threadId}`);

    try {
        // Initialize Middleware Context
        const ctx = createRunContext('jarvis-agent', 'JARVIS', userMessage);
        await runMiddlewareStage('beforeRun', pipeline, ctx);

        const { runJarvisGraph } = await import('./orchestration/jarvis-graph');
        const graphResult = (await runJarvisGraph(userMessage, threadId)) as any;

        // Trace intent for middleware
        ctx.intent = graphResult.intent;
        await runMiddlewareStage('afterClassify', pipeline, ctx);

        // Finalize context
        ctx.results = graphResult.agentResponses;
        await runMiddlewareStage('afterRun', pipeline, ctx);

        logger.info(`[JARVIS] GRAPH COMPLETED -> Intent: ${graphResult.intent}`);

        return graphResult.finalResponse!;

    } catch (error) {
        logger.error(`[JARVIS] Graph execution failed: ${error}`);
        return {
            cards: [{
                type: 'alert',
                priority: 'high',
                agentId: 'quality',
                title: 'JARVIS Graph Error',
                body: `Encountered connectivity issue with the Graph Engine. ${error}`,
                actionLabel: 'Retry',
            }],
            summary: 'JARVIS encountered a graph orchestration error.',
            suggestedFollowUps: ['Show agent health', 'Run diagnostics'],
        };
    }
}

/**
 * Generate a daily briefing for the CDO
 */
export async function generateDailyBriefing(): Promise<JarvisResponse> {
    return processJarvisDirective(
        "Generate my daily briefing across all platform agents. Prioritize critical alerts and high-priority insights.",
        { currentView: 'briefing' }
    );
}
