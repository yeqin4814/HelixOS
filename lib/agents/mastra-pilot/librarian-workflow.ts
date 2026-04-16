import { Agent } from '@mastra/core/agent';
import { createStep, createWorkflow } from '@mastra/core/workflows';
import { z } from 'zod';
import { fastModel, defaultModel, reasoningModel, logger } from '@/lib/agents/voltagent-config';
import * as semanticTools from '@/lib/agents/semantic/tools';
import * as medicalMcp from '@/lib/agents/tools/medical-mcp';

/**
 * Librarian Workflow (Mastra Implementation)
 * Replaces the LangGraph Librarian for evidence discovery.
 */

// 1. Define the Discovery Agent
const discoveryPlannerAgent = new Agent({
    id: 'discovery-planner',
    name: 'Discovery Planner',
    instructions: `You are a Medical Evidence Planner. 
    Analyze the query and select search paths from the following registry:
    - pubmed: Scholarly literature.
    - trials: Clinical trials.
    - who_stats: Global health statistics.
    - drug_info: Detailed drug labeling and safety info (FDA/RxNorm).
    - medical_mcp: Use for deep multi-source research.
    
    Choose one or more that are most relevant. Return a comma-separated list.`,
    model: fastModel,
});

// 2. Define Steps (SRP: Each step handles one search domain)

const plannerStep = createStep({
    id: 'planner',
    inputSchema: z.object({ query: z.string() }),
    outputSchema: z.object({ paths: z.array(z.string()) }),
    execute: async ({ inputData: input }) => {
        logger.info(`[Mastra Librarian] Planning: ${input.query}`);
        const result = await discoveryPlannerAgent.generate(`Query: "${input.query}".`);
        const text = result.text.toLowerCase();
        
        // Strategy Pattern: Externalized path detection
        const availablePaths = ['pubmed', 'trials', 'who_stats', 'drug_info', 'medical_mcp'];
        const paths = availablePaths.filter(p => text.includes(p));
        
        return { paths: paths.length > 0 ? paths : ['pubmed'] };
    }
});

const pubmedStep = createStep({
    id: 'pubmed-search',
    inputSchema: z.object({ query: z.string(), enabled: z.boolean() }),
    outputSchema: z.object({ results: z.array(z.any()) }),
    execute: async ({ inputData: input }) => {
        if (!input.enabled) return { results: [] };
        return { results: await semanticTools.pubmedSearch.execute({ query: input.query }) || [] };
    }
});

const trialsStep = createStep({
    id: 'trials-search',
    inputSchema: z.object({ query: z.string(), enabled: z.boolean() }),
    outputSchema: z.object({ results: z.array(z.any()) }),
    execute: async ({ inputData: input }) => {
        if (!input.enabled) return { results: [] };
        return { results: await semanticTools.searchClinicalTrials.execute({ query: input.query }) || [] };
    }
});

const mcpStep = createStep({
    id: 'mcp-deep-research',
    inputSchema: z.object({ query: z.string(), enabled: z.boolean() }),
    outputSchema: z.object({ report: z.string() }),
    execute: async ({ inputData: input }) => {
        if (!input.enabled) return { report: '' };
        const result = await medicalMcp.medicalSearch.execute({ query: input.query }) as { result: string };
        return { report: result.report || result.result || 'No report generated.' };
    }
});

const synthesizerStep = createStep({
    id: 'synthesizer',
    inputSchema: z.object({ 
        query: z.string(),
        literature: z.array(z.any()),
        trials: z.array(z.any()),
        report: z.string()
    }),
    outputSchema: z.object({ synthesis: z.string() }),
    execute: async ({ inputData: input }) => {
        // DIP: Synthesis logic is isolated and depends on the schema, not the transport
        const { text } = await defaultModel.generate({
            prompt: `Synthesize medical evidence for: "${input.query}"
            
            Papers: ${input.literature.length} discovered.
            Trials: ${input.trials.length} discovered.
            Deep Assets: ${input.report ? 'Available' : 'None'}.
            
            Context: ${JSON.stringify(input.literature.slice(0, 3))}
            
            Provide a Study Design Blueprint.`
        });
        return { synthesis: text };
    }
});

// 3. Define Workflow (OCP: New parallel steps can be added to the array easily)
export const librarianWorkflow = createWorkflow({
    id: 'librarian-v2',
    inputSchema: z.object({ query: z.string() }),
    outputSchema: z.object({
        synthesis: z.string(),
        literatureCount: z.number(),
        trialsCount: z.number()
    })
})
    .step(plannerStep)
    .parallel([pubmedStep, trialsStep, mcpStep], {
        variables: {
            'pubmed-search': { 
                query: { stepId: 'INIT', path: 'query' },
                enabled: { stepId: 'planner', path: 'paths', transform: (p: string[]) => p.includes('pubmed') }
            },
            'trials-search': { 
                query: { stepId: 'INIT', path: 'query' },
                enabled: { stepId: 'planner', path: 'paths', transform: (p: string[]) => p.includes('trials') }
            },
            'mcp-deep-research': { 
                query: { stepId: 'INIT', path: 'query' },
                enabled: { stepId: 'planner', path: 'paths', transform: (p: string[]) => p.includes('medical_mcp') }
            }
        }
    })
    .step(synthesizerStep, {
        variables: {
            query: { stepId: 'INIT', path: 'query' },
            literature: { stepId: 'pubmed-search', path: 'results' },
            trials: { stepId: 'trials-search', path: 'results' },
            report: { stepId: 'mcp-deep-research', path: 'report' }
        }
    })
    .commit();
