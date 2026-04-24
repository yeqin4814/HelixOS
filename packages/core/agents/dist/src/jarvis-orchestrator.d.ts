import { GraphOrchestrator } from './core/graph-orchestrator';
import { type AgentRunContext } from './agent-middleware';
import { type JarvisResponse } from './jarvis-schema';
import { type JarvisGraphType } from './orchestration/jarvis-graph';
export declare class JarvisOrchestrator extends GraphOrchestrator<JarvisGraphType, JarvisResponse> {
    protected readonly agentId = "jarvis-agent";
    readonly agentName = "JARVIS";
    constructor();
    protected mapContextToState(ctx: AgentRunContext): JarvisGraphType;
    protected mapStateToResult(state: JarvisGraphType, ctx: AgentRunContext): JarvisResponse;
    protected handleError(error: any, ctx: AgentRunContext): JarvisResponse;
}
/**
 * Procedural bridge for backward compatibility (Finding F2)
 */
export declare function processJarvisDirective(userMessage: string, context?: {
    currentView?: string;
    recentCards?: string[];
    threadId?: string;
}): Promise<JarvisResponse>;
export declare function generateDailyBriefing(): Promise<JarvisResponse>;
//# sourceMappingURL=jarvis-orchestrator.d.ts.map