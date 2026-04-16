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
    inputSchema: z.any(),
    outputSchema: z.object({ pico: z.any() }),
    execute: async ({ getInitData }) => {
        const init = getInitData<{ draft: string }>();
        const result = await tteFrameworkTool.execute({ concept: init?.draft });
        return { pico: result };
    }
});

// 3. Step: Literature Search (Researcher)
const researcherStep = createStep({
    id: 'protocol-researcher',
    inputSchema: z.any(),
    outputSchema: z.object({ findings: z.array(z.string()) }),
    execute: async ({ getInitData }) => {
        const init = getInitData<{ draft: string }>();
        const result = await (evidenceLibrarian as any).search({ query: init?.draft });
        return { findings: result.results || [] };
    }
});

// 4. Step: Protocol Drafting (Generator)
const generatorStep = createStep({
    id: 'protocol-generator',
    inputSchema: z.any(),
    outputSchema: z.object({ content: z.string() }),
    execute: async ({ getInitData, getStepResult }) => {
        const init = getInitData<{ draft: string }>();
        const decision = getStepResult<{ studyType: string, methodology: string }>('protocol-decision');
        const planner = getStepResult<{ pico: any }>('protocol-planner');
        const researcher = getStepResult<{ findings: string[] }>('protocol-researcher');

        const result = await medicalWriter.generateText(`
            Write a ${decision?.studyType} protocol using ${decision?.methodology}.
            Concept: ${init?.draft}
            Framework: ${JSON.stringify(planner?.pico)}
            Findings: ${researcher?.findings?.join('\n\n')}
        `);
        return { content: result.text };
    }
});

// 5. Step: Compliance Audit (Critique)
const critiqueStep = createStep({
    id: 'protocol-critique',
    inputSchema: z.any(),
    outputSchema: z.object({ notes: z.array(z.string()) }),
    execute: async ({ getStepResult }) => {
        const decision = getStepResult<{ studyType: string }>('protocol-decision');
        const generator = getStepResult<{ content: string }>('protocol-generator');

        const result = await integrityAuditor.generateText(`Audit this ${decision?.studyType} protocol draft: ${generator?.content}`);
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
    .then(decisionStep)
    .then(plannerStep)
    .then(researcherStep)
    .then(generatorStep)
    .then(critiqueStep)
    .commit();
