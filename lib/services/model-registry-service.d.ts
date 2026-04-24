import { IModelRepository } from "@/lib/repositories/model-repository";
/**
 * AI Model Registry Service
 * Handles benchmarking data and autonomous model selection logic.
 */
export interface ModelMetadata {
    id: string;
    name: string;
    provider: string;
    type: 'LLM' | 'SLM' | 'EMBEDDING';
    contextWindow: number;
    costPer1k: number;
    latencyAvg: number;
    scores: {
        reasoning: number;
        extraction: number;
        speed: number;
    };
    objectives: string[];
    guardrails: {
        privacy: 'Shielded' | 'Private' | 'Public';
        clinicalSafety: number;
        biasMitigation: number;
        compliance: string[];
    };
}
export declare class ModelRegistryService {
    private repository;
    constructor(repository?: IModelRepository);
    private getModels;
    getModelLeaderboard(): Promise<ModelMetadata[]>;
    selectModelsByObjective(objective: string): Promise<ModelMetadata[]>;
    recommendModelsByIntent(intent: string): Promise<ModelMetadata[]>;
    selectOptimalModel(taskType: 'REASONING' | 'EXTRACTION' | 'SPEED'): Promise<ModelMetadata>;
    runBenchmark(modelId: string): Promise<{
        modelId: string;
        timestamp: string;
        helixScore: number;
        status: string;
    }>;
    getComparisonMatrix(modelIds: string[]): Promise<{
        id: string;
        name: string;
        provider: string;
        reasoning: number;
        extraction: number;
        speed: number;
        cost: number;
        safety: number;
    }[]>;
}
export declare const modelRegistryService: ModelRegistryService;
//# sourceMappingURL=model-registry-service.d.ts.map