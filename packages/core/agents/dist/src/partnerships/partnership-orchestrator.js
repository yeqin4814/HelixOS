import { z } from 'zod';
import { generateText } from 'ai';
import { defaultModel, reasoningModel, logger } from '../voltagent-config';
import { capabilityEvaluatorAgent, partnershipScorerAgent, partnershipOrchestratorAgent } from './sub-agents';
export const PartnershipStateSchema = z.object({
    reviewId: z.string(),
    vendorId: z.string(),
    intent: z.enum(['score_capabilities', 'score_partnership', 'remediate_relationship', 'sentiment_scan', 'outreach', 'unknown']),
    request: z.string(),
    results: z.record(z.string(), z.any()).default({}),
    finalResponse: z.string().optional(),
});
class PartnershipOrchestrator {
    constructor(request, vendorId, parsedIntent) {
        this.state = {
            reviewId: crypto.randomUUID(),
            vendorId,
            request,
            intent: parsedIntent || 'unknown',
            results: {},
        };
    }
    async classifyIntent() {
        if (this.state.intent !== 'unknown') {
            return; // Already known from direct server action payload
        }
        const prompt = `
            You are the Strategic Partnership Router.
            Classify the intent of the following request into one of these categories:
            - score_capabilities
            - score_partnership
            - remediate_relationship
            - unknown
            
            REQUEST: "${this.state.request}"
            Respond with ONLY the intent name in lowercase.
        `;
        try {
            const { text } = await generateText({
                model: reasoningModel,
                prompt,
                system: "You categorize data partnership tasks."
            });
            const rawIntent = text.toLowerCase().trim();
            this.state.intent = ['score_capabilities', 'score_partnership', 'remediate_relationship'].includes(rawIntent) ? rawIntent : 'unknown';
        }
        catch (e) {
            logger.warn(`Partnership Intent classification failed: ${e}`);
            this.state.intent = 'unknown';
        }
    }
    async dispatch() {
        try {
            switch (this.state.intent) {
                case 'score_capabilities':
                    this.state.results.capabilities = await capabilityEvaluatorAgent.generateText(this.state.request);
                    break;
                case 'score_partnership':
                case 'sentiment_scan':
                    this.state.results.partnership = await partnershipScorerAgent.generateText(this.state.request);
                    break;
                case 'remediate_relationship':
                case 'outreach':
                    this.state.results.remediation = await partnershipOrchestratorAgent.generateText(this.state.request);
                    break;
                default:
                    this.state.results.general = "Partnership task initiated but undefined structure.";
            }
        }
        catch (e) {
            logger.error(`Partnership dispatch failed: ${e}`);
        }
    }
    async synthesis() {
        var _a, _b, _c;
        // FAST-PATH: If the sub-agent executed successfully and returned text, use it directly. 
        // This skips an entirely redundant 10-20 second LLM evaluation.
        const delegateText = ((_a = this.state.results.capabilities) === null || _a === void 0 ? void 0 : _a.text) ||
            ((_b = this.state.results.partnership) === null || _b === void 0 ? void 0 : _b.text) ||
            ((_c = this.state.results.remediation) === null || _c === void 0 ? void 0 : _c.text);
        if (delegateText) {
            this.state.finalResponse = delegateText;
            return;
        }
        const prompt = `
            You are the Strategic Partnership Manager.
            Synthesize a response for: "${this.state.request}"
            Results from delegates: ${JSON.stringify(this.state.results)}
        `;
        try {
            const { text } = await generateText({
                model: defaultModel,
                prompt,
                system: "Synthesize all partnership data into an executive summary."
            });
            this.state.finalResponse = text || "Partnership evaluation complete.";
        }
        catch (e) {
            this.state.finalResponse = "Partnership processing failed to synthesize.";
        }
    }
    async run() {
        await this.classifyIntent();
        await this.dispatch();
        await this.synthesis();
        return this.state;
    }
}
export const vendorPartnershipOrchestrator = {
    name: 'Strategic Partnership Flow',
    purpose: 'Coordinates multi-dimensional evaluation and remediation of data providers.',
    generateText: async (message, vendorId = 'v-000', parsedIntent) => {
        const orchestrator = new PartnershipOrchestrator(message, vendorId, parsedIntent);
        const state = await orchestrator.run();
        return { text: state.finalResponse, state };
    }
};
//# sourceMappingURL=partnership-orchestrator.js.map