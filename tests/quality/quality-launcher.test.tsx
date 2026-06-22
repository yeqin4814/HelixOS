/** @vitest-environment jsdom */
import React from "react"
import { describe, it, expect, vi, beforeEach } from "vitest"
import { fireEvent, render, screen } from "@testing-library/react"

// Mock the heavy tool surfaces composed by the launcher so the behavior test
// exercises launcher state transitions in isolation (not the full dashboard
// data layer). Each mock renders a unique marker we can assert against.
vi.mock("@/components/features/quality/center/QualityKPIHeader", () => ({
    QualityKPIHeader: () => <div>MOCK_KPI_HEADER</div>,
}))
vi.mock("@/components/features/quality/center/AssetGovernanceTable", () => ({
    AssetGovernanceTable: () => <div>MOCK_ASSET_TABLE</div>,
}))
vi.mock("@/components/features/quality/center/TrustIndexHeatmap", () => ({
    TrustIndexHeatmap: () => <div>MOCK_TRUST_HEATMAP</div>,
}))
vi.mock("@/components/features/quality/center/QualityRemediationFeed", () => ({
    QualityRemediationFeed: () => <div>MOCK_REMEDIATION_FEED</div>,
}))
vi.mock("@/components/features/quality/center/QualitySidebar", () => ({
    QualitySidebar: () => <div>MOCK_QUALITY_SIDEBAR</div>,
}))
vi.mock("@/components/features/quality/center/ModelTrustPanel", () => ({
    ModelTrustPanel: () => <div>MOCK_MODEL_TRUST</div>,
}))
vi.mock("@/components/features/quality/recent-incidents", () => ({
    RecentIncidents: () => <div>MOCK_RECENT_INCIDENTS</div>,
}))
vi.mock("@/app/quality/fit-assessment/page", () => ({
    default: () => <div>MOCK_FIT_ASSESSMENT</div>,
}))
vi.mock("@/app/quality/fit-library/page", () => ({
    default: () => <div>MOCK_FIT_LIBRARY</div>,
}))
vi.mock("@/app/quality/lineage/page", () => ({
    default: () => <div>MOCK_LINEAGE</div>,
}))
vi.mock("@/app/quality/monitoring/page", () => ({
    default: () => <div>MOCK_MONITORING</div>,
}))
vi.mock("@/app/quality/management/page", () => ({
    default: () => <div>MOCK_MANAGEMENT</div>,
}))

// Stub the streaming hook so activating the Quality Agent never triggers a real
// fetch — Phase 3 behavior under test is the chip → panel wiring, not transport.
vi.mock("@/lib/hooks/use-quality-stream", () => ({
    useQualityStream: () => undefined,
}))

