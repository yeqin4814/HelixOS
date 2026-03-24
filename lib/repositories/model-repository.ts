import { ModelMetadata } from "@/lib/services/model-registry-service"

export interface IModelRepository {
    getModels(): Promise<ModelMetadata[]>
    getModelById(id: string): Promise<ModelMetadata | undefined>
}

export class MockModelRepository implements IModelRepository {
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
        }
    ]

    async getModels(): Promise<ModelMetadata[]> {
        return this.models
    }

    async getModelById(id: string): Promise<ModelMetadata | undefined> {
        return this.models.find(m => m.id === id)
    }
}
