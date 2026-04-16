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
    inputSchema: z.any(),
    outputSchema: z.object({ results: z.array(z.any()) }),
    execute: async ({ getInitData, getStepResult }) => {
        const init = getInitData<{ query: string }>();
        const planner = getStepResult<{ paths: string[] }>('planner');
        const enabled = planner?.paths?.includes('pubmed');
        if (!enabled || !semanticTools.pubmedSearch) return { results: [] };
        return { results: await (semanticTools.pubmedSearch as any).execute({ query: init.query }) || [] };
    }
});

const trialsStep = createStep({
    id: 'trials-search',
    inputSchema: z.any(),
    outputSchema: z.object({ results: z.array(z.any()) }),
    execute: async ({ getInitData, getStepResult }) => {
        const init = getInitData<{ query: string }>();
        const planner = getStepResult<{ paths: string[] }>('planner');
        const enabled = planner?.paths?.includes('trials');
        if (!enabled || !semanticTools.searchClinicalTrials) return { results: [] };
        return { results: await (semanticTools.searchClinicalTrials as any).execute({ query: init.query }) || [] };
    }
});

const mcpStep = createStep({
    id: 'mcp-deep-research',
    inputSchema: z.any(),
    outputSchema: z.object({ report: z.string() }),
    execute: async ({ getInitData, getStepResult }) => {
        const init = getInitData<{ query: string }>();
        const planner = getStepResult<{ paths: string[] }>('planner');
        const enabled = planner?.paths?.includes('medical_mcp');
        if (!enabled || !medicalMcp.medicalSearch) return { report: '' };
        const result = await (medicalMcp.medicalSearch as any).execute({ query: init.query });
        return { report: result?.report || result?.result || 'No report generated.' };
    }
});

const synthesizerStep = createStep({
    id: 'synthesizer',
    inputSchema: z.any(),
    outputSchema: z.object({ synthesis: z.string(), literatureCount: z.number(), trialsCount: z.number() }),
    execute: async ({ getInitData, getStepResult }) => {
        const init = getInitData<{ query: string }>();
        const pubmed = getStepResult<{ results: any[] }>('pubmed-search');
        const trials = getStepResult<{ results: any[] }>('trials-search');
        const mcp = getStepResult<{ report: string }>('mcp-deep-research');

        const { text } = await defaultModel.generate({
            prompt: `Synthesize medical evidence for: "${init.query}"
            
            Papers: ${pubmed?.results?.length || 0} discovered.
            Trials: ${trials?.results?.length || 0} discovered.
            Deep Assets: ${mcp?.report ? 'Available' : 'None'}.
            
            Provide a Study Design Blueprint.`
        });
        return { 
            synthesis: text,
            literatureCount: pubmed?.results?.length || 0,
            trialsCount: trials?.results?.length || 0
        };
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
    .then(plannerStep)
    .parallel([pubmedStep, trialsStep, mcpStep])
    .then(synthesizerStep)
    .commit();
