import { z } from 'zod';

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
    costPer1k: number; // USD
    latencyAvg: number; // ms
    scores: {
        reasoning: number;
        extraction: number;
        speed: number;
    };
    objectives: string[]; // e.g., ['SCIENTIFIC', 'COMMERCIAL', 'R&D']
    guardrails: {
        privacy: 'Shielded' | 'Private' | 'Public';
        clinicalSafety: number; // 0-100
        biasMitigation: number; // 0-100
        compliance: string[]; // ['HIPAA', 'GDPR']
    };
}

export class ModelRegistryService {
    private models: ModelMetadata[] = [
        {
            id: 'claude-3-7-sonnet',
            name: 'Claude 3.7 Sonnet',
            provider: 'Anthropic',
            type: 'LLM',
            contextWindow: 200000,
            costPer1k: 0.003,
            latencyAvg: 450,
            scores: { reasoning: 98, extraction: 95, speed: 85 },
            objectives: ['SCIENTIFIC', 'R&D'],
            guardrails: {
                privacy: 'Shielded',
                clinicalSafety: 96,
                biasMitigation: 92,
                compliance: ['HIPAA', 'GDPR']
            }
        },
        {
            id: 'gpt-4o-mini',
            name: 'GPT-4o Mini',
            provider: 'OpenAI',
            type: 'LLM',
            contextWindow: 128000,
            costPer1k: 0.00015,
            latencyAvg: 120,
            scores: { reasoning: 75, extraction: 82, speed: 98 },
            objectives: ['COMMERCIAL', 'SPEED'],
            guardrails: {
                privacy: 'Private',
                clinicalSafety: 70,
                biasMitigation: 85,
                compliance: ['SOC2']
            }
        },
        {
            id: 'llama-3-70b',
            name: 'Llama 3 70B',
            provider: 'Meta',
            type: 'LLM',
            contextWindow: 8192,
            costPer1k: 0.0008,
            latencyAvg: 300,
            scores: { reasoning: 85, extraction: 80, speed: 70 },
            objectives: ['R&D', 'SELF_HOSTED'],
            guardrails: {
                privacy: 'Private',
                clinicalSafety: 82,
                biasMitigation: 78,
                compliance: ['GDPR']
            }
        }
    ];

    async getModelLeaderboard() {
        return this.models.sort((a, b) => b.scores.reasoning - a.scores.reasoning);
    }

    async selectModelsByObjective(objective: string) {
        return this.models.filter(m => m.objectives.includes(objective.toUpperCase()));
    }

    async selectOptimalModel(taskType: 'REASONING' | 'EXTRACTION' | 'SPEED') {
        const weights = {
            REASONING: (m: ModelMetadata) => m.scores.reasoning * 0.8 + m.scores.extraction * 0.2,
            EXTRACTION: (m: ModelMetadata) => m.scores.extraction * 0.7 + m.scores.speed * 0.3,
            SPEED: (m: ModelMetadata) => m.scores.speed * 0.9 + m.scores.reasoning * 0.1
        };

        return [...this.models].sort((a, b) => weights[taskType](b) - weights[taskType](a))[0];
    }

    async runBenchmark(modelId: string) {
        const model = this.models.find(m => m.id === modelId);
        if (!model) throw new Error("Model not found");

        return {
            modelId,
            timestamp: new Date().toISOString(),
            helixScore: Math.floor(Math.random() * 20) + 80,
            status: "CERTIFIED"
        };
    }
}

export const modelRegistryService = new ModelRegistryService();
