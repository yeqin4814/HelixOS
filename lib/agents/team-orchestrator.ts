import { MastraOrchestrator } from './core/mastra-orchestrator';
import { type AgentRunContext } from './agent-middleware';
import { logger } from './voltagent-config';
import { teamWorkflow } from './mastra-pilot/orchestration/team-workflow';

export class TeamOrchestrator extends MastraOrchestrator {
    constructor() {
        super(teamWorkflow, 'team-agent', 'Team Orchestrator');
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
    public readonly version = '2.0.0-MASTRA';

    /**
     * Executes a complex cross-agent directive using the TeamGraph.
     * Incorporates an optional Socratic interview phase for ambiguous directives.
     */
    public async executeComplexDirective(directive: string, options: { interview?: boolean } = {}): Promise<any> {
        // Phase 1: Ambiguity Check / Socratic Interview (Custom logic before shim)
        if (options.interview) {
            const { runInterviewLoop } = await import('./semantic/sub-agents');
            // Logic to trigger the interviewerAgent loop before the main graph
        }

        const result = await this.execute(directive);
        
        // Extract specialized team fields
        return {
            plan: result.state.results?.['decompose']?.output?.plan || [],
            results: result.state.results?.['execute-tasks']?.output?.results || {},
            summary: result.text,
            metrics: result.state.results?.['execute-tasks']?.output?.metrics || {}
        };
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
}

import { registerTeamAgent } from './platform-agents';

export const teamOrchestrator = new TeamOrchestrator();
registerTeamAgent(teamOrchestrator);
