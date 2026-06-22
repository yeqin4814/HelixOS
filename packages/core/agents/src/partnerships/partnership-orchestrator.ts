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

export type PartnershipState = z.infer<typeof PartnershipStateSchema>;

class PartnershipOrchestrator {
    private state: PartnershipState;

    constructor(request: string, vendorId: string, parsedIntent?: string) {
        this.state = {
            reviewId: crypto.randomUUID(),
            vendorId,
            request,
            intent: (parsedIntent as any) || 'unknown',
            results: {},
        };
    }

    private async classifyIntent() {
        if (this.state.intent !== 'unknown') {
            return; // Already known from direct server action payload
        }

        const prompt = `
            You are the Strategic Partnership Router.
            Classify the intent of the following request into one of these categories:
            - score_capabilities
            - score_partnership
            - remediate_relationship
            - sentiment_scan
            - outreach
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
            const validIntents = ['score_capabilities', 'score_partnership', 'remediate_relationship', 'sentiment_scan', 'outreach'];
            this.state.intent = validIntents.includes(rawIntent) ? rawIntent as any : 'unknown';
        } catch (e) {
            logger.warn(`Partnership Intent classification failed: ${e}`);
            this.state.intent = 'unknown';
        }
    }

    private async dispatch() {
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
        } catch (e) {
            logger.error(`Partnership dispatch failed: ${e}`);
        }
    }

    private async synthesis() {
        // FAST-PATH: If the sub-agent executed successfully and returned text, use it directly. 
        // This skips an entirely redundant 10-20 second LLM evaluation.
        const delegateText = this.state.results.capabilities?.text ||
            this.state.results.partnership?.text ||
            this.state.results.remediation?.text;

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
        } catch {
            this.state.finalResponse = "Partnership processing failed to synthesize.";
        }
    }

    public async run() {
        await this.classifyIntent();
        await this.dispatch();
        await this.synthesis();
        return this.state;
    }
}

export const vendorPartnershipOrchestrator = {
    name: 'Strategic Partnership Flow',
    purpose: 'Coordinates multi-dimensional evaluation and remediation of data providers.',
    generateText: async (message: string, vendorId: string = 'v-000', parsedIntent?: string) => {
        const orchestrator = new PartnershipOrchestrator(message, vendorId, parsedIntent);
        const state = await orchestrator.run();
        return { text: state.finalResponse, state };
    }
};
