import { createStep, createWorkflow } from '@mastra/core/workflows';
import { z } from 'zod';
import { logger, defaultModel, reasoningModel, fastModel } from '@/lib/agents/voltagent-config';
import { semanticSubAgents } from '@/lib/agents/semantic/sub-agents';

/**
 * Semantic Workflow (Mastra Implementation)
 * Handles planning and execution of EASL (Extended Agent Semantic Logic).
 */

// 1. Step: Semantic Planning
const planStep = createStep({
    id: 'semantic-planner',
    inputSchema: z.object({ query: z.string() }),
    outputSchema: z.object({ 
        tasks: z.array(z.object({
            agentIntent: z.string(),
            objective: z.string()
        })),
        rationale: z.string()
    }),
    execute: async ({ inputData: input }) => {
        const result = await reasoningModel.generate({
            prompt: `Decompose into EASL tasks: "${input.query}"`,
            output: 'object',
            schema: z.object({
                tasks: z.array(z.object({
                    agentIntent: z.string(),
                    objective: z.string()
                })),
                rationale: z.string()
            })
        });
        return result.object;
    }
});

// 2. Step: Semantic Execution
const executionStep = createStep({
    id: 'semantic-executor',
    inputSchema: z.object({ tasks: z.any() }),
    outputSchema: z.object({ results: z.record(z.string(), z.string()) }),
    execute: async ({ inputData: input }) => {
        const tasks = input.tasks.slice(0, 2);
        const results: Record<string, string> = {};
        
        await Promise.all(tasks.map(async (task: any) => {
            const agent = semanticSubAgents.find(sa => sa.name.toLowerCase().includes(task.agentIntent.toLowerCase()));
            if (!agent) return;
            
            const message = await fastModel.generate({
                prompt: `You are the ${agent.name}. Task: ${task.objective}.`
            });
            results[task.agentIntent] = message.text;
        }));
        
        return { results };
    }
});

// 3. Step: Semantic Synthesis
const synthesisStep = createStep({
    id: 'semantic-synthesis',
    inputSchema: z.object({ query: z.string(), results: z.any() }),
    outputSchema: z.object({ summary: z.string() }),
    execute: async ({ inputData: input }) => {
        const result = await fastModel.generate({
            prompt: `Query: ${input.query}. Results: ${JSON.stringify(input.results)}. Provide a concise < 25 word synthesis.`
        });
        return { summary: result.text };
    }
});

// 4. Define Workflow
export const semanticWorkflow = createWorkflow({
    id: 'semantic-v2',
    inputSchema: z.object({ query: z.string() }),
    outputSchema: z.object({
        plan: z.any(),
        results: z.any(),
        summary: z.string()
    })
})
    .step(planStep)
    .step(executionStep, {
        variables: {
            tasks: { stepId: 'semantic-planner', path: 'tasks' }
        }
    })
    .step(synthesisStep, {
        variables: {
            query: { stepId: 'INIT', path: 'query' },
            results: { stepId: 'semantic-executor', path: 'results' }
        }
    })
    .commit();
