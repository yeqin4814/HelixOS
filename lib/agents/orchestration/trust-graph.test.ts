import { describe, it, expect, vi } from "vitest";
import { runTrustGraph } from "./trust-graph";

// Mock LangChain and local config
vi.mock("../voltagent-config", () => ({
    getLangChainModel: vi.fn(),
    logger: {
        info: vi.fn(),
        error: vi.fn(),
        warn: vi.fn(),
        debug: vi.fn(),
    },
    agentDefaults: {
        temperature: 0.7
    }
}));

describe("Trust Orchestration Integration", () => {
    it("should export runTrustGraph for high-level orchestration", () => {
        expect(runTrustGraph).toBeDefined();
    });
});
