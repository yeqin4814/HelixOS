import { createStep, createWorkflow } from '@mastra/core/workflows';
import { z } from 'zod';
import { logger, defaultModel, fastModel } from '@/lib/agents/voltagent-config';
import { marketplaceTools } from '@/lib/agents/marketplace/marketplace-tools';

/**
 * Marketplace Workflow (Mastra Implementation)
 * Provides tool-augmented orchestration for the data marketplace.
 */

// 1. Step: Marketplace Router (Tool Selection)
const routerStep = createStep({
    id: 'market-router',
    inputSchema: z.object({ query: z.string() }),
    outputSchema: z.object({ 
        toolName: z.string(),
        shouldCall: z.boolean()
    }),
    execute: async ({ inputData: input }) => {
        const toolsList = marketplaceTools.map(t => `- ${t.name}`).join('\n');
        const result = await fastModel.generate({
            prompt: `Marketplace Request: "${input.query}". 
            Available tools:
            ${toolsList}
            
            Specify exactly one tool name from the list, or "NONE" if you can answer directly.`,
        });
        
        const selection = result.text.trim();
        const tool = marketplaceTools.find(t => selection.includes(t.name));
        
        return { 
            toolName: tool ? tool.name : 'none',
            shouldCall: !!tool
        };
    }
});

// 2. Step: Tool Executor
const toolExecutorStep = createStep({
    id: 'tool-executor',
    inputSchema: z.any(),
    outputSchema: z.object({ results: z.any() }),
    execute: async ({ getInitData, getStepResult }) => {
        const init = getInitData<{ query: string }>();
        const router = getStepResult<{ toolName: string, shouldCall: boolean }>('market-router');

        if (!router?.shouldCall) return { results: null };
        
        const tool = marketplaceTools.find(t => t.name === router.toolName);
        if (!tool) return { results: null };
        
        logger.info(`[Mastra Market] Executing tool: ${tool.name}`);
        const results = await tool.execute({ query: init?.query });
        return { results };
    }
});

// 3. Step: Fulfiller (Synthesis)
const synthesisStep = createStep({
    id: 'market-synthesis',
    inputSchema: z.any(),
    outputSchema: z.object({ response: z.string() }),
    execute: async ({ getInitData, getStepResult }) => {
        const init = getInitData<{ query: string }>();
        const execution = getStepResult<{ results: any }>('tool-executor');

        const { text } = await defaultModel.generate({
            prompt: `Marketplace Query: ${init?.query}\nRetrieved Data: ${JSON.stringify(execution?.results)}\n\nAct as the Marketplace Concierge and provide a final fulfillment summary.`
        });
        return { response: text };
    }
});

// 4. Define Workflow
export const marketplaceWorkflow = createWorkflow({
    id: 'marketplace-v2',
    inputSchema: z.object({ query: z.string() }),
    outputSchema: z.object({
        intent: z.string(),
        fulfillment: z.string()
    })
})
    .then(routerStep)
    .then(toolExecutorStep)
    .then(synthesisStep)
    .commit();
