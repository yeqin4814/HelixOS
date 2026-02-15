import { Agent, tool } from '@voltagent/core';
import { z } from 'zod';
import { defaultModel, reasoningModel, logger } from '../voltagent-config';

// =============================================================================
// Reporting Tools
// =============================================================================

export const regulatoryDraftingTool = tool({
    name: 'draft_csr_sections',
    description: 'Drafts Clinical Study Report (CSR) sections based on analysis results',
    parameters: z.object({
        sections: z.array(z.string()),
        analysisSummary: z.string(),
    }),
    execute: async (args) => {
        logger.info(`Drafting CSR sections: ${args.sections.join(', ')}`);
        return {
            draftedSections: args.sections.map(s => ({
                section: s,
                content: `[Drafted Content for ${s} based on analysis: ${args.analysisSummary.substring(0, 50)}...]`,
                alignment: "STROBE/ICH-E3 compliant",
            })),
        };
    },
});

// =============================================================================
// Reporting Agent
// =============================================================================

export const regulatoryReportingAgent = new Agent({
    name: 'Regulatory Reporting Agent',
    purpose: 'Automated drafting of CSRs, safety narratives, and submission artifacts',
    instructions: `You are the Regulatory Reporting Agent.
Your role is to translate complex evidence into submission-ready documents.
1. Draft CSR sections according to ICH-E3 standards.
2. Ensure reporting alignment with STROBE and CONSORT extensions for RWE.
3. Generate automated safety narratives for patient outliers.
4. Provide a high-level executive summary of study findings for internal CDO review.`,
    model: reasoningModel,
    tools: [regulatoryDraftingTool],
});
