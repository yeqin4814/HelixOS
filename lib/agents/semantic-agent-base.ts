import { generateText } from 'ai';
import { getOntologyContextByDomain } from '../semantic-registry';
import { logger } from './voltagent-config';

export interface SemanticSubAgentConfig {
    name: string;
    purpose: string;
    instructions: string;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    model: any; // Ideally LanguageModel, but using any for SDK compatibility for now
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    tools?: Record<string, any>;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    subAgents?: any[];
}

export interface AgentResponse {
    text: string;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    state?: any;
    error?: string;
}

/**
 * SRP: Separate prompt construction from execution.
 */
class SemanticPromptBuilder {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    static build(config: SemanticSubAgentConfig, request: string, ontology: any): string {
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
}

export class SemanticSubAgent {
    private readonly config: SemanticSubAgentConfig;

    constructor(config: SemanticSubAgentConfig) {
        this.config = config;
    }

    get name(): string { return this.config.name; }
    get purpose(): string { return this.config.purpose; }
    get instructions(): string { return this.config.instructions; }

    /**
     * OCP: Can be extended or modified via config without changing this class logic.
     * DIP: High-level generateText depends on abstractions/config.
     * ADVANCED: Enabled autonomous tool execution loop with self-correction.
     */
    async generateText(request: string): Promise<AgentResponse> {
        logger.info(`[Semantic Sub-Agent] Dispatching ${this.config.name} for task: ${request.substring(0, 50)}...`);

        // DIP: Ontology retrieval is a boundary concern
        const ontology = getOntologyContextByDomain('Global');
        const prompt = SemanticPromptBuilder.build(this.config, request, ontology);

        let currentPrompt = prompt;
        let iteration = 0;
        const maxIterations = 5;
        const actionsTaken: string[] = [];

        try {
            while (iteration < maxIterations) {
                iteration++;
                logger.debug(`[Semantic Sub-Agent] ${this.config.name} iteration ${iteration}/${maxIterations}`);

                const result = await generateText({
                    model: this.config.model,
                    prompt: currentPrompt,
                    tools: this.config.tools,
                    system: `You are an EASL Specialized Agent. You must complete the request precisely using your tools.`
                });

                const { text, toolCalls, toolResults } = result;

                // If no tools were called, we are done
                if (!toolCalls || toolCalls.length === 0) {
                    return {
                        text,
                        state: { iterations: iteration, actions: actionsTaken }
                    };
                }

                // If tools were called, log them and update prompt with observations
                for (const tc of toolCalls) {
                    actionsTaken.push(tc.toolName);
                }

                // Transform tool results into a "observation" prompt for next iteration
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                const observations = toolResults?.map((tr: any) =>
                    `Observation from ${tr.toolName}: ${JSON.stringify(tr.result)}`
                ).join('\n') || 'Tools executed successfully.';

                currentPrompt = `
                    ${currentPrompt}
                    
                    # Iteration ${iteration} Results
                    ${observations}
                    
                    ${text ? `# Previous Reasoning\n${text}` : ''}
                    
                    Continue fulfilling the user request based on these observations.
                `;
            }

            return {
                text: "Task completed after maximum autonomous iterations.",
                state: { iterations: iteration, actions: actionsTaken }
            };
        } catch (error) {
            logger.error(`[Semantic Sub-Agent] Critical Failure in ${this.config.name}: ${error}`);
            return {
                text: "The semantic sub-agent encountered an execution error. Substrate integrity maintained.",
                error: error instanceof Error ? error.message : String(error)
            };
        }
    }
}

export function createSemanticSubAgent(config: SemanticSubAgentConfig) {
    return new SemanticSubAgent(config);
}
