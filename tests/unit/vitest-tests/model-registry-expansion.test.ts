import { describe, it, expect, vi, beforeEach } from "vitest";
import { getModel, fastModel, reasoningModel, defaultModel } from "@/packages/core/agents/src/voltagent-config";
import { fetchAIModels } from "@/lib/services/marketplace/model-service";

// Mock the environment
vi.mock("@ai-sdk/google", () => ({
    google: Object.assign(vi.fn(() => ({})), {
        embedding: vi.fn(() => ({}))
    })
}));
vi.mock("@ai-sdk/openai", () => ({
    createOpenAI: vi.fn(() => Object.assign(vi.fn(() => ({})), {
        embedding: vi.fn(() => ({}))
    }))
}));

describe("Model Registry Expansion & Tiered Strategy", () => {
    
    describe("VoltAgent Config Tiers", () => {
        it("should have models defined for all tiers", () => {
            expect(defaultModel).toBeDefined();
            expect(reasoningModel).toBeDefined();
            expect(fastModel).toBeDefined();
        });

        it("should correctly resolve models based on tiers", () => {
             // getModel is a function, we can at least verify it returns a valid object/function
             const model = getModel('reasoning');
             expect(model).toBeDefined();
        });
    });

    describe("Model Discovery Service", () => {
        it("should include gemma4:31b in the fetched AI models", async () => {
            const models = await fetchAIModels();
            const reasoningAgent = models.find(m => m.id === "gemma4:31b");
            
            expect(reasoningAgent).toBeDefined();
            expect(reasoningAgent?.name).toContain("Helix Reasoning Agent");
            expect(reasoningAgent?.riskLevel).toBe("High");
            expect(reasoningAgent?.status).toBe("Production");
        });

        it("should include qwen3.5:9b in the fetched AI models", async () => {
            const models = await fetchAIModels();
            const fastAgent = models.find(m => m.id === "qwen3.5:9b");
            
            expect(fastAgent).toBeDefined();
            expect(fastAgent?.name).toContain("Helix Fast Agent");
            expect(fastAgent?.riskLevel).toBe("Low");
        });
    });
});