// Phase 4 hooks — pulse returns a stable default; intent suggestion is
// controllable per-test so we can assert the suggested-tool chip.
const mockUseQualityPulse = vi.fn(() => ({
    ts: "2026-06-10T12:00:00.000Z",
    trustIndex: 0,
    openIssues: 0,
    monitoredAssets: 0,
    auditReadyPct: 100,
    ageSeconds: 0,
    source: "default" as const,
}))
const mockUseQualityIntent = vi.fn<() => unknown>(() => null)
vi.mock("@/lib/hooks/use-quality-pulse", () => ({
    useQualityPulse: () => mockUseQualityPulse(),
}))
vi.mock("@/lib/hooks/use-quality-intent", () => ({
    useQualityIntent: () => mockUseQualityIntent(),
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
    usePathname: () => "/quality",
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

import QualityPage from "@/app/quality/page"

describe("Quality Center launcher (M8 Phase 2)", () => {
    beforeEach(() => {
        document.body.innerHTML = ""
        __search = new URLSearchParams()
        mockUseQualityIntent.mockReturnValue(null)
    })

    it("renders the launcher empty state with intent input", () => {
        render(<QualityPage />)

        // Launcher heading present
        expect(screen.getByRole("heading", { name: /what should we measure today/i })).toBeTruthy()
        // Intent textarea present
        expect(document.getElementById("quality-center-intent")).toBeTruthy()
        // Quality Agent chip present
        expect(screen.getByRole("button", { name: /quality agent/i })).toBeTruthy()
        // Module menu trigger present
        expect(screen.getByRole("button", { name: /open module menu/i })).toBeTruthy()
    })

    it("keeps the overview portfolio scorecard mounted by default (regression)", () => {
        render(<QualityPage />)

        // selectedTool defaults to overview, so the demoted dashboard preview
        // must still mount its constituent surfaces.
        expect(screen.getByText("MOCK_KPI_HEADER")).toBeTruthy()
        expect(screen.getByText("MOCK_ASSET_TABLE")).toBeTruthy()
        expect(screen.getByText("MOCK_QUALITY_SIDEBAR")).toBeTruthy()
    })

    it("reveals a tool preview when a module is selected from the dropdown", () => {
        render(<QualityPage />)

        // Module not yet revealed
        expect(screen.queryByText("MOCK_FIT_ASSESSMENT")).toBeNull()

        // Open the + Module dropdown
        fireEvent.click(screen.getByRole("button", { name: /open module menu/i }))

        // Select Fit Assessment from the menu
        const fitAssessmentOption = screen.getByText("Fit Assessment")
        fireEvent.click(fitAssessmentOption)

        // The selected tool's preview is now rendered
        expect(screen.getByText("MOCK_FIT_ASSESSMENT")).toBeTruthy()

        // The progressive tools panel container is now active (workspace mode)
        const panel = screen.getByLabelText("Progressive tools panel")
        expect(panel.className).toContain("opacity-100")
    })

    it("switches between tool previews via the dropdown", () => {
        render(<QualityPage />)

        fireEvent.click(screen.getByRole("button", { name: /open module menu/i }))
        fireEvent.click(screen.getByText("Lineage & Traceability"))
        expect(screen.getByText("MOCK_LINEAGE")).toBeTruthy()

        fireEvent.click(screen.getByRole("button", { name: /open module menu/i }))
        fireEvent.click(screen.getByText("Config & Workflows"))
        expect(screen.getByText("MOCK_MANAGEMENT")).toBeTruthy()
    })

    it("closes the module dropdown after a selection", () => {
        render(<QualityPage />)

        fireEvent.click(screen.getByRole("button", { name: /open module menu/i }))
        // Subtitle text only exists inside the open dropdown
        expect(screen.getByText(/use-case fit-for-purpose evaluation/i)).toBeTruthy()

        fireEvent.click(screen.getByText("Fit Library"))
        expect(screen.queryByText(/use-case fit-for-purpose evaluation/i)).toBeNull()
    })

    it("reveals the Quality Agent panel when the chip is clicked", () => {
        render(<QualityPage />)

        // Panel not mounted before activation
        expect(screen.queryByText("Suggested Actions")).toBeNull()

        fireEvent.click(screen.getByRole("button", { name: /quality agent/i }))

        // Panel empty state with intent suggestion tabs is now visible
        expect(screen.getByText("Suggested Actions")).toBeTruthy()
        expect(screen.getByRole("button", { name: "Remediate" })).toBeTruthy()
    })

    it("selecting a module while the agent is open closes the agent panel (no dual render)", () => {
        render(<QualityPage />)

        // Open the Quality Agent panel
        fireEvent.click(screen.getByRole("button", { name: /quality agent/i }))
        expect(screen.getByText("Suggested Actions")).toBeTruthy()

        // Now pick a module from the dropdown
        fireEvent.click(screen.getByRole("button", { name: /open module menu/i }))
        fireEvent.click(screen.getByText("Fit Assessment"))

        // The agent panel is dismissed and the tool preview is shown — not both
        expect(screen.queryByText("Suggested Actions")).toBeNull()
        expect(screen.getByText("MOCK_FIT_ASSESSMENT")).toBeTruthy()
    })

    it("starts a Quality Agent turn when intent is sent", () => {
        render(<QualityPage />)

        const textarea = document.getElementById("quality-center-intent") as HTMLTextAreaElement
        fireEvent.change(textarea, { target: { value: "Measure the EHR dataset" } })
        fireEvent.click(screen.getByRole("button", { name: /^send$/i }))

        // The user turn bubble for the sent query appears in the conversation
        expect(screen.getByText("Measure the EHR dataset")).toBeTruthy()
        // Streaming placeholder is shown while the turn runs
        expect(screen.getByText("Working…")).toBeTruthy()
    })

    it("renders pulse stat pills in the launcher empty state (em dash for default trust index)", () => {
        render(<QualityPage />)

        // Default pulse renders an em dash for trust index, not an alarming 0
        expect(screen.getByText("Trust Index")).toBeTruthy()
        expect(screen.getByText("—")).toBeTruthy()
        expect(screen.getByText("Open Issues")).toBeTruthy()
        expect(screen.getByText("Audit Ready")).toBeTruthy()
    })

    it("surfaces a suggested-tool chip for a confident non-agent intent route", () => {
        mockUseQualityIntent.mockReturnValue({
            tool: "fit-assessment",
            confidence: 0.9,
            rationale: "User is asking about fit-for-purpose.",
        })
        render(<QualityPage />)

        const chip = screen.getByRole("button", { name: /open suggested tool fit assessment/i })
        expect(chip).toBeTruthy()

        // Clicking the chip reveals that tool's preview
        fireEvent.click(chip)
        expect(screen.getByText("MOCK_FIT_ASSESSMENT")).toBeTruthy()
    })

    it("does not surface a suggested-tool chip for the agent route", () => {
        mockUseQualityIntent.mockReturnValue({
            tool: "agent",
            confidence: 0.95,
            rationale: "Reasoning query — route to the Quality Agent.",
        })
        render(<QualityPage />)

        expect(screen.queryByRole("button", { name: /open suggested tool/i })).toBeNull()
    })

    it("does not surface a suggested-tool chip below the confidence threshold", () => {
        mockUseQualityIntent.mockReturnValue({
            tool: "lineage",
            confidence: 0.4,
            rationale: "Ambiguous.",
        })
        render(<QualityPage />)

        expect(screen.queryByRole("button", { name: /open suggested tool/i })).toBeNull()
    })
})
