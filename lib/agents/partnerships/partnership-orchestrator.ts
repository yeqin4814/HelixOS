import { z } from 'zod';
import { generateText } from 'ai';
import { defaultModel, reasoningModel, logger } from '../voltagent-config';
import { capabilityEvaluatorAgent, partnershipScorerAgent, partnershipOrchestratorAgent } from './sub-agents';

export const PartnershipStateSchema = z.object({
    reviewId: z.string(),
    vendorId: z.string(),
    intent: z.enum(['score_capabilities', 'score_partnership', 'remediate_relationship', 'unknown']),
    request: z.string(),
    results: z.record(z.string(), z.any()).default({}),
    finalResponse: z.string().optional(),
});

export type PartnershipState = z.infer<typeof PartnershipStateSchema>;

class PartnershipOrchestrator {
    private state: PartnershipState;

    constructor(request: string, vendorId: string) {
        this.state = {
            reviewId: crypto.randomUUID(),
            vendorId,
            request,
            intent: 'unknown',
            results: {},
        };
    }

    private async classifyIntent() {
        const prompt = `
            You are the Strategic Partnership Router.
            Classify the intent of the following request into one of these categories:
            - score_capabilities: Deep evaluation of technical and operational readiness, compliance, and SMEs.
            - score_partnership: Evaluation of strategic alignment, willingness to invest, and C-suite relations.
            - remediate_relationship: Action planning, scheduling workshops, and drafting outreach following SLA breaches.
            - unknown: General inquiry.
            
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
            this.state.intent = ['score_capabilities', 'score_partnership', 'remediate_relationship'].includes(rawIntent) ? rawIntent as any : 'unknown';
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
                    this.state.results.partnership = await partnershipScorerAgent.generateText(this.state.request);
                    break;
                case 'remediate_relationship':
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
        } catch (e) {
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
    generateText: async (message: string, vendorId: string = 'v-000') => {
        const orchestrator = new PartnershipOrchestrator(message, vendorId);
        const state = await orchestrator.run();
        return { text: state.finalResponse, state };
    }
};
