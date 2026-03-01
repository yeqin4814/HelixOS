import { describe, it, expect, vi } from "vitest";
import { invokeModelPrompt } from "./model-invoke";
import { generateText } from "ai";

vi.mock("ai", () => ({
    generateText: vi.fn(),
}));

describe("invokeModelPrompt", () => {
    it("uses call() when available", async () => {
        const model = {
            call: vi.fn().mockResolvedValue({ text: "validation" }),
        };

        const text = await invokeModelPrompt(model, "classify");
        expect(text).toBe("validation");
        expect(model.call).toHaveBeenCalledWith({ prompt: "classify" });
    });

    it("uses generateText() when call() is unavailable", async () => {
        const model = {
            generateText: vi.fn().mockResolvedValue({ text: "governance" }),
        };

        const text = await invokeModelPrompt(model, "classify");
        expect(text).toBe("governance");
        expect(model.generateText).toHaveBeenCalledWith("classify");
    });

    it("falls back to ai.generateText() when model does not expose call or generateText", async () => {
        const model = {};
        vi.mocked(generateText).mockResolvedValue({ text: "observability" } as any);

        const text = await invokeModelPrompt(model, "classify");
        expect(text).toBe("observability");
        expect(generateText).toHaveBeenCalledWith({ model, prompt: "classify" });
    });
});
