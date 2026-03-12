import { type LanguageModel } from 'ai';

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
