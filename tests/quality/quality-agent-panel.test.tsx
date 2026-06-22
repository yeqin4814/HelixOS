/** @vitest-environment jsdom */
import { describe, it, expect, vi, beforeEach } from "vitest"
import { fireEvent, render, screen } from "@testing-library/react"

import {
    QualityAgentPanel,
    type QualityTurn,
} from "@/components/features/quality/quality-agent-panel"
import { toScore } from "@/packages/core/agents/src/agentic-dqm/types"

describe("QualityAgentPanel (M8 Phase 3)", () => {
    beforeEach(() => {
        document.body.innerHTML = ""
    })

    it("renders the 3 intent suggestion tabs in the empty state", () => {
        render(<QualityAgentPanel conversation={[]} onSuggestionRun={vi.fn()} onRunAgain={vi.fn()} />)

        expect(screen.getByText("Suggested Actions")).toBeTruthy()
        expect(screen.getByRole("button", { name: "Measure" })).toBeTruthy()
        expect(screen.getByRole("button", { name: "Assess fit" })).toBeTruthy()
        expect(screen.getByRole("button", { name: "Remediate" })).toBeTruthy()
    })

    it("invokes onSuggestionRun with the suggestion description when a suggestion is clicked", () => {
        const onSuggestionRun = vi.fn()
        render(<QualityAgentPanel conversation={[]} onSuggestionRun={onSuggestionRun} onRunAgain={vi.fn()} />)

        fireEvent.click(screen.getByText("Measure a dataset"))
        expect(onSuggestionRun).toHaveBeenCalledWith(
            "Measure intrinsic quality for the oncology EHR dataset"
        )
    })

    it("switches the visible suggestions when a different tab is selected", () => {
        render(<QualityAgentPanel conversation={[]} onSuggestionRun={vi.fn()} onRunAgain={vi.fn()} />)

        // Measure suggestions visible by default
        expect(screen.getByText("Measure a dataset")).toBeTruthy()
        expect(screen.queryByText("Regulatory fit")).toBeNull()

        fireEvent.click(screen.getByRole("button", { name: "Assess fit" }))
        expect(screen.getByText("Regulatory fit")).toBeTruthy()
        expect(screen.queryByText("Measure a dataset")).toBeNull()
    })

    it("renders the streaming progress checklist for a running turn", () => {
        const running: QualityTurn = {
            id: "t1",
            query: "Measure the EHR dataset",
            status: "running",
            activeStep: 2,
            activeLabel: "Classifying quality intent",
        }
        render(<QualityAgentPanel conversation={[running]} onSuggestionRun={vi.fn()} onRunAgain={vi.fn()} />)

        expect(screen.getByText("Working…")).toBeTruthy()
        expect(screen.getByText("Measure the EHR dataset")).toBeTruthy()
        expect(screen.getByText("Gathering evidence from sub-agents")).toBeTruthy()
    })

    it("renders a structured verdict card with status, score and findings on complete", () => {
        const done: QualityTurn = {
            id: "t2",
            query: "Assess fit of the CRM dataset",
            status: "complete",
            activeStep: 5,
            completedAt: "10:30",
            result: {
                score: toScore(72),
                status: "warn",
                findings: ["Completeness below threshold", "Timeliness acceptable"],
                recommendation: "Conditionally fit — remediate completeness before submission.",
            },
        }
        render(<QualityAgentPanel conversation={[done]} onSuggestionRun={vi.fn()} onRunAgain={vi.fn()} />)

        // Deterministic status badge (rendered from structured field, not prose)
        expect(screen.getByText("Warn")).toBeTruthy()
        expect(screen.getByText(/Score 72/)).toBeTruthy()
        expect(screen.getByText("Completeness below threshold")).toBeTruthy()
        expect(
            screen.getByText("Conditionally fit — remediate completeness before submission.")
        ).toBeTruthy()
    })

    it("renders an error state with a retry control", () => {
        const onRunAgain = vi.fn()
        const errored: QualityTurn = {
            id: "t3",
            query: "Plan remediation",
            status: "error",
            activeStep: 1,
            errorMessage: "Upstream model unavailable",
        }
        render(<QualityAgentPanel conversation={[errored]} onSuggestionRun={vi.fn()} onRunAgain={onRunAgain} />)

        expect(screen.getByText("Run failed")).toBeTruthy()
        expect(screen.getByText("Upstream model unavailable")).toBeTruthy()

        fireEvent.click(screen.getByRole("button", { name: /retry/i }))
        expect(onRunAgain).toHaveBeenCalledWith("Plan remediation")
    })
})
