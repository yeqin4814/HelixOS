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

vi.mock("@/lib/hooks/use-command-center-pulse", () => ({
    useCommandCenterPulse: () => ({}),
}))

vi.mock("@/lib/hooks/use-intent-suggestion", () => ({
    useIntentSuggestion: () => null,
}))

vi.mock("@/lib/hooks/use-governance-stream", () => ({
    useGovernanceStream: () => {},
}))

// Stateful next/navigation mock so the launcher's RESTful URL-backed view
// state (?tool / ?view=agent) drives re-renders inside jsdom.
let __search = new URLSearchParams()
const __subs = new Set<() => void>()
function __applyUrl(url: string) {
    const qIndex = url.indexOf("?")
    __search = new URLSearchParams(qIndex >= 0 ? url.slice(qIndex + 1) : "")
    __subs.forEach((fn) => fn())
}
vi.mock("next/navigation", () => ({
    useRouter: () => ({
        push: (url: string) => __applyUrl(url),
        replace: (url: string) => __applyUrl(url),
        prefetch: () => {},
        back: () => {},
        forward: () => {},
        refresh: () => {},
    }),
    usePathname: () => "/command-center",
    useSearchParams: () => {
        const [, force] = React.useReducer((x: number) => x + 1, 0)
        React.useEffect(() => {
            __subs.add(force)
            return () => {
                __subs.delete(force)
            }
        }, [force])
        return __search
    },
}))

describe("Command Center governance progress lifecycle", () => {
    beforeEach(() => {
        __search = new URLSearchParams()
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

    it("shows the expanded governance suggestion set on the empty state", () => {
        render(<CommandCenterPage />)

        act(() => {
            fireEvent.click(screen.getByRole("button", { name: /launch governance agent/i }))
        })

        // Default tab is "Risks" (Assessment category) — only those suggestions are rendered
        expect(screen.getByRole("button", { name: /Assess policy drift risk for current access approvals/i })).toBeInTheDocument()
        expect(screen.getByRole("button", { name: /Detect SoD and privileged access violations/i })).toBeInTheDocument()

        // Switch to Compliance tab and verify its suggestions
        act(() => {
            fireEvent.click(screen.getByRole("button", { name: /Compliance/i }))
        })
        expect(screen.getByRole("button", { name: /Review stale access and trigger certification/i })).toBeInTheDocument()
        expect(screen.getByRole("button", { name: /Generate audit-ready governance report/i })).toBeInTheDocument()

        // Switch back to Risks tab so the second test (which clicks that suggestion) still works
        act(() => {
            fireEvent.click(screen.getByRole("button", { name: /Risks/i }))
        })
    })

    it("shows working state when a suggestion is triggered", async () => {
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

        expect(screen.getByText(/Working/i)).toBeInTheDocument()
        expect(screen.getByText(/Understanding request/i)).toBeInTheDocument()
    })
})
