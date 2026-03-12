import { generateText, type LanguageModel } from 'ai';
import { getOntologyContextByDomain } from '../semantic-registry';
import { logger } from './voltagent-config';

import { PromptStrategy, SemanticSubAgentConfig, AgentResponse } from './types';

/**
 * SRP: Separate prompt construction from execution.
 */
import { DefaultPromptStrategy } from './prompt-strategies/default-strategy';
import { QwenPromptStrategy } from './prompt-strategies/qwen-strategy';
import { IPromptStrategy } from './prompt-strategies/types';

/**
 * SRP: Separate prompt construction from execution.
 * OCP: Expansion via IPromptStrategy registry.
 */
class SemanticPromptBuilder {
    private static strategies: Record<PromptStrategy, IPromptStrategy> = {
        'default': new DefaultPromptStrategy(),
        'qwen': new QwenPromptStrategy()
    };

    static build(config: SemanticSubAgentConfig, request: string, ontology: any): string {
        const key = config.promptStrategy || 'default';
        const strategy = this.strategies[key] || this.strategies['default'];
        return strategy.build(config, request, ontology);
    }
}

/**
 * Coordinator Pattern: Orchestrates the execution loop for a semantic agent.
 */
export class SemanticSubAgent {
    constructor(private readonly config: SemanticSubAgentConfig) { }

    get name(): string { return this.config.name; }
    get purpose(): string { return this.config.purpose; }
    get instructions(): string { return this.config.instructions; }

    async generateText(request: string): Promise<AgentResponse> {
        logger.info(`[Semantic Sub-Agent] ${this.name} | Task: ${request.substring(0, 50)}...`);

        const ontology = getOntologyContextByDomain('Global');
        const basePrompt = SemanticPromptBuilder.build(this.config, request, ontology);

        let currentPrompt = basePrompt;
        let iteration = 0;
        const maxIterations = 2;
        const actionsTaken: string[] = [];

        try {
            while (iteration < maxIterations) {
                iteration++;

                const { text, toolCalls } = await this.executeIteration(currentPrompt, iteration, maxIterations);

                if (!toolCalls || toolCalls.length === 0) {
                    return this.buildResult(text, iteration, actionsTaken);
                }

                const observations = await this.executeTools(toolCalls);
                actionsTaken.push(...toolCalls.map((tc: any) => tc.toolName));

                currentPrompt = this.buildIterationPrompt(basePrompt, iteration, actionsTaken, observations, text);
            }

            return this.buildResult("Agent reached maximum coordination depth.", iteration, actionsTaken, "MAX_DEPTH");
        } catch (error) {
            return this.handleError(error);
        }
    }

    private async executeIteration(prompt: string, iteration: number, max: number) {
        logger.debug(`[Semantic Sub-Agent] ${this.name} | Iteration ${iteration}/${max}`);

        return await generateText({
            model: this.config.model,
            prompt: prompt,
            tools: this.config.tools,
            system: `You are an EASL Specialized Agent: ${this.name}. Iteration: ${iteration}/${max}`
        });
    }

    private async executeTools(toolCalls: any[]): Promise<string> {
        let observations = "";

        for (const tc of toolCalls) {
            logger.info(`[ACTION] ${this.name} -> ${tc.toolName}`);

            const toolDef = this.config.tools?.[tc.toolName];
            if (toolDef?.execute) {
                try {
                    const result = await toolDef.execute(tc.args, {});
                    observations += `[Observation from ${tc.toolName}]: ${JSON.stringify(result)}\n`;
                } catch (e: any) {
                    observations += `[Observation from ${tc.toolName}]: Tool Failed - ${e.message}\n`;
                }
            } else {
                observations += `[Observation from ${tc.toolName}]: Tool not found or missing execute method\n`;
            }
        }

        return observations || 'No observations collected.';
    }

    private buildIterationPrompt(base: string, iter: number, actions: string[], obs: string, lastReasoning?: string): string {
        return `
            # Task Context
            ${base}
            
            # Execution History
            - Iterations: ${iter}
            - Actions Taken: ${actions.join(', ')}
            
            # Latest Observations
            ${obs}
            
            # Previous Reasoning
            ${lastReasoning || "Analyzing substrate..."}
            
            Next step: Identify goal achievement or further reasoning needs.
        `;
    }

    private buildResult(text: string | undefined, iter: number, actions: string[], terminated?: string): AgentResponse {
        return {
            text: text || "Synthesis complete.",
            state: { iterations: iter, actions, terminated }
        };
    }

    private handleError(error: unknown): AgentResponse {
        const message = error instanceof Error ? error.message : String(error);
        logger.error(`[Semantic Sub-Agent] Failure in ${this.name}: ${message}`);
        return {
            text: "Execution error. Integrity trace recorded.",
            error: message
        };
    }
}

export function createSemanticSubAgent(config: SemanticSubAgentConfig) {
    return new SemanticSubAgent(config);
}
