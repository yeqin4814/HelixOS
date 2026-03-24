/**
 * JARVIS Orchestrator — LLM-driven CDO command interface
 *
 * Implements the AbstractOrchestrator and Graph Orchestration patterns.
 * Connects to the Graph Engine to generate structured UI cards.
 */

import { AbstractOrchestrator } from './core/abstract-orchestrator';
import { type AgentRunContext, runMiddlewareStage } from './agent-middleware';
import { type JarvisResponse } from './jarvis-schema';
import { logger } from './voltagent-config';

export class JarvisOrchestrator extends AbstractOrchestrator<JarvisResponse> {
  protected readonly agentId = 'jarvis-agent';
  public readonly agentName = 'JARVIS';

  /**
   * Implementation of the JARVIS graph execution loop.
   */
  protected async performWork(ctx: AgentRunContext, threadId: string): Promise<JarvisResponse> {
    const { runJarvisGraph } = await import('./orchestration/jarvis-graph');
    
    // Execute the Multi-Agent Graph
    const graphResult = (await runJarvisGraph(ctx.request, threadId)) as any;

    // Enrich context with intermediate graph results (Finding F3)
    ctx.intent = graphResult.intent;
    
    // Lifecycle Hook: afterClassify (Internal Trace)
    await runMiddlewareStage('afterClassify', this.pipeline, ctx);
    
    ctx.results = graphResult.agentResponses;

    return graphResult.finalResponse!;
  }

  /**
   * Structured error handling returning valid UI cards even during failures.
   */
  protected handleError(error: any, ctx: AgentRunContext): JarvisResponse {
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

// Singleton instance for the platform
const jarvis = new JarvisOrchestrator();

/**
 * Procedural bridge for backward compatibility (Finding F2)
 */
export async function processJarvisDirective(
    userMessage: string,
    context?: { currentView?: string; recentCards?: string[]; threadId?: string }
): Promise<JarvisResponse> {
    return jarvis.execute(userMessage, context?.threadId || "default-jarvis");
}

export async function generateDailyBriefing(): Promise<JarvisResponse> {
    return jarvis.execute(
        "Generate my daily briefing across all platform agents. Prioritize critical alerts and high-priority insights.",
        "briefing-thread"
    );
}
