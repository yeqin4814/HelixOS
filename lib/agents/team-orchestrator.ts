import { logger } from './voltagent-config';
import { createAgentPipeline, runMiddlewareStage, createRunContext } from './agent-middleware';

const pipeline = createAgentPipeline();

/**
 * Team Orchestrator — The "Chief of Staff" agent.
 * 
 * Coordinates multi-agent workflows using TeamGraph.
 */
export class TeamOrchestrator {
    public readonly id = 'team-agent';
    public readonly name = 'Team Orchestrator';
    public readonly purpose = 'Coordinates cross-agent workflows for complex directives';
    public readonly version = '1.2.0';

    public getSubAgents() {
        return [
            { name: 'Interviewer', purpose: 'Socratic requirements gathering' },
            { name: 'Decomposer', purpose: 'Breaks directives into atomic tasks' },
            { name: 'Executor', purpose: 'Parallelized multi-agent execution' },
            { name: 'Synthesizer', purpose: 'Executive brief generation' }
        ];
    }

    /**
     * Executes a complex cross-agent directive using the TeamGraph.
     * Incorporates an optional Socratic interview phase for ambiguous directives.
     */
    public async executeComplexDirective(directive: string, options: { interview?: boolean } = {}): Promise<any> {
        logger.info(`[TEAM] INVOKING GRAPH -> Directive: ${directive} (Interview: ${options.interview || false})`);

        try {
            // Initialize Middleware Context
            const ctx = createRunContext('team-agent', 'TEAM', directive);
            await runMiddlewareStage('beforeRun', pipeline, ctx);

            // Phase 1: Ambiguity Check / Socratic Interview
            if (options.interview) {
                const { runInterviewLoop } = await import('./semantic/sub-agents');
                // Logic to trigger the interviewerAgent loop before the main graph
            }

            const { runTeamGraph } = await import('./orchestration/team-graph');
            const graphResult = (await runTeamGraph(directive)) as any;
            
            // ... (rest of the logic)

            // Trace intent for middleware
            ctx.intent = 'unknown'; // Intent discovery is part of the graph results
            await runMiddlewareStage('afterClassify', pipeline, ctx);

            // Finalize context
            ctx.results = graphResult.results;
            await runMiddlewareStage('afterRun', pipeline, ctx);

            logger.info(`[TEAM] GRAPH COMPLETED -> Summary generated.`);

            return {
                plan: graphResult.plan,
                results: graphResult.results,
                summary: graphResult.summary,
                metrics: graphResult.metrics
            };

        } catch (error) {
            logger.error(`[TEAM] Graph execution failed: ${error}`);
            return {
                plan: [],
                results: {},
                summary: `Team Orchestration failed: ${error}`,
                error: true
            };
        }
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
