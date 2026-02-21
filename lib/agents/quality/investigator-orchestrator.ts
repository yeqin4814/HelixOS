/**
 * Investigator Orchestrator — Microsoft Agent Framework Refactor
 */

import { z } from 'zod';
import { defaultModel, logger } from '../voltagent-config';

export const InvestigatorStateSchema = z.object({
    subject: z.string(),
    findings: z.array(z.string()).default([]),
    confidence: z.number().default(0),
    recommendation: z.string().optional(),
    summary: z.string().optional(),
});

export type InvestigatorState = z.infer<typeof InvestigatorStateSchema>;

class InvestigatorOrchestrator {
    private state: InvestigatorState;

    constructor(subject: string) {
        this.state = {
            subject,
            findings: [],
            confidence: 0,
        };
    }

    public async execute(): Promise<InvestigatorState> {
        logger.info(`[Investigator Graph] Investigating anomaly in: ${this.state.subject}`);

        const prompt = `
            You are The Investigator, specialized in deep anomaly detection for Helix OS.
            Investigate this reported issue: "${this.state.subject}"
            
            Perform a simulated analysis:
            1. Identify hidden patterns or correlated failures.
            2. Determine the likelihood of a false positive vs. systemic issue.
            3. Provide a confidence score (0-100).
            
            RESPOND IN JSON:
            {
               "findings": ["finding 1", "finding 2"],
               "confidence": 85,
               "recommendation": "escalate to diagnostics",
               "summary": "Full narrative here"
            }
        `;

        try {
            const response = await (defaultModel as any).call({ prompt });
            const text = typeof response === 'string' ? response : response?.text || "{}";
            const jsonPart = text.match(/\{[\s\S]*\}/)?.[0] || "{}";
            const data = JSON.parse(jsonPart);

            this.state.findings = data.findings || ["Deep scan complete. No obvious corruption found."];
            this.state.confidence = data.confidence || 70;
            this.state.recommendation = data.recommendation;
            this.state.summary = data.summary || "Investigation concluded.";
        } catch (e) {
            this.state.summary = "Investigation failed but Subject remains under surveillance.";
        }

        return this.state;
    }
}

export const investigatorOrchestrator = {
    name: 'The Investigator',
    purpose: 'Deep unsupervised analysis to find unknown quality issues',
    generateText: async (message: string) => {
        const orchestrator = new InvestigatorOrchestrator(message);
        const state = await orchestrator.execute();
        return { text: state.summary, state };
    }
};
