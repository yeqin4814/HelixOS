import { GraphOrchestrator } from './core/graph-orchestrator';
import { logger } from './voltagent-config';
import { jarvisGraph } from './orchestration/jarvis-graph';
export class JarvisOrchestrator extends GraphOrchestrator {
    constructor() {
        super(jarvisGraph);
        this.agentId = 'jarvis-agent';
        this.agentName = 'JARVIS';
    }
    mapContextToState(ctx) {
        return {
            request: ctx.request,
            threadId: ctx.runId, // Use runId as default thread mapping
            intent: 'unknown',
            agentResponses: {},
            cards: [],
            summary: '',
            suggestedFollowUps: [],
        };
    }
    mapStateToResult(state, ctx) {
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
    handleError(error, ctx) {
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
export async function processJarvisDirective(userMessage, context) {
    return jarvis.execute(userMessage, (context === null || context === void 0 ? void 0 : context.threadId) || "default-jarvis");
}
export async function generateDailyBriefing() {
    return jarvis.execute("Generate my daily briefing across all platform agents. Prioritize critical alerts and high-priority insights.", "briefing-thread");
}
//# sourceMappingURL=jarvis-orchestrator.js.map