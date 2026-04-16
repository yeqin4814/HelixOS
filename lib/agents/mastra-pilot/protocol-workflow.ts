import { createStep, createWorkflow } from '@mastra/core/workflows';
import { z } from 'zod';
import { logger } from '@/lib/agents/voltagent-config';
import * as agents from '@/lib/agents/evidence-agents';
import { librarianWorkflow } from './librarian-workflow';
import { Mastra } from '@mastra/core';

/**
 * Protocol Orchestrator Workflow (Mastra Implementation)
 * Replaces protocol-orchestrator-graph.ts (LangGraph).
 * 
 * Flow: Librarian (Evidence) -> Researcher (TTE Framework) -> Architect (Scenarios)
 */

// 1. Step: Librarian (Evidence Discovery)
const librarianStep = createStep({
    id: 'librarian-evidence',
    inputSchema: z.object({ concept: z.string() }),
    outputSchema: z.object({ 
        synthesis: z.string(),
        literature: z.array(z.any()),
        trials: z.array(z.any())
    }),
    execute: async ({ inputData: input }) => {
        logger.info(`[Protocol Workflow] Step 1: Discovery for ${input.concept}`);
        
        // Execute the Librarian Workflow
        const run = await librarianWorkflow.createRun();
        const result = await run.start({ inputData: { query: input.concept } });
        
        const synthesis = result.results?.['synthesizer']?.output?.synthesis || 'No synthesis generated.';
        const literature = result.results?.['pubmed-search']?.output?.results || [];
        const trials = result.results?.['trials-search']?.output?.results || [];

        return { synthesis, literature, trials };
    }
});

// 2. Step: Researcher (TTE Framework)
const researcherStep = createStep({
    id: 'researcher-tte',
    inputSchema: z.object({ 
        concept: z.string(),
        literature: z.array(z.any()) 
    }),
    outputSchema: z.object({ framework: z.any() }),
    execute: async ({ inputData: input }) => {
        logger.info(`[Protocol Workflow] Step 2: TTE Framework`);
        const enrichedConcept = `${input.concept}. RECENT EVIDENCE: ${JSON.stringify(input.literature.slice(0, 3))}`;
        const framework = await agents.tteFrameworkTool.execute({ concept: enrichedConcept });
        return { framework };
    }
});

// 3. Step: Architect (Scenario Architect)
const architectStep = createStep({
    id: 'architect-scenarios',
    inputSchema: z.object({ framework: z.any() }),
    outputSchema: z.object({ scenarios: z.array(z.any()) }),
    execute: async ({ inputData: input }) => {
        logger.info(`[Protocol Workflow] Step 3: Scenario Optionality`);
        const scenarios = await agents.scenarioTool.execute(input.framework);
        return { scenarios: scenarios || [] };
    }
});

// 4. Define Workflow
export const protocolWorkflow = createWorkflow({
    id: 'protocol-orchestrator-v2',
    inputSchema: z.object({ concept: z.string() }),
    outputSchema: z.object({
        framework: z.any(),
        scenarios: z.array(z.any()),
        summary: z.string()
    })
})
    .step(librarianStep)
    .step(researcherStep, {
        variables: {
            concept: { stepId: 'INIT', path: 'concept' },
            literature: { stepId: 'librarian-evidence', path: 'literature' }
        }
    })
    .step(architectStep, {
        variables: {
            framework: { stepId: 'researcher-tte', path: 'framework' }
        }
    })
    .commit();

// 5. Update Mastra Registry
// We append these to the main mastra instance if needed, or create a specific one
export const protocolMastra = new Mastra({
    workflows: {
        protocolOrchestrator: protocolWorkflow,
        librarian: librarianWorkflow
    }
});
