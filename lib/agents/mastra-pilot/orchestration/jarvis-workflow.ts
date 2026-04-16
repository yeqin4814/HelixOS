import { createStep, createWorkflow } from '@mastra/core/workflows';
import { z } from 'zod';
import { logger, defaultModel, fastModel } from '@/lib/agents/voltagent-config';
import { platformAgents } from '@/lib/agents/platform-agents';
import { JarvisResponseSchema, JARVIS_SYSTEM_PROMPT } from '@/lib/agents/jarvis-schema';

/**
 * JARVIS Workflow (Mastra Implementation)
 * The executive command center for the CDO.
 */

// 1. Step: Command Routing
const routeStep = createStep({
    id: 'jarvis-router',
    inputSchema: z.object({ query: z.string() }),
    outputSchema: z.object({ 
        intent: z.enum(['briefing', 'action', 'query', 'unknown']),
        agents: z.array(z.string())
    }),
    execute: async ({ inputData: input }) => {
        const result = await fastModel.generate({
            prompt: `CDO Command: "${input.query}". Identify intent and target agents (quality, access, kpi, policy, search, insights, team).`,
            output: 'object',
            schema: z.object({
                intent: z.enum(['briefing', 'action', 'query', 'unknown']),
                agents: z.array(z.string())
            })
        });
        return result.object;
    }
});

// 2. Step: Agent Dispatch
const dispatchStep = createStep({
    id: 'jarvis-dispatch',
    inputSchema: z.object({ query: z.string(), agents: z.array(z.string()) }),
    outputSchema: z.object({ responses: z.record(z.string(), z.any()) }),
    execute: async ({ inputData: input }) => {
        const responses: Record<string, any> = {};
        
        const tasks = input.agents.map(async (id: string) => {
            const agentKey = id.endsWith('-agent') ? id : `${id}-agent`;
            const agent = (platformAgents as any)[agentKey];
            if (!agent) return;
            
            try {
                const result = await agent.generateText(input.query);
                responses[id] = result;
            } catch (e) {
                responses[id] = { error: String(e) };
            }
        });
        
        await Promise.all(tasks);
        return { responses };
    }
});

// 3. Step: Briefing Synthesis
const synthesisStep = createStep({
    id: 'jarvis-synthesis',
    inputSchema: z.object({ query: z.string(), responses: z.any() }),
    outputSchema: JarvisResponseSchema,
    execute: async ({ inputData: input }) => {
        const result = await defaultModel.generate({
            prompt: `${JARVIS_SYSTEM_PROMPT}\n\nUSER REQUEST: "${input.query}"\nAGENT DATA: ${JSON.stringify(input.responses)}\n\nSynthesize into an executive briefing.`,
            output: 'object',
            schema: JarvisResponseSchema
        });
        return result.object;
    }
});

// 4. Define Workflow
export const jarvisWorkflow = createWorkflow({
    id: 'jarvis-v2',
    inputSchema: z.object({ query: z.string() }),
    outputSchema: z.object({
        intent: z.string(),
        summary: z.string(),
        cards: z.array(z.any()),
        followUps: z.array(z.string())
    })
})
    .step(routeStep)
    .step(dispatchStep, {
        variables: {
            query: { stepId: 'INIT', path: 'query' },
            agents: { stepId: 'jarvis-router', path: 'agents' }
        }
    })
    .step(synthesisStep, {
        variables: {
            query: { stepId: 'INIT', path: 'query' },
            responses: { stepId: 'jarvis-dispatch', path: 'responses' }
        }
    })
    .commit();
