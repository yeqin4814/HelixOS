import { GraphOrchestrator } from '../core/graph-orchestrator';
import { type AgentRunContext } from '../agent-middleware';
import { type JarvisResponse } from '../jarvis-schema';
import { logger } from '../voltagent-config';
import { jarvisGraph, type JarvisState } from './jarvis-graph';

/**
 * JARVIS Orchestrator — LangGraph-driven CDO Command Interface
 * 
 * Implements the executive reasoning loop for the Helix OS.
 * Migrated from Mastra to LangGraph for tighter integration with LangChain ecosystem.
 */
export class JarvisOrchestrator extends GraphOrchestrator<JarvisState, JarvisResponse> {
  protected readonly agentId = 'jarvis-agent';
  public readonly agentName = 'JARVIS';

  constructor() {
    super(jarvisGraph);
  }

  /**
   * Map Helix context to Jarvis Graph State
   */
  protected mapContextToState(ctx: AgentRunContext): JarvisState {
    return {
        query: ctx.request,
        intent: 'unknown',
        targetAgents: [],
        agentResponses: {},
        finalResponse: null
    };
  }

  /**
   * Extract final Jarvis executive response from Graph State
   */
  protected mapStateToResult(state: JarvisState, ctx: AgentRunContext): JarvisResponse {
    if (state.finalResponse) {
        return state.finalResponse;
    }

    return this.handleError("Synthesizer failed to produce a valid response", ctx);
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
        title: 'JARVIS Execution Error',
        body: `Transition from Mastra to LangGraph encountered a state mismatch. ${error}`,
        actionLabel: 'Check Blackwell Health',
      }],
      summary: 'JARVIS encountered a graph orchestration error.',
      suggestedFollowUps: ['Show agent health', 'Run diagnostics'],
    };
  }
}

// Singleton instance for the platform
const jarvis = new JarvisOrchestrator();

/**
 * Procedural bridge for backward compatibility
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
