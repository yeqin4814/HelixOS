import { AbstractOrchestrator } from './core/abstract-orchestrator';
import { type AgentRunContext } from './agent-middleware';
export declare class TeamOrchestrator extends AbstractOrchestrator<any> {
    protected readonly agentId = "team-agent";
    readonly agentName = "Team Orchestrator";
    getSubAgents(): {
        name: string;
        purpose: string;
    }[];
    readonly purpose = "Coordinates cross-agent workflows for complex directives";
    readonly version = "3.0.0-LANGGRAPH";
    protected performWork(ctx: AgentRunContext, threadId: string): Promise<any>;
    /**
     * Executes a complex cross-agent directive.
     * Incorporates an optional Socratic interview phase for ambiguous directives.
     */
    executeComplexDirective(directive: string, options?: {
        interview?: boolean;
    }): Promise<any>;
    /**
     * Standard agent entry point.
     */
    generateText(prompt: string): Promise<{
        text: any;
        data: any;
    }>;
    protected handleError(error: any, ctx: AgentRunContext): any;
}
export declare const teamOrchestrator: TeamOrchestrator;
//# sourceMappingURL=team-orchestrator.d.ts.map