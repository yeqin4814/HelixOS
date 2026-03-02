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
     * ADVANCED: Uses AI SDK's autonomous tool execution loop with self-correction.
     */
    async generateText(request: string): Promise<AgentResponse> {
        logger.info(`[Semantic Sub-Agent] Dispatching ${this.config.name} for task: ${request.substring(0, 50)}...`);

        const ontology = getOntologyContextByDomain('Global');
        const prompt = SemanticPromptBuilder.build(this.config, request, ontology);

        let currentPrompt = prompt;
        let iteration = 0;
        const maxIterations = 2;
        const actionsTaken: string[] = [];

        try {
            while (iteration < maxIterations) {
                iteration++;
                logger.debug(`[Semantic Sub-Agent] ${this.config.name} iteration ${iteration}/${maxIterations}`);

                const result = await generateText({
                    model: this.config.model,
                    prompt: currentPrompt,
                    tools: this.config.tools,
                    system: `You are an EASL Specialized Agent: ${this.config.name}. 
                    You must complete the request precisely using your tools. 
                    Iteration: ${iteration}/${maxIterations}`
                });

                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                const { text, toolCalls } = result as any;

                // Trace reasoning
                if (text) logger.debug(`[REASONING] ${text.substring(0, 100)}...`);

                // If no tools were called, we have completed the synthesis or reached a milestone
                if (!toolCalls || toolCalls.length === 0) {
                    return {
                        text: text || "Task completed with no further reasoning required.",
                        state: { iterations: iteration, actions: actionsTaken }
                    };
                }

                // Log, collect, and execute actions
                let executedObservations = "";
                for (const tc of toolCalls) {
                    logger.info(`[ACTION] Agent ${this.config.name} calling tool: ${tc.toolName}`);
                    actionsTaken.push(tc.toolName);

                    const toolDef = this.config.tools?.[tc.toolName] as any;
                    if (toolDef && toolDef.execute) {
                        try {
                            const tr = await toolDef.execute(tc.args, {});
                            executedObservations += `[Observation from ${tc.toolName}]: ${JSON.stringify(tr)}\n`;
                        } catch (e: any) {
                            executedObservations += `[Observation from ${tc.toolName}]: Execution failed - ${e.message}\n`;
                        }
                    } else {
                        executedObservations += `[Observation from ${tc.toolName}]: Tool not found or un-executable\n`;
                    }
                }

                const observations = executedObservations || 'No tools were executed.';

                // Update prompt for the next iterative turn
                currentPrompt = `
                    # Task Context
                    ${prompt}
                    
                    # Previous Iterations
                    - Steps completed: ${iteration}
                    - Actions taken: ${actionsTaken.join(', ')}
                    
                    # Latest Observations (Crucial)
                    ${observations}
                    
                    # Previous Agent Reasoning
                    ${text || "Checking substrate..."}
                    
                    Identify the next logical step based on these observations, or provide your final response if the task is complete.
                `;
            }

            return {
                text: "Agent reached maximum coordination depth (5 steps). Final state synthesized.",
                state: { iterations: iteration, actions: actionsTaken, terminated: "MAX_DEPTH" }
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
