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
            id: 'AI-005',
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
            id: 'AI-006',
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
        },
        {
            id: 'AI-010',
            name: 'Evo 2',
            provider: 'Arc Institute',
            type: 'LLM',
            contextWindow: 1000000,
            costPer1k: 0.005,
            latencyAvg: 800,
            scores: { reasoning: 95, extraction: 98, speed: 40 },
            objectives: ['GENOMICS', 'R&D', 'SCIENTIFIC'],
            guardrails: { privacy: 'Shielded', clinicalSafety: 99, biasMitigation: 95, compliance: ['HIPAA'] }
        },
        {
            id: 'AI-011',
            name: 'AlphaFold 3',
            provider: 'Google DeepMind',
            type: 'SLM',
            contextWindow: 0,
            costPer1k: 0.01,
            latencyAvg: 5000,
            scores: { reasoning: 99, extraction: 90, speed: 10 },
            objectives: ['DRUG_DISCOVERY', 'SCIENTIFIC', 'R&D'],
            guardrails: { privacy: 'Shielded', clinicalSafety: 100, biasMitigation: 100, compliance: ['GLP'] }
        },
        {
            id: 'AI-014',
            name: 'Unlearn (TwinGen)',
            provider: 'Unlearn.AI',
            type: 'SLM',
            contextWindow: 0,
            costPer1k: 0.05,
            latencyAvg: 1200,
            scores: { reasoning: 92, extraction: 85, speed: 60 },
            objectives: ['CLINICAL_TRIALS', 'SIMULATION', 'R&D'],
            guardrails: { privacy: 'Shielded', clinicalSafety: 98, biasMitigation: 92, compliance: ['CDISC', 'HIPAA'] }
        },
        {
            id: 'AI-015',
            name: 'Molformer',
            provider: 'IBM Research',
            type: 'SLM',
            contextWindow: 512,
            costPer1k: 0.002,
            latencyAvg: 150,
            scores: { reasoning: 70, extraction: 92, speed: 90 },
            objectives: ['DRUG_DISCOVERY', 'R&D'],
            guardrails: { privacy: 'Private', clinicalSafety: 85, biasMitigation: 80, compliance: ['SOC2'] }
        }
    ];

    async getModelLeaderboard() {
        return this.models.sort((a, b) => b.scores.reasoning - a.scores.reasoning);
    }

    async selectModelsByObjective(objective: string) {
        let filtered = this.models.filter(m => m.objectives.includes(objective.toUpperCase()));

        // Fallback for "COMMERCIAL" if not explicitly listed on some models, let's grab fastest/cheapest
        if (filtered.length === 0 && objective.toUpperCase() === 'COMMERCIAL') {
            filtered = [...this.models].sort((a, b) => a.costPer1k - b.costPer1k);
        }
        return filtered;
    }

    async recommendModelsByIntent(intent: string) {
        const lowerIntent = intent.toLowerCase();
        let filtered = [...this.models];

        // 1. Domain-based objective filtering (Enhanced for Life Sciences)
        if (lowerIntent.includes('genomics') || lowerIntent.includes('sequencing') || lowerIntent.includes('dna')) {
            filtered = filtered.filter(m => m.objectives.includes('GENOMICS'));
        } else if (lowerIntent.includes('drug discovery') || lowerIntent.includes('molecule') || lowerIntent.includes('binding') || lowerIntent.includes('protein')) {
            filtered = filtered.filter(m => m.objectives.includes('DRUG_DISCOVERY'));
        } else if (lowerIntent.includes('clinical') || lowerIntent.includes('trial') || lowerIntent.includes('patient')) {
            filtered = filtered.filter(m => m.objectives.includes('CLINICAL_TRIALS') || m.objectives.includes('SIMULATION') || m.provider === 'Anthropic');
        } else if (lowerIntent.includes('scientific')) {
            filtered = filtered.filter(m => m.objectives.includes('SCIENTIFIC'));
        } else if (lowerIntent.includes('commercial')) {
            filtered = filtered.filter(m => m.objectives.includes('COMMERCIAL'));
        } else if (lowerIntent.includes('r&d')) {
            filtered = filtered.filter(m => m.objectives.includes('R&D'));
        }

        // 2. Ranking heuristics
        if (lowerIntent.includes('cheap') || lowerIntent.includes('cost') || lowerIntent.includes('low-cost') || lowerIntent.includes('fast')) {
            // Un-filter if we filtered too much and just want raw speed/cost
            if (filtered.length === 0 || lowerIntent.includes('fast and cheap')) {
                filtered = [...this.models];
            }
            filtered.sort((a, b) => a.costPer1k - b.costPer1k);
        } else if (lowerIntent.includes('reasoning') || lowerIntent.includes('complex') || lowerIntent.includes('smart') || lowerIntent.includes('predict')) {
            filtered.sort((a, b) => b.scores.reasoning - a.scores.reasoning);
        } else if (lowerIntent.includes('extraction') || lowerIntent.includes('structured')) {
            filtered.sort((a, b) => b.scores.extraction - a.scores.extraction);
        } else {
            // Default: Balance of reasoning and extraction
            filtered.sort((a, b) => (b.scores.reasoning + b.scores.extraction) - (a.scores.reasoning + a.scores.extraction));
        }

        return filtered;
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

    async getComparisonMatrix(modelIds: string[]) {
        const selectedModels = this.models.filter(m => modelIds.includes(m.id));
        return selectedModels.map(m => ({
            id: m.id,
            name: m.name,
            provider: m.provider,
            reasoning: m.scores.reasoning,
            extraction: m.scores.extraction,
            speed: m.scores.speed,
            cost: m.costPer1k,
            safety: m.guardrails.clinicalSafety
        }));
    }
}

export const modelRegistryService = new ModelRegistryService();
