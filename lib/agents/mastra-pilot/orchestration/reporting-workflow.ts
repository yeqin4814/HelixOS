import { createStep, createWorkflow } from '@mastra/core/workflows';
import { z } from 'zod';
import { logger, defaultModel, reasoningModel } from '@/lib/agents/voltagent-config';

/**
 * Reporting Workflow (Mastra Implementation)
 * Automates Clinical Study Report (CSR) drafting, auditing, and signing.
 */

// 1. Step: CSR Drafting
const draftStep = createStep({
    id: 'csr-drafting',
    inputSchema: z.object({ studyId: z.string(), studyTitle: z.string(), results: z.any() }),
    outputSchema: z.object({ 
        abstract: z.string(),
        sections: z.array(z.object({
            id: z.string(),
            title: z.string(),
            content: z.string(),
            citations: z.array(z.string()),
            status: z.string()
        }))
    }),
    execute: async ({ inputData: input }) => {
        const result = await defaultModel.generate({
            prompt: `Generate a Clinical Study Report (CSR) draft for Study: ${input.studyTitle} (${input.studyId}). Results: ${JSON.stringify(input.results)}`,
            output: 'object',
            schema: z.object({
                abstract: z.string(),
                sections: z.array(z.object({
                    id: z.string(),
                    title: z.string(),
                    content: z.string(),
                    citations: z.array(z.string()),
                    status: z.literal('draft')
                }))
            })
        });
        return result.object;
    }
});

// 2. Step: Compliance Audit
const auditStep = createStep({
    id: 'csr-audit',
    inputSchema: z.any(),
    outputSchema: z.object({ 
        feedback: z.string(),
        complianceScore: z.number(),
        status: z.enum(['signing', 're-drafting'])
    }),
    execute: async ({ getStepResult }) => {
        const draft = getStepResult<{ sections: any }>('csr-drafting');
        const result = await reasoningModel.generate({
            prompt: `Audit the following CSR Draft for regulatory compliance and citation accuracy: ${JSON.stringify(draft?.sections)}`,
            output: 'object',
            schema: z.object({
                feedback: z.string(),
                complianceScore: z.number(),
                status: z.enum(['signing', 're-drafting'])
            })
        });
        return result.object;
    }
});

// 3. Step: Digital Signing
const signStep = createStep({
    id: 'csr-signing',
    inputSchema: z.any(),
    outputSchema: z.object({ signature: z.string(), finalStatus: z.string() }),
    execute: async ({ getInitData, getStepResult }) => {
        const init = getInitData<{ studyId: string }>();
        const audit = getStepResult<{ status: string }>('csr-audit');
        
        if (audit?.status !== 'signing') return { signature: '', finalStatus: 'failed' };
        
        const signature = `SIG-${init?.studyId?.substring(0, 8)}-${Date.now()}`;
        return { signature, finalStatus: 'completed' };
    }
});

// 4. Define Workflow
export const reportingWorkflow = createWorkflow({
    id: 'reporting-v2',
    inputSchema: z.object({ 
        studyId: z.string(), 
        studyTitle: z.string(), 
        results: z.any() 
    }),
    outputSchema: z.object({
        abstract: z.string(),
        sections: z.any(),
        complianceScore: z.number(),
        signature: z.string(),
        status: z.string()
    })
})
    .then(draftStep)
    .then(auditStep)
    .then(signStep)
    .commit();
