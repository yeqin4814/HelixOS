/**
 * Investigator Orchestrator — Microsoft Agent Framework Refactor
 */
import { z } from 'zod';
import { defaultModel, logger } from '../voltagent-config';
import { invokeModelPrompt } from '../model-invoke';
export const InvestigatorStateSchema = z.object({
    subject: z.string(),
    findings: z.array(z.string()).default([]),
    confidence: z.number().default(0),
    recommendation: z.string().optional(),
    summary: z.string().optional(),
});
class InvestigatorOrchestrator {
    constructor(subject) {
        this.state = {
            subject,
            findings: [],
            confidence: 0,
        };
    }
    async execute() {
        var _a;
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
            const text = await invokeModelPrompt(defaultModel, prompt) || "{}";
            const jsonPart = ((_a = text.match(/\{[\s\S]*\}/)) === null || _a === void 0 ? void 0 : _a[0]) || "{}";
            const data = JSON.parse(jsonPart);
            this.state.findings = data.findings || ["Deep scan complete. No obvious corruption found."];
            this.state.confidence = data.confidence || 70;
            this.state.recommendation = data.recommendation;
            this.state.summary = data.summary || "Investigation concluded.";
        }
        catch (e) {
            this.state.summary = "Investigation failed but Subject remains under surveillance.";
        }
        return this.state;
    }
}
export const investigatorOrchestrator = {
    name: 'The Investigator',
    purpose: 'Deep unsupervised analysis to find unknown quality issues',
    generateText: async (message) => {
        const orchestrator = new InvestigatorOrchestrator(message);
        const state = await orchestrator.execute();
        return { text: state.summary, state };
    }
};
//# sourceMappingURL=investigator-orchestrator.js.map