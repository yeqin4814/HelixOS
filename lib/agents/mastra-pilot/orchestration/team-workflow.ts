import { Agent } from '@mastra/core/agent';
import { createStep, createWorkflow } from '@mastra/core/workflows';
import { z } from 'zod';
import { logger, defaultModel, fastModel, reasoningModel } from '@/lib/agents/voltagent-config';

/**
 * Team Orchestration Workflow (Mastra Implementation)
 * Replaces the LangGraph team-graph.ts.
 */

// 1. Planner Agent
const teamPlannerAgent = new Agent({
    id: 'team-planner',
    name: 'Team Planner',
    instructions: 'You are the Team Orchestrator. Decompose directives into parallelizable agent tasks.',
    model: reasoningModel,
});

// 2. Steps

const decomposeStep = createStep({
    id: 'decompose',
    inputSchema: z.object({ directive: z.string() }),
    outputSchema: z.object({ 
        plan: z.array(z.object({
            id: z.string(),
            agentId: z.enum(['quality', 'policy', 'access', 'kpi', 'search', 'insights', 'analytics', 'marketplace', 'registry', 'semantic']),
            task: z.string(),
            dependsOn: z.array(z.string()).optional()
        }))
    }),
    execute: async ({ inputData: input }) => {
        const result = await reasoningModel.generate({
            prompt: `You are the Team Orchestrator. Decompose directives into parallelizable agent tasks.
            Decompose this directive: "${input.directive}". 
            Return a JSON structure with "steps" matching the schema.`,
            output: 'object',
            schema: z.object({
                steps: z.array(z.object({
                    id: z.string(),
                    agentId: z.enum(['quality', 'policy', 'access', 'kpi', 'search', 'insights', 'analytics', 'marketplace', 'registry', 'semantic']),
                    task: z.string(),
                    dependsOn: z.array(z.string()).optional()
                }))
            })
        });
        return { plan: result.object.steps };
    }
});

const executeStep = createStep({
    id: 'execute-tasks',
    inputSchema: z.any(),
    outputSchema: z.object({ results: z.record(z.string(), z.any()), metrics: z.any() }),
    execute: async ({ getStepResult }) => {
        const decomp = getStepResult<{ plan: any[] }>('decompose');
        const plan = decomp?.plan || [];
        
        const startTime = Date.now();
        const { platformAgents } = await import('@/lib/agents/platform-agents');
        
        const independentTasks = plan.filter((s: any) => !s.dependsOn || s.dependsOn.length === 0);
        const dependentTasks = plan.filter((s: any) => s.dependsOn && s.dependsOn.length > 0);
        
        const execResults: Record<string, any> = {};

        // Parallel Execution
        const independentResults = await Promise.all(independentTasks.map(async (step: any) => {
            const agent = platformAgents[`${step.agentId}-agent` as keyof typeof platformAgents];
            if (!agent) return { [step.id]: "Agent not found" };
            try {
                const resp = await agent.generateText(step.task);
                return { [step.id]: resp };
            } catch (e) {
                return { [step.id]: `Error: ${e}` };
            }
        }));

        independentResults.forEach(r => Object.assign(execResults, r));

        // Sequential Execution (Dependent)
        for (const step of dependentTasks) {
            const agent = platformAgents[`${step.agentId}-agent` as keyof typeof platformAgents];
            if (!agent) continue;
            try {
                const resp = await agent.generateText(`${step.task} | Context: ${JSON.stringify(execResults)}`);
                execResults[step.id] = resp;
            } catch (e) {
                execResults[step.id] = `Error: ${e}`;
            }
        }

        return { 
            results: execResults,
            metrics: { latency: Date.now() - startTime, stepCount: plan.length }
        };
    }
});

const synthesizeStep = createStep({
    id: 'synthesize-brief',
    inputSchema: z.any(),
    outputSchema: z.object({ summary: z.string() }),
    execute: async ({ getInitData, getStepResult }) => {
        const init = getInitData<{ directive: string }>();
        const execution = getStepResult<{ results: any }>('execute-tasks');

        const { text } = await defaultModel.generate({
            prompt: `Directive: ${init?.directive}\nResults: ${JSON.stringify(execution?.results)}\n\nSynthesize an executive summary of the mission outcomes.`
        });
        return { summary: text };
    }
});

// 3. Define Workflow
export const teamWorkflow = createWorkflow({
    id: 'team-orchestration-v2',
    inputSchema: z.object({ directive: z.string() }),
    outputSchema: z.object({
        plan: z.array(z.any()),
        results: z.record(z.string(), z.any()),
        summary: z.string(),
        metrics: z.any()
    })
})
    .then(decomposeStep)
    .then(executeStep)
    .then(synthesizeStep)
    .commit();
