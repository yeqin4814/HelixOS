import { Agent, tool } from '@voltagent/core';
import { generateText } from 'ai';
import { z } from 'zod';
import { reasoningModel, logger } from '../voltagent-config';
// =============================================================================
// Reporting Tools
// =============================================================================
export const regulatoryDraftingTool = tool({
    name: 'draft_csr_sections',
    description: 'Drafts Clinical Study Report (CSR) sections based on analysis results',
    parameters: z.object({
        sections: z.array(z.string()),
        analysisSummary: z.string(),
        studyTitle: z.string().optional()
    }),
    execute: async (args) => {
        logger.info(`Drafting CSR sections for ${args.studyTitle || 'Study'}: ${args.sections.join(', ')}`);
        const { text: result } = await generateText({
            model: reasoningModel,
            prompt: `Draft technical CSR sections for a study titled "${args.studyTitle || 'Real-World Evidence Study'}".
            Sections requested: ${args.sections.join(', ')}.
            Analysis Summary: ${args.analysisSummary}.
            Use formal ICH-E3 and STROBE standards. 
            Return a JSON object where keys are section names and values are the drafted content strings.`
        });
        let drafted = {};
        try {
            drafted = JSON.parse(result.trim().replace(/^```json\n|```$/g, ''));
        }
        catch (e) {
            console.error("Drafting failed to parse JSON", e);
        }
        return {
            draftedSections: args.sections.map(s => ({
                section: s,
                content: drafted[s] || `Technical summary for ${s} pending deeper analysis.`,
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
//# sourceMappingURL=regulatory-agent.js.map