import { AIModel } from "@/lib/domain/entities/ai-model";
// @ts-ignore
import curatedModels from "../../../scripts/db/seed/seed-ai-registry.json";

export async function fetchAIModels(filter?: { riskLevel?: string, status?: string }): Promise<AIModel[]> {
    try {
        let omModels: AIModel[] = (curatedModels as any[]).map(m => ({
            id: m.id,
            name: m.name,
            version: m.version,
            purpose: m.description,
            riskLevel: m.extension?.riskLevel || "Low",
            status: m.extension?.status || "Production",
            driftScore: m.usageSummary?.curr?.driftScore || 0,
            complianceStatus: m.extension?.complianceStatus || "Compliant",
            trainingData: m.extension?.trainingData || "N/A",
            standards: m.tags?.filter((t: any) => t.tagFQN.startsWith('Standard.')).map((t: any) => t.tagFQN.split('.').pop()) || []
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
