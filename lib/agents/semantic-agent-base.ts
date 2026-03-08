import { generateText, type LanguageModel } from 'ai';
import { getOntologyContextByDomain } from '../semantic-registry';
import { logger } from './voltagent-config';

export type PromptStrategy = 'default' | 'qwen';

export interface SemanticSubAgentConfig {
    name: string;
    purpose: string;
    instructions: string;
    model: LanguageModel;
    tools?: Record<string, any>;
    subAgents?: any[];
    promptStrategy?: PromptStrategy;
}

export interface AgentResponse {
    text: string;
    state?: {
        iterations: number;
        actions: string[];
        terminated?: string;
    };
    error?: string;
}

/**
 * SRP: Separate prompt construction from execution.
 */
class SemanticPromptBuilder {
    static build(config: SemanticSubAgentConfig, request: string, ontology: any): string {
        const strategy = config.promptStrategy || 'default';

        if (strategy === 'qwen') {
            return this.buildQwenPrompt(config, request, ontology);
        }

        return `
            You are ${config.name}, a specialized semantic sub-agent of the Helix OS.
            Purpose: ${config.purpose}
            
            # Core Instructions
            ${config.instructions}
            
            # Ontology Action Framework (OAF)
            You are bound by the following semantic substrate. Every decision must align with the definitions here:
            Objects: ${JSON.stringify(ontology.availableObjects.map((o: any) => ({ type: o.type, name: o.name })))}
            Actions: ${JSON.stringify(ontology.availableActions.map((a: any) => ({ type: a.type, description: a.description })))}
            
            # Operational Constraints
            - If you lack sufficient context, use the provided tools to discover it.
            - If a request violates regulatory standards (indicated in your instructions), use compliance tools to audit and flag it.
            - Provide your final response in a clear, executive format.
            
            USER REQUEST: "${request}"
        `;
    }

    private static buildQwenPrompt(config: SemanticSubAgentConfig, request: string, ontology: any): string {
        return `
# Role
You are ${config.name}, an expert AI agent powered by Qwen.
Internal Purpose: ${config.purpose}

# Core Instructions
${config.instructions}

# Knowledge & Ontology (OAF)
You have access to the following semantic substrate:
- Available Entities: ${ontology.availableObjects.map((o: any) => o.name).join(', ')}
- Bound Actions: ${ontology.availableActions.map((a: any) => a.type).join(', ')}

# Tools
You can use tools to perform actions or retrieve information. 
When calling a tool, you should reason first.

# Output Format
To use a tool, please use the following format:
Thought: reason why you need the tool
Action: tool_name
Action Input: {"param": "value"}

If you have the final answer:
Thought: reason why you have the final answer
Final Answer: your detailed response

# Constraint
You MUST ensure your tool usage adheres to the provided semantic actions.

USER REQUEST: "${request}"
        `;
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
