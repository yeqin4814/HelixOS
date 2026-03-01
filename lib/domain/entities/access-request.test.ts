import { describe, expect, it } from "vitest"
import { AccessRequestEntity } from "./access-request"

describe("AccessRequestEntity", () => {
    it("uses provided issueId when escalated", () => {
        const request = AccessRequestEntity.create({
            assetId: "asset-1",
            assetName: "Test Asset",
            requesterName: "User",
            planOfUse: "Research",
            userRole: "Business User",
        })

        request.applyDecision({
            status: "ESCALATED",
            reasoning: ["Needs review"],
            riskScore: 88,
            issueId: "INC-7777",
        })

        expect(request.toJSON().issueId).toBe("INC-7777")
    })
})
