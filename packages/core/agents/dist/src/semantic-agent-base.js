import { generateText } from 'ai';
import { getOntologyContextByDomain } from '@/lib/semantic-registry';
import { logger } from './voltagent-config';
/**
 * SRP: Separate prompt construction from execution.
 */
import { DefaultPromptStrategy } from './prompt-strategies/default-strategy';
import { QwenPromptStrategy } from './prompt-strategies/qwen-strategy';
/**
 * SRP: Separate prompt construction from execution.
 * OCP: Expansion via IPromptStrategy registry.
 */
class SemanticPromptBuilder {
    static build(config, request, ontology) {
        const key = config.promptStrategy || 'default';
        const strategy = this.strategies[key] || this.strategies['default'];
        return strategy.build(config, request, ontology);
    }
}
SemanticPromptBuilder.strategies = {
    'default': new DefaultPromptStrategy(),
    'qwen': new QwenPromptStrategy()
};
/**
 * Coordinator Pattern: Orchestrates the execution loop for a semantic agent.
 */
export class SemanticSubAgent {
    constructor(config) {
        this.config = config;
    }
    get name() { return this.config.name; }
    get purpose() { return this.config.purpose; }
    get instructions() { return this.config.instructions; }
    async generateText(request) {
        logger.info(`[Semantic Sub-Agent] ${this.name} | Task: ${request.substring(0, 50)}...`);
        const ontology = getOntologyContextByDomain('Global');
        const basePrompt = SemanticPromptBuilder.build(this.config, request, ontology);
        let currentPrompt = basePrompt;
        let iteration = 0;
        const maxIterations = 2;
        const actionsTaken = [];
        try {
            while (iteration < maxIterations) {
                iteration++;
                const { text, toolCalls } = await this.executeIteration(currentPrompt, iteration, maxIterations);
                if (!toolCalls || toolCalls.length === 0) {
                    return this.buildResult(text, iteration, actionsTaken);
                }
                const observations = await this.executeTools(toolCalls);
                actionsTaken.push(...toolCalls.map((tc) => tc.toolName));
                currentPrompt = this.buildIterationPrompt(basePrompt, iteration, actionsTaken, observations, text);
            }
            return this.buildResult("Agent reached maximum coordination depth.", iteration, actionsTaken, "MAX_DEPTH");
        }
        catch (error) {
            return this.handleError(error);
        }
    }
    async executeIteration(prompt, iteration, max) {
        logger.debug(`[Semantic Sub-Agent] ${this.name} | Iteration ${iteration}/${max}`);
        return await generateText({
            model: this.config.model,
            prompt: prompt,
            tools: this.config.tools,
            system: `You are an EASL Specialized Agent: ${this.name}. Iteration: ${iteration}/${max}`
        });
    }
    async executeTools(toolCalls) {
        logger.info(`[ACTION] ${this.name} -> Spawning ${toolCalls.length} parallel tasks`);
        const toolResponses = await Promise.all(toolCalls.map(async (tc) => {
            var _a;
            const toolDef = (_a = this.config.tools) === null || _a === void 0 ? void 0 : _a[tc.toolName];
            if (toolDef === null || toolDef === void 0 ? void 0 : toolDef.execute) {
                try {
                    const result = await toolDef.execute(tc.args, {});
                    return `[Observation from ${tc.toolName}]: ${JSON.stringify(result)}`;
                }
                catch (e) {
                    return `[Observation from ${tc.toolName}]: Tool Failed - ${e.message}`;
                }
            }
            return `[Observation from ${tc.toolName}]: Tool not found or missing execute method`;
        }));
        return toolResponses.join('\n') || 'No observations collected.';
    }
    buildIterationPrompt(base, iter, actions, obs, lastReasoning) {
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
    buildResult(text, iter, actions, terminated) {
        return {
            text: text || "Synthesis complete.",
            state: { iterations: iter, actions, terminated }
        };
    }
    handleError(error) {
        const message = error instanceof Error ? error.message : String(error);
        logger.error(`[Semantic Sub-Agent] Failure in ${this.name}: ${message}`);
        return {
            text: "Execution error. Integrity trace recorded.",
            error: message
        };
    }
}
export function createSemanticSubAgent(config) {
    return new SemanticSubAgent(config);
}
//# sourceMappingURL=semantic-agent-base.js.map