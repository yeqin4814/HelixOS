import { GraphOrchestrator } from './core/graph-orchestrator';
import { type AgentRunContext } from './agent-middleware';
import { type JarvisResponse } from './jarvis-schema';
import { logger } from './voltagent-config';
import { jarvisGraph, type JarvisGraphType } from './orchestration/jarvis-graph';

export class JarvisOrchestrator extends GraphOrchestrator<JarvisGraphType, JarvisResponse> {
  protected readonly agentId = 'jarvis-agent';
  public readonly agentName = 'JARVIS';

  constructor() {
    super(jarvisGraph);
  }

  protected mapContextToState(ctx: AgentRunContext): JarvisGraphType {
    return {
      request: ctx.request,
      threadId: ctx.runId, // Use runId as default thread mapping
      intent: 'unknown',
      agentResponses: {},
      cards: [],
      summary: '',
      suggestedFollowUps: [],
    } as any;
  }

  protected mapStateToResult(state: JarvisGraphType, ctx: AgentRunContext, threadId: string): JarvisResponse {
    void ctx;
    void threadId;
    if (state.finalResponse) {
      return state.finalResponse;
    }

    // Fallback if graph completes without a final synthesis
    return {
      cards: state.cards || [],
      summary: state.summary || 'Task completed without detailed summary.',
      suggestedFollowUps: state.suggestedFollowUps || [],
    };
  }

  protected handleError(error: any, ctx: AgentRunContext): JarvisResponse {
    void ctx;
    logger.error(`[JARVIS] Graph execution failed: ${error}`);
    return {
      cards: [{
        type: 'alert',
        priority: 'high',
        agentId: 'quality',
        title: 'JARVIS Graph Error',
        body: `Encountered connectivity issue with the Graph Engine. ${error}`,
        actionLabel: 'Retry',
        data: null,
        reasoning: null,
        timestamp: null,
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

