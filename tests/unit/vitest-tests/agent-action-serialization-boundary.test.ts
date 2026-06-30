import { beforeEach, describe, expect, it, vi } from "vitest"

class FakeSerializableMessage {
    content: string

    constructor(content: string) {
        this.content = content
    }
}

const {
    semanticGenerateTextMock,
    verifyModelComplianceExecuteMock,
    generateTrustReportExecuteMock,
    partnershipExecuteMock,
    revalidatePathMock,
} = vi.hoisted(() => ({
    semanticGenerateTextMock: vi.fn(),
    verifyModelComplianceExecuteMock: vi.fn(),
    generateTrustReportExecuteMock: vi.fn(),
    partnershipExecuteMock: vi.fn(),
    revalidatePathMock: vi.fn(),
}))

vi.mock("@/packages/core/agents/src/semantic/semantic-orchestrator", () => ({
    semanticPlatformOrchestrator: {
        generateText: semanticGenerateTextMock,
    },
}))

vi.mock("@/lib/adapters/repositories/agent-model-auditor-adapter", () => ({
    AgentModelAuditorAdapter: class AgentModelAuditorAdapter {},
}))

vi.mock("@/lib/use-cases/verify-model-compliance", () => ({
    VerifyModelComplianceUseCase: class VerifyModelComplianceUseCase {
        execute = verifyModelComplianceExecuteMock
    },
}))

vi.mock("@/lib/use-cases/generate-trust-report", () => ({
    GenerateTrustReportUseCase: class GenerateTrustReportUseCase {
        execute = generateTrustReportExecuteMock
    },
}))

vi.mock("@/lib/adapters/repositories/agent-partnership-adapter", () => ({
    AgentPartnershipAdapter: class AgentPartnershipAdapter {},
}))

vi.mock("@/lib/use-cases/evaluate-partnership", () => ({
    EvaluatePartnershipUseCase: class EvaluatePartnershipUseCase {
        execute = partnershipExecuteMock
    },
}))

vi.mock("next/cache", () => ({
    revalidatePath: revalidatePathMock,
}))

import { semanticMarketplaceAction } from "@/lib/actions/semantic-market-actions"
import { verifyModelComplianceAction, generateTrustReportAction } from "@/lib/actions/model-actions"
import { initiatePartnershipAction } from "@/lib/actions/partnership-actions"

describe("Agent action serialization boundaries", () => {
    beforeEach(() => {
        vi.clearAllMocks()
    })

    it("preserves semantic plan while flattening class instances at the action boundary", async () => {
        semanticGenerateTextMock.mockResolvedValue({
            text: "Semantic synthesis complete.",
            state: {
                request: "Map vendor risk",
                intent: "risk",
                plan: {
                    tasks: [
                        { agentIntent: "modeling", objective: "Define schema" },
                    ],
                },
                results: {
                    delegate: new FakeSerializableMessage("delegate payload"),
                },
                auditTrail: ["semantic-ok"],
                finalResponse: "Semantic synthesis complete.",
            },
        })

        const result = await semanticMarketplaceAction("Map vendor risk") as {
            success: boolean
            state?: {
                plan?: unknown
                results?: {
                    delegate?: unknown
                }
            }
        }

        expect(result.success).toBe(true)
        expect(result.state).toBeDefined()
        const state = result.state
        if (!state) {
            throw new Error("Expected semanticMarketplaceAction to return state")
        }
        expect(state.plan).toEqual({
            tasks: [{ agentIntent: "modeling", objective: "Define schema" }],
        })
        expect(state.results?.delegate).toEqual({ content: "delegate payload" })
        expect(state.results?.delegate).not.toBeInstanceOf(FakeSerializableMessage)
    })

    it("clones verifyModelComplianceAction results into plain objects", async () => {
        verifyModelComplianceExecuteMock.mockResolvedValue({
            modelId: "model-1",
            status: "Compliant",
            score: 98,
            reasoning: "All checks passed.",
            violations: [],
            recommendations: ["Proceed"],
            timestamp: "2026-06-30T00:00:00.000Z",
            inspector: new FakeSerializableMessage("auditor note"),
        })

        const result = await verifyModelComplianceAction({
            id: "model-1",
            name: "Model 1",
            version: "1.0.0",
            purpose: "Risk scoring",
            riskLevel: "Low",
            status: "Production",
            driftScore: 0,
            complianceStatus: "Compliant",
            trainingData: "Standard corpus",
        } as any) as any

        expect(result.inspector).toEqual({ content: "auditor note" })
        expect(result.inspector).not.toBeInstanceOf(FakeSerializableMessage)
    })

    it("clones generateTrustReportAction results into plain objects", async () => {
        generateTrustReportExecuteMock.mockResolvedValue({
            aggregateScore: 91,
            compliantCount: 3,
            nonCompliantCount: 0,
            activeRisks: 1,
            summary: "Portfolio healthy.",
            topComplianceGaps: [{ area: "Monitoring", gap: "Add alert coverage" }],
            agentRecommendation: "Proceed with rollout.",
            explainer: new FakeSerializableMessage("trust note"),
        })

        const result = await generateTrustReportAction([
            {
                id: "model-1",
                name: "Model 1",
                version: "1.0.0",
                purpose: "Risk scoring",
                riskLevel: "Low",
                status: "Production",
                driftScore: 0,
                complianceStatus: "Compliant",
                trainingData: "Standard corpus",
            },
        ] as any) as any

        expect(result.explainer).toEqual({ content: "trust note" })
        expect(result.explainer).not.toBeInstanceOf(FakeSerializableMessage)
    })

    it("clones partnership action state and preserves revalidation", async () => {
        partnershipExecuteMock.mockResolvedValue({
            success: true,
            message: "Outreach drafted.",
            state: {
                remediation: new FakeSerializableMessage("email draft"),
            },
        })

        const result = await initiatePartnershipAction("vendor-1", "Acme Data", "OUTREACH") as any

        expect(revalidatePathMock).toHaveBeenCalledWith("/data-strategy")
        expect(result.state.remediation).toEqual({ content: "email draft" })
        expect(result.state.remediation).not.toBeInstanceOf(FakeSerializableMessage)
    })
})