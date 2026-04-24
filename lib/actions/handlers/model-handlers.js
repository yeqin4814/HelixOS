import { z } from "zod";
import { modelRegistryService } from "../../services/model-registry-service";
export const modelHandlers = {
    'BenchmarkModel': async (payload) => {
        const { modelId } = z.object({ modelId: z.string() }).parse(payload);
        return modelRegistryService.runBenchmark(modelId);
    },
    'SelectOptimalAgent': async (payload) => {
        const { taskType } = z.object({ taskType: z.enum(['REASONING', 'EXTRACTION', 'SPEED']) }).parse(payload);
        return modelRegistryService.selectOptimalModel(taskType);
    },
    'RecommendModelByObjective': async (payload) => {
        const { objective, intent } = z.object({
            objective: z.string().optional(),
            intent: z.string().optional()
        }).parse(payload);
        if (intent) {
            return modelRegistryService.recommendModelsByIntent(intent);
        }
        return modelRegistryService.selectModelsByObjective(objective || 'SCIENTIFIC');
    },
    'QueryModelGuardrails': async (payload) => {
        const { modelId } = z.object({ modelId: z.string() }).parse(payload);
        const models = await modelRegistryService.getModelLeaderboard();
        const model = models.find(m => m.id === modelId);
        return (model === null || model === void 0 ? void 0 : model.guardrails) || null;
    },
    'GetModelLeaderboard': async () => {
        return modelRegistryService.getModelLeaderboard();
    },
    'CompareModelsByPerformance': async (payload) => {
        const { modelIds } = z.object({ modelIds: z.array(z.string()) }).parse(payload);
        return modelRegistryService.getComparisonMatrix(modelIds);
    },
};
//# sourceMappingURL=model-handlers.js.map