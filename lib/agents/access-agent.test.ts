import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AccessAgentAdapter } from "./access-agent";
import { AccessRequestEntity } from "../domain/entities/access-request";
import { accessPlatformOrchestrator } from "./access/access-orchestrator";

vi.mock("./access/access-orchestrator", () => ({
    accessPlatformOrchestrator: {
        generateText: vi.fn(),
    },
}));

describe("AccessAgentAdapter", () => {
    beforeEach(() => {
        vi.useFakeTimers();
    });

    afterEach(() => {
        vi.useRealTimers();
        vi.clearAllMocks();
    });

    it("escalates when the access orchestrator does not respond in time", async () => {
        vi.mocked(accessPlatformOrchestrator.generateText).mockImplementation(
            () => new Promise(() => undefined),
        );

        const request = AccessRequestEntity.create({
            assetId: "asset-1",
            assetName: "Trial Design Cohort",
            requesterName: "Ralph Test",
            planOfUse: "Ralph Loop Verification",
            userRole: "business_user",
        });

        const evaluationPromise = new AccessAgentAdapter().evaluate(request);
        let resolvedValue: Awaited<typeof evaluationPromise> | null = null;
        evaluationPromise.then((value) => {
            resolvedValue = value;
        });

        await vi.advanceTimersByTimeAsync(15001);

        expect(resolvedValue).toEqual({
            status: "ESCALATED",
            reasoning: ["System error during orchestration. Escalating for manual review."],
            riskScore: 100,
        });
    });
});
