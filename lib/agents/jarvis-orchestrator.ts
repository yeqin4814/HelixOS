/**
 * JARVIS Orchestrator — LLM-driven CDO command interface
 *
 * Implements the AbstractOrchestrator and Graph Orchestration patterns.
 * Connects to the Graph Engine to generate structured UI cards.
 */

import { MastraOrchestrator } from './core/mastra-orchestrator';
import { type AgentRunContext } from './agent-middleware';
import { type JarvisResponse } from './jarvis-schema';
import { logger } from './voltagent-config';
import { jarvisWorkflow } from './mastra-pilot/orchestration/jarvis-workflow';

export class JarvisOrchestrator extends MastraOrchestrator {
  constructor() {
    super(jarvisWorkflow, 'jarvis-agent', 'JARVIS');
  }

  /**
   * Overriding extractTextResponse to handle Jarvis's complex UI card structure.
   */
  protected async performWork(ctx: AgentRunContext, threadId: string): Promise<JarvisResponse> {
    const result = await super.performWork(ctx, threadId);
    return result.state.results?.['jarvis-synthesis']?.output as JarvisResponse;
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
