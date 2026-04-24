import { SemanticSubAgentConfig, AgentResponse } from './types';
/**
 * Coordinator Pattern: Orchestrates the execution loop for a semantic agent.
 */
export declare class SemanticSubAgent {
    private readonly config;
    constructor(config: SemanticSubAgentConfig);
    get name(): string;
    get purpose(): string;
    get instructions(): string;
    generateText(request: string): Promise<AgentResponse>;
    private executeIteration;
    private executeTools;
    private buildIterationPrompt;
    private buildResult;
    private handleError;
}
export declare function createSemanticSubAgent(config: SemanticSubAgentConfig): SemanticSubAgent;
//# sourceMappingURL=semantic-agent-base.d.ts.map