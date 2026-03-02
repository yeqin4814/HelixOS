import { generateText } from 'ai';
import { getOntologyContextByDomain, OntologyObject, OntologyAction } from '../semantic-registry';
import { logger } from './voltagent-config';

export interface SemanticSubAgentConfig {
    name: string;
    purpose: string;
    instructions: string;
    model: any; // Ideally LanguageModel, but using any for SDK compatibility for now
    tools?: Record<string, any>;
    subAgents?: any[];
}

export interface AgentResponse {
    text: string;
    state?: any;
    error?: string;
}

/**
 * SRP: Separate prompt construction from execution.
 */
class SemanticPromptBuilder {
    static build(config: SemanticSubAgentConfig, request: string, ontology: any): string {
        return `
            You are ${config.name}, a specialized semantic sub-agent of the Helix OS.
            Purpose: ${config.purpose}
            
            # Core Instructions
            ${config.instructions}
            
            REQUEST: "${request}"
            
            # Ontology Action Framework Constraints
            Objects: ${JSON.stringify(ontology.availableObjects.map((o: any) => o.type))}
            Actions: ${JSON.stringify(ontology.availableActions.map((a: any) => a.type))}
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
     */
    async generateText(request: string): Promise<AgentResponse> {
        logger.info(`[Semantic Sub-Agent] Executing ${this.config.name}`);

        // DIP: Ontology retrieval is a boundary concern
        const ontology = getOntologyContextByDomain('Global');

        const prompt = SemanticPromptBuilder.build(this.config, request, ontology);

        try {
            const { text, toolCalls } = await generateText({
                model: this.config.model,
                prompt,
                tools: this.config.tools,
            });

            if (toolCalls && toolCalls.length > 0) {
                return {
                    text: `Executed agent operations: ${toolCalls.map(t => t.toolName).join(', ')}. ${text}`,
                    state: { toolCalls }
                };
            }

            return { text };
        } catch (error) {
            logger.error(`[Semantic Sub-Agent] Error in ${this.config.name}: ${error}`);
            return {
                text: "Operation failed due to sub-agent error.",
                error: error instanceof Error ? error.message : String(error)
            };
        }
    }
}

export function createSemanticSubAgent(config: SemanticSubAgentConfig) {
    return new SemanticSubAgent(config);
}
