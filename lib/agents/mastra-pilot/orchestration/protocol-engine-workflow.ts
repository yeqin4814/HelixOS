import { createStep, createWorkflow } from '@mastra/core/workflows';
import { z } from 'zod';
import { logger, defaultModel, reasoningModel, fastModel } from '@/lib/agents/voltagent-config';
import { 
    evidenceLibrarian, 
    medicalWriter, 
    integrityAuditor,
    tteFrameworkTool,
    regulatoryReportingAgent,
    studyDesignAgent
} from '@/lib/agents/evidence-agents';

/**
 * Protocol Engine Workflow (Mastra Implementation)
 * Orchestrates the full clinical protocol authoring lifecycle.
 */

// 1. Step: Decision Tree (Study Classification)
const decisionStep = createStep({
    id: 'protocol-decision',
    inputSchema: z.object({ draft: z.string() }),
    outputSchema: z.object({ 
        studyType: z.string(),
        methodology: z.string(),
        rationale: z.string()
    }),
    execute: async ({ inputData: input }) => {
        const result = await studyDesignAgent.generateText(`
            Analyze the following draft and classify study type and methodology based on clinical research standards.
            Draft: ${input.draft.substring(0, 2000)}
            
            Respond in JSON: { "studyType": "...", "methodology": "...", "rationale": "..." }
        `);
        const data = JSON.parse(result.text.match(/\{[\s\S]*\}/)?.[0] || '{}');
        return {
            studyType: data.studyType || 'interventional',
            methodology: data.methodology || 'RCT',
            rationale: data.rationale || ''
        };
    }
});

// 2. Step: TTE Planning (PICO/PECO)
const plannerStep = createStep({
    id: 'protocol-planner',
    inputSchema: z.object({ draft: z.string(), studyType: z.string() }),
    outputSchema: z.object({ pico: z.any() }),
    execute: async ({ inputData: input }) => {
        const result = await tteFrameworkTool.execute({ concept: input.draft });
        return { pico: result };
    }
});

// 3. Step: Literature Search (Researcher)
const researcherStep = createStep({
    id: 'protocol-researcher',
    inputSchema: z.object({ query: z.string() }),
    outputSchema: z.object({ findings: z.array(z.string()) }),
    execute: async ({ inputData: input }) => {
        const result = await (evidenceLibrarian as any).search({ query: input.query });
        return { findings: result.results || [] };
    }
});

// 4. Step: Protocol Drafting (Generator)
const generatorStep = createStep({
    id: 'protocol-generator',
    inputSchema: z.object({ 
        draft: z.string(), 
        studyType: z.string(), 
        methodology: z.string(), 
        pico: z.any(),
        findings: z.array(z.string())
    }),
    outputSchema: z.object({ content: z.string() }),
    execute: async ({ inputData: input }) => {
        const result = await medicalWriter.generateText(`
            Write a ${input.studyType} protocol using ${input.methodology}.
            Concept: ${input.draft}
            Framework: ${JSON.stringify(input.pico)}
            Findings: ${input.findings.join('\n\n')}
        `);
        return { content: result.text };
    }
});

// 5. Step: Compliance Audit (Critique)
const critiqueStep = createStep({
    id: 'protocol-critique',
    inputSchema: z.object({ content: z.string(), studyType: z.string() }),
    outputSchema: z.object({ notes: z.array(z.string()) }),
    execute: async ({ inputData: input }) => {
        const result = await integrityAuditor.generateText(`Audit this ${input.studyType} protocol draft: ${input.content}`);
        return { notes: [result.text] };
    }
});

// 6. Define Workflow
export const protocolEngineWorkflow = createWorkflow({
    id: 'protocol-engine-v2',
    inputSchema: z.object({ draft: z.string() }),
    outputSchema: z.object({
        studyType: z.string(),
        methodology: z.string(),
        content: z.string(),
        auditNotes: z.array(z.string())
    })
})
    .step(decisionStep)
    .step(plannerStep, {
        variables: {
            draft: { stepId: 'INIT', path: 'draft' },
            studyType: { stepId: 'protocol-decision', path: 'studyType' }
        }
    })
    .step(researcherStep, {
        variables: {
            query: { stepId: 'INIT', path: 'draft' }
        }
    })
    .step(generatorStep, {
        variables: {
            draft: { stepId: 'INIT', path: 'draft' },
            studyType: { stepId: 'protocol-decision', path: 'studyType' },
            methodology: { stepId: 'protocol-decision', path: 'methodology' },
            pico: { stepId: 'protocol-planner', path: 'pico' },
            findings: { stepId: 'protocol-researcher', path: 'findings' }
        }
    })
    .step(critiqueStep, {
        variables: {
            content: { stepId: 'protocol-generator', path: 'content' },
            studyType: { stepId: 'protocol-decision', path: 'studyType' }
        }
    })
    .commit();
