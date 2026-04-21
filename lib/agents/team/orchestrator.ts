import { GraphOrchestrator } from '../core/graph-orchestrator';
import { type AgentRunContext } from '../agent-middleware';
import { teamGraph, type TeamState } from './team-graph-v2';

export class TeamOrchestrator extends GraphOrchestrator<TeamState, any> {
    protected readonly agentId = 'team-agent';
    public readonly agentName = 'Team Orchestrator';

    constructor() {
        super(teamGraph);
    }

    protected mapContextToState(ctx: AgentRunContext): TeamState {
        return {
            directive: ctx.request,
            plan: [],
            results: {},
            metrics: null,
            finalResponse: null
        };
    }

    protected mapStateToResult(state: TeamState, ctx: AgentRunContext) {
        return state.finalResponse || { error: "Synthesis failed" };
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
    public readonly version = '3.0.0-GRAPH';

    /**
     * Executes a complex cross-agent directive using the TeamGraph.
     */
    public async executeComplexDirective(directive: string, options: { interview?: boolean } = {}): Promise<any> {
        // Phase 1: Ambiguity Check / Socratic Interview (Custom logic before shim)
        if (options.interview) {
            const { runInterviewLoop } = await import('../semantic/sub-agents');
            // Logic to trigger the interviewerAgent loop before the main graph
        }

        const result = await this.execute(directive);
        return result;
    }

    /**
     * Standard agent entry point.
     */
    public async generateText(prompt: string) {
        const result = await this.executeComplexDirective(prompt);
        return {
            text: result.summary,
            data: result
        };
    }

    protected handleError(error: any, ctx: AgentRunContext) {
        return { status: 'ERROR', message: error.message };
    }
}

import { registerTeamAgent } from '../platform-agents';

export const teamOrchestrator = new TeamOrchestrator();
registerTeamAgent(teamOrchestrator);
