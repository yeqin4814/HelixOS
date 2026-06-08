/** @vitest-environment jsdom */

import React from "react"
import { describe, expect, it, vi, beforeEach, afterEach } from "vitest"
import { act, fireEvent, render, screen } from "@testing-library/react"
import "@testing-library/jest-dom"
import CommandCenterPage from "@/app/command-center/page"

vi.mock("next/dynamic", () => ({
    default: () => () => <div data-testid="risk-heatmap" />,
}))

vi.mock("@/components/layout/persona-guard", () => ({
    PersonaGuard: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}))

vi.mock("@/components/features/command-center/command-center-v2-shell", () => ({
    CommandCenterV2Shell: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}))

vi.mock("@/components/atomic/animated-section", () => ({
    AnimatedSection: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}))

vi.mock("@/components/features/command-center/policy-score-card", () => ({
    PolicyScoreCard: () => <div>Policy Score Card</div>,
}))

vi.mock("@/components/features/command-center/business-value-card", () => ({
    BusinessValueCard: () => <div>Business Value Card</div>,
}))

vi.mock("@/components/features/command-center/urgent-actions-list", () => ({
    UrgentActionsList: () => <div>Urgent Actions</div>,
}))

vi.mock("@/app/command-center/mission-control/page", () => ({
    default: () => <div>Mission Control Module</div>,
}))

vi.mock("@/app/command-center/requests/page", () => ({
    default: () => <div>Requests Module</div>,
}))

vi.mock("@/app/command-center/issues/page", () => ({
    default: () => <div>Issues Module</div>,
}))

vi.mock("@/app/command-center/scorecard/page", () => ({
    default: () => <div>Scorecard Module</div>,
}))

describe("Command Center governance progress lifecycle", () => {
    beforeEach(() => {
        vi.useFakeTimers()
        vi.stubGlobal(
            "fetch",
            vi.fn().mockResolvedValue({
                ok: true,
                json: async () => ({
                    result: {
                        title: "Governance Risk & Action Summary",
                        summary: "Policy drift remains concentrated in exception-heavy workflows.",
                        actions: [
                            "Escalate top exception cluster.",
                            "Apply stricter evidence requirements.",
                        ],
                    },
                }),
            })
        )
    })

    afterEach(() => {
        vi.runOnlyPendingTimers()
        vi.useRealTimers()
        vi.unstubAllGlobals()
    })

    it("shows progress while running and removes it after results render", async () => {
        render(<CommandCenterPage />)

        act(() => {
            fireEvent.click(screen.getByRole("button", { name: /launch governance agent/i }))
        })

        act(() => {
            fireEvent.click(
                screen.getByRole("button", {
                    name: /Assess policy drift risk for current access approvals/i,
                })
            )
        })

        expect(screen.getByText(/Running:/i)).toBeInTheDocument()
        expect(screen.getByText(/Understanding request/i)).toBeInTheDocument()

        act(() => {
            vi.runAllTimers()
        })

        await act(async () => {
            await Promise.resolve()
        })

        expect(screen.queryByText(/Running:/i)).not.toBeInTheDocument()
        expect(screen.getByText(/Governance Risk & Action Summary/i)).toBeInTheDocument()
    })
})
