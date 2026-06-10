import { GraphOrchestrator } from './core/graph-orchestrator';
import { type AgentRunContext } from './agent-middleware';
import { logger } from './voltagent-config';
import { teamGraph, type TeamGraphType } from './orchestration/team-graph';
import { registerTeamAgent } from './platform-agents';

export class TeamOrchestrator extends GraphOrchestrator<TeamGraphType, any> {
    protected readonly agentId = 'team-agent';
    public readonly agentName = 'Team Orchestrator';

    constructor() {
        super(teamGraph);
    }

    public getSubAgents() {
        return [
            { name: 'Interviewer', purpose: 'Socratic requirements gathering' },
            { name: 'Decomposer', purpose: 'Breaks directives into atomic tasks' },
            { name: 'Executor', purpose: 'Parallelized multi-agent execution' },
            { name: 'Synthesizer', purpose: 'Executive brief generation' }
        ];
    }

    public readonly purpose = 'Coordinates cross-agent workflows for complex directives';
    public readonly version = '3.1.0-GRAPH-HARDENED';

    protected mapContextToState(ctx: AgentRunContext): TeamGraphType {
        return {
            messages: [],
            requestId: ctx.runId || ctx.requestId,
            directive: ctx.request,
            plan: [],
            results: {},
            auditTrail: [],
            finalResponse: ''
        } as any;
    }

    protected mapStateToResult(state: TeamGraphType, ctx: AgentRunContext, threadId: string): any {
        void ctx;
        return {
            text: state.finalResponse || state.summary || 'Team orchestration complete.',
            directive: state.directive,
            plan: state.plan,
            results: state.results,
            summary: state.summary,
            metrics: state.metrics,
            auditTrail: state.auditTrail,
            threadId,
            state
        };
    }

    /**
     * Executes a complex cross-agent directive.
     * Incorporates an optional Socratic interview phase for ambiguous directives.
     */
    public async executeComplexDirective(directive: string, options: { interview?: boolean; threadId?: string } = {}): Promise<any> {
        if (options.interview) {
            await import('./semantic/sub-agents');
        }

        const result = await this.execute(directive, options.threadId);

        // Preserve the structured graph output (plan, results, metrics, auditTrail)
        // so downstream callers (e.g. nexus-blueprints) can read what the team graph
        // actually produced. Previously this returned empty {plan:[], results:{}, metrics:{}}
        // which silently negated the migration.
        return {
            plan: result.plan ?? [],
            results: result.results ?? {},
            summary: result.text ?? result.summary,
            metrics: result.metrics ?? {},
            auditTrail: result.auditTrail ?? [],
            threadId: result.threadId,
        };
    }

    /**
     * Standard agent entry point.
     */
    public async generateText(prompt: string, options: { threadId?: string } = {}) {
        const result = await this.executeComplexDirective(prompt, { threadId: options.threadId });
        return {
            text: result.summary,
            data: result
        };
    }

    protected handleError(error: any, ctx: AgentRunContext): any {
        logger.error(`[${this.agentName}] Failed: ${error}`);
        return { text: `${this.agentName} encountered an error.`, error: error.message, traces: ctx.traces };
    }
}

export const teamOrchestrator = new TeamOrchestrator();
registerTeamAgent(teamOrchestrator);
