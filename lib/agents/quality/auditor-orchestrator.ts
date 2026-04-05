/**
 * Auditor Orchestrator — Microsoft Agent Framework Refactor
 */

import { z } from 'zod';
import { fastModel, logger } from '../voltagent-config';
import { invokeModelPrompt } from '../model-invoke';
import { validationRuleTool } from './tools';

export const AuditorStateSchema = z.object({
    context: z.string(),
    rulesProcessed: z.number().default(0),
    violations: z.array(z.string()).default([]),
    score: z.number().default(100),
    summary: z.string().optional(),
});

export type AuditorState = z.infer<typeof AuditorStateSchema>;

class AuditorOrchestrator {
    private state: AuditorState;

    constructor(context: string) {
        this.state = {
            context,
            rulesProcessed: 0,
            violations: [],
            score: 100,
        };
    }

    public async execute(options?: { skipSummary?: boolean }): Promise<AuditorState> {
        logger.info(`[Auditor Graph] Performing business rule audit for: ${this.state.context}`);

        // Execute validation tool
        const result = await (validationRuleTool as any).execute({ ruleId: 'BR-GENERIC' });

        this.state.rulesProcessed = result.rulesExecuted;
        this.state.score = result.passRate;
        if (result.passRate < 100) {
            this.state.violations.push(`Detected ${result.failedCount} records violating BR-GENERIC.`);
        }

        if (options?.skipSummary) {
            this.state.summary = "Audit complete (metrics captured).";
            return this.state;
        }

        const prompt = `
            You are The Auditor, responsible for business rule enforcement in Helix OS.
            An audit was performed:
            - Context: ${this.state.context}
            - Rules Processed: ${this.state.rulesProcessed}
            - Score: ${this.state.score}%
            - Violations: ${this.state.violations.join(', ')}
            
            Synthesize a professional audit statement.
        `;
        try {
            const response = await invokeModelPrompt(fastModel, prompt);
            this.state.summary = response || "Audit complete.";
        } catch (e) {
            this.state.summary = "Data audit finished with score " + this.state.score + "%.";
        }

        return this.state;
    }
}

export const auditorOrchestrator = {
    name: 'The Auditor',
    purpose: 'Enforcement of business constraints and KPI tracking',
    generateText: async (message: string, options?: { skipSummary?: boolean }) => {
        const orchestrator = new AuditorOrchestrator(message);
        const state = await orchestrator.execute(options);
        return { text: state.summary, state };
    }
};
