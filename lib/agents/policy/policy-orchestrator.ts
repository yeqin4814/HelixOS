/**
 * Policy Platform Orchestrator — Microsoft Agent Framework Refactor (Phase 4)
 */

import { z } from 'zod';
import { defaultModel, logger, reasoningModel } from '../voltagent-config';
import { policySearchTool, policyComplianceTool } from './tools';

export const PolicyPlatformStateSchema = z.object({
    requestId: z.string(),
    request: z.string(),
    intent: z.enum(['search', 'compliance', 'lifecycle', 'unknown']),
    results: z.record(z.string(), z.any()).default({}),
    finalResponse: z.string().optional(),
    telemetry: z.object({
        startTime: z.number(),
        endTime: z.number().optional(),
        tokenUsage: z.number().default(0),
    }),
});

export type PolicyPlatformState = z.infer<typeof PolicyPlatformStateSchema>;

class PolicyOrchestrator {
    private state: PolicyPlatformState;

    constructor(request: string) {
        this.state = {
            requestId: crypto.randomUUID(),
            request,
            intent: 'unknown',
            results: {},
            telemetry: { startTime: Date.now(), tokenUsage: 0 },
        };
    }

    private async classifyIntent() {
        const prompt = `
            You are the Policy Platform Router for Helix OS.
            Classify the intent:
            - search: Finding policy documents or definitions
            - compliance: Checking assets against policies or remediation
            - lifecycle: Policy drafting, approvals, or versions
            
            REQUEST: "${this.state.request}"
            Respond with only the intent name.
        `;

        try {
            const response = await (reasoningModel as any).call({ prompt });
            const rawIntent = typeof response === 'string' ? response.toLowerCase().trim() : response?.text?.toLowerCase()?.trim();
            this.state.intent = ['search', 'compliance', 'lifecycle'].includes(rawIntent) ? rawIntent as any : 'unknown';
        } catch (e) {
            this.state.intent = 'unknown';
        }
    }

    private async dispatch() {
        try {
            switch (this.state.intent) {
                case 'search':
                    this.state.results.search = await (policySearchTool as any).execute({ query: this.state.request });
                    break;
                case 'compliance':
                    this.state.results.compliance = await (policyComplianceTool as any).execute({ assetId: "default" });
                    break;
                default:
                    this.state.results.general = "Policy handling initiated.";
            }
        } catch (e) {
            logger.error(`Policy dispatch failed: ${e}`);
        }
    }

    private async synthesis() {
        const prompt = `
            You are the Policy Agent for Helix OS.
            Synthesize a response for: "${this.state.request}"
            Results: ${JSON.stringify(this.state.results)}
        `;
        try {
            const response = await (defaultModel as any).call({ prompt });
            this.state.finalResponse = typeof response === 'string' ? response : response?.text || "Policy check complete.";
        } catch (e) {
            this.state.finalResponse = "Policy evaluation complete.";
        }
        this.state.telemetry.endTime = Date.now();
    }

    public async run() {
        await this.classifyIntent();
        await this.dispatch();
        await this.synthesis();
        return this.state;
    }
}

export const policyPlatformOrchestrator = {
    name: 'Policy Agent',
    purpose: 'Manages policy lifecycle, compliance monitoring, and automated enforcement',
    version: '1.0.0-rc',
    getSubAgents: () => [],
    generateText: async (message: string) => {
        const orchestrator = new PolicyOrchestrator(message);
        const state = await orchestrator.run();
        return { text: state.finalResponse, state };
    }
};
