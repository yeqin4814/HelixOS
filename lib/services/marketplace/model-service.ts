import curatedModels from "../../../scripts/db/seed/seed-ai-registry.json";
import { AIModel, RiskLevel, ModelStatus, ComplianceStatus } from "@/lib/domain/entities/ai-model";

interface SeedModel {
    id: string;
    name: string;
    version: string;
    description: string;
    extension?: {
        riskLevel?: string;
        status?: string;
        complianceStatus?: string;
        trainingData?: string;
    };
    usageSummary?: {
        curr?: {
            driftScore?: number;
        };
    };
    tags?: { tagFQN: string }[];
}

export async function fetchAIModels(filter?: { riskLevel?: string, status?: string }): Promise<AIModel[]> {
    try {
        const models = curatedModels as SeedModel[];
        let omModels: AIModel[] = models.map(m => ({
            id: m.id,
            name: m.name,
            version: m.version,
            purpose: m.description,
            riskLevel: (m.extension?.riskLevel as RiskLevel) || "Low",
            status: (m.extension?.status as ModelStatus) || "Production",
            driftScore: m.usageSummary?.curr?.driftScore || 0,
            complianceStatus: (m.extension?.complianceStatus as ComplianceStatus) || "Compliant",
            trainingData: m.extension?.trainingData || "N/A",
            standards: m.tags?.filter(t => t.tagFQN.startsWith('Standard.')).map(t => t.tagFQN.split('.').pop() || "") || []
        }));

        if (filter) {
            if (filter.riskLevel) {
                omModels = omModels.filter(m => m.riskLevel.toLowerCase() === filter.riskLevel!.toLowerCase());
            }
            if (filter.status) {
                omModels = omModels.filter(m => m.status.toLowerCase() === filter.status!.toLowerCase());
            }
        }

        return omModels;
    } catch (error) {
        console.error("Failed to fetch AI models from OpenMetadata:", error);
        return [];
    }
}
