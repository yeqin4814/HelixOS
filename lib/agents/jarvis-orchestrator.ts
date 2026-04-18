/**
 * JARVIS Orchestrator — LLM-driven CDO command interface
 *
 * Implements the AbstractOrchestrator pattern.
 * Pending migration from Mastra to LangGraph.
 */

import { AbstractOrchestrator } from './core/abstract-orchestrator';
import { type AgentRunContext } from './agent-middleware';
import { type JarvisResponse } from './jarvis-schema';
import { logger } from './voltagent-config';

export class JarvisOrchestrator extends AbstractOrchestrator<JarvisResponse> {
  protected readonly agentId = 'jarvis-agent';
  public readonly agentName = 'JARVIS';

  protected async performWork(ctx: AgentRunContext, threadId: string): Promise<JarvisResponse> {
    logger.info(`[JARVIS] Pending LangGraph migration — returning stub response`);
    return {
      cards: [{
        type: 'alert',
        priority: 'medium',
        agentId: 'jarvis',
        title: 'JARVIS Migration Notice',
        body: 'JARVIS is pending migration to LangGraph. Workflow execution is temporarily unavailable.',
        actionLabel: 'Retry',
      }],
      summary: 'JARVIS is pending migration to LangGraph.',
      suggestedFollowUps: ['Show agent health', 'Run diagnostics'],
    };
  }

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
