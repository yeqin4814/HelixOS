import React from "react"
import { describe, it, expect, vi, beforeEach } from "vitest"
import { render, screen, fireEvent } from "@testing-library/react"

const mockBack = vi.fn()
const mockSearchParamsGet = vi.fn()

vi.mock("next/navigation", () => ({
    useRouter: () => ({
        back: mockBack,
    }),
    useSearchParams: () => ({
        get: mockSearchParamsGet,
    }),
}))

vi.mock("@/lib/actions/evidence-actions", () => ({
    triggerEvidenceAgentAction: vi.fn(),
    generateEvidenceAnalyticsObject: vi.fn(),
}))

vi.mock("@/lib/evidence-center/workflow-studies", () => ({
    getSavedWorkflowStudyById: vi.fn(),
}))

vi.mock("@/packages/core/agents/src/lightning-telemetry", () => ({
    generateTraceId: () => "trace-123",
}))

vi.mock("@/components/features/evidence-center", () => ({
    DoubleProgrammingDiff: () => null,
}))

vi.mock("@/components/features/evidence-center/components/scenario-content", () => ({
    ScenarioContent: () => <div>Scenario Content</div>,
}))

vi.mock("@/components/features/evidence-center/components/study-design-content", () => ({
    StudyDesignContent: () => <div>Study Design Content</div>,
}))

vi.mock("@/components/features/evidence-center/components/analytics-execution-layer", () => ({
    AnalyticsExecutionLayer: () => <div>Analytics Execution Layer</div>,
}))

vi.mock("@/components/features/evidence-center/components/data-layer-content", () => ({
    DataLayerContent: () => <div>Data Layer Content</div>,
}))

vi.mock("@/components/features/evidence-center/components/governance-reporting-layer", () => ({
    GovernanceLayerContent: () => <div>Governance Layer Content</div>,
    ReportingLayerContent: () => <div>Reporting Layer Content</div>,
}))

vi.mock("@/components/features/evidence-center/hypothesis-lab", () => ({
    HypothesisLab: ({ onComplete }: { onComplete?: (pico: unknown, traceId?: string) => void }) => (
        <button
            type="button"
            data-testid="complete-hypothesis"
            onClick={() => onComplete?.({
                population: "Adults with relapsed myeloma",
                intervention: "Drug A",
                comparator: "Standard of care",
                outcome: "PFS at 12 months",
            }, "trace-456")}
        >
            Complete Hypothesis
        </button>
    ),
}))

vi.mock("@/components/features/evidence-center/in-silico-workbench", () => ({
    InSilicoWorkbench: ({ pico }: { pico?: { outcome?: string } }) => (
        <div data-testid="in-silico-workbench">{pico?.outcome ?? "missing-outcome"}</div>
    ),
}))

import NewStudyPage from "./page"

describe("NewStudyPage", () => {
    beforeEach(() => {
        mockBack.mockReset()
        mockSearchParamsGet.mockReset()
        mockSearchParamsGet.mockReturnValue(null)
    })

    it("advances to the simulation step after hypothesis capture without requiring the removed study-name form", () => {
        render(<NewStudyPage />)

        fireEvent.click(screen.getByTestId("complete-hypothesis"))
        fireEvent.click(screen.getByRole("button", { name: /next phase/i }))

        expect(
            screen.getAllByText((_, node) => node?.textContent?.includes("Step 2 of 6") ?? false).length
        ).toBeGreaterThan(0)
        expect(screen.getByTestId("in-silico-workbench").textContent).toContain("PFS at 12 months")
    })
})
