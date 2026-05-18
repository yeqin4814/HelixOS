// @vitest-environment jsdom

import React from "react"
import { beforeEach, describe, expect, it, vi } from "vitest"
import { fireEvent, render, screen } from "@testing-library/react"

import { ReportsTab } from "@/components/features/safety/reports/ReportsTab"
import { AiAuditPanel } from "@/components/features/safety/audit/AiAuditPanel"
import { SignalAuditPanel } from "@/components/features/safety/audit/SignalAuditPanel"
import { type SafetySignalDisplay } from "@/components/features/safety/types"
import { SafetyWorkspace } from "@/components/features/safety/layout/SafetyWorkspace"

vi.mock("@copilotkit/react-core/v2", () => ({
  CopilotKit: ({ children }: { children: React.ReactNode }) => <>{children}</>,
  useAgent: () => ({
    agent: {
      isRunning: false,
      state: null,
    },
  }),
  useHumanInTheLoop: () => null,
  useFrontendTool: () => null,
  useRenderTool: () => null,
}))

vi.mock("@copilotkit/react-core", () => ({
  useCopilotChat: () => ({
    appendMessage: vi.fn(async () => undefined),
  }),
}))

vi.mock("@copilotkit/runtime-client-gql", () => ({
  TextMessage: class TextMessage {
    role: string
    content: string

    constructor({ role, content }: { role: string; content: string }) {
      this.role = role
      this.content = content
    }
  },
  MessageRole: {
    User: "user",
  },
}))

vi.mock("framer-motion", () => ({
  motion: {
    button: ({ children, ...props }: React.ComponentProps<"button">) => <button {...props}>{children}</button>,
    div: ({ children, ...props }: React.ComponentProps<"div">) => <div {...props}>{children}</div>,
  },
}))

const mockReplace = vi.fn()
const mockSearchParams = new URLSearchParams("tab=reports")

vi.mock("next/navigation", () => ({
  useSearchParams: () => mockSearchParams,
  useRouter: () => ({ replace: mockReplace }),
  usePathname: () => "/safety",
}))

const signal: SafetySignalDisplay = {
  id: "SIG-2426",
  product: "Cortegra",
  event: "Interstitial Lung Disease",
  state: "in_review",
  assignee: "pv-reviewer-1",
  sourceVersion: "FAERS-2026-Q2-v3",
  sourcePeriod: "2026 Q2",
  priority: "critical",
  disproportionalityLabel: "PRR",
  disproportionalityValue: "3.1",
  literatureCount: 4,
  lastRefresh: "1h ago",
  summary: "Signal requires cross-checking against recent literature.",
  rationale: "Reviewer confirmed the literature trend and wants a draft narrative.",
  evidence: [],
  timeline: [
    {
      id: "human-1",
      actor: "pv-reviewer-1",
      action: "Assigned",
      timestamp: "Now",
      note: "Human review began.",
      source: "human",
    },
    {
      id: "ai-1",
      actor: "Safety Agent",
      action: "Draft suggested",
      timestamp: "Now",
      note: "Agent proposed a report narrative.",
      source: "ai",
    },
  ],
  aiAssessment: {
    text: "A report-ready narrative was drafted for Cortegra and cites the current evidence stack [1].",
    citations: [
      { id: "lit-1", sourceType: "literature", label: "PMID 4521001" },
    ],
  },
  branchArtifacts: [
    {
      id: "SIG-2426-compare-related-signals",
      label: "Compare related signals",
      title: "Adjacent signal comparison",
      summary: "Previously saved comparison artifact.",
      rows: [
        { label: "Current signal", value: "Cortegra / Interstitial Lung Disease" },
      ],
      generatedAt: "2026-05-11",
    },
  ],
}

vi.stubGlobal(
  "fetch",
  vi.fn().mockResolvedValue({
    ok: true,
    json: async () => ({ events: signal.timeline }),
  }),
)

describe("Safety reports and audit separation", () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockReplace.mockReset()
    mockSearchParams.set("tab", "reports")
  })

  it("renders AI-drafted narrative content with visible citations and human edit context", () => {
    render(<ReportsTab signal={signal} canViewAiAudit={true} />)

    expect(screen.getByRole("heading", { name: /convert the active case into a traceable narrative artifact\./i })).toBeTruthy()
    expect(screen.getByText(/choose dossier depth/i)).toBeTruthy()
    expect(screen.getByText(/regulatory draft/i)).toBeTruthy()
    expect(screen.getByText(/PMID 4521001/i)).toBeTruthy()
    expect(screen.getByText(/reviewer confirmed the literature trend/i)).toBeTruthy()
    expect(screen.getByText(/workflow lineage/i)).toBeTruthy()
    expect(screen.getByText(/continue from this artifact/i)).toBeTruthy()
    expect(screen.getByText(/structured branch artifact/i)).toBeTruthy()
    expect(screen.getByText(/previously saved comparison artifact/i)).toBeTruthy()
  })

  it("requires an explicit dossier depth choice before export actions become active", () => {
    const onGenerateExport = vi.fn()

    render(<ReportsTab signal={signal} canViewAiAudit={true} onGenerateExport={onGenerateExport} />)

    const pdfButton = screen.getAllByRole("button", { name: /generate pdf export/i })[0]
    expect(pdfButton).toHaveProperty("disabled", true)
    expect(screen.getByText(/choose dossier depth/i)).toBeTruthy()

    fireEvent.click(screen.getByRole("button", { name: /full dossier/i }))

    expect(screen.getByText(/full dossier selected/i)).toBeTruthy()
    expect(pdfButton).toHaveProperty("disabled", false)

    fireEvent.click(pdfButton)
    expect(onGenerateExport).toHaveBeenCalledWith(signal.id, "PDF")
  })

  it("supports artifact-local continuation actions for refreshing the draft and reopening review", () => {
    const onGenerateAiDraft = vi.fn()
    const onOpenReview = vi.fn()
    const onLaunchFollowUp = vi.fn()

    render(
      <ReportsTab
        signal={signal}
        canViewAiAudit={true}
        onGenerateAiDraft={onGenerateAiDraft}
        onLaunchFollowUp={onLaunchFollowUp}
        onOpenReview={onOpenReview}
      />,
    )

    fireEvent.click(screen.getByRole("button", { name: /refresh draft/i }))
    fireEvent.click(screen.getByRole("button", { name: /return to review/i }))
    fireEvent.click(screen.getByRole("button", { name: /compare related signals/i }))

    expect(onGenerateAiDraft).toHaveBeenCalledWith(signal.id)
    expect(onOpenReview).toHaveBeenCalled()
    expect(onLaunchFollowUp).toHaveBeenCalledWith(
      expect.objectContaining({
        label: "Compare related signals",
      }),
    )
    expect(screen.getByText(/structured branch artifact/i)).toBeTruthy()
    expect(screen.getByText(/adjacent signal comparison/i)).toBeTruthy()
    expect(screen.getByText(/current signal/i)).toBeTruthy()
  })

  it("keeps human audit entries out of the AI audit panel and AI entries out of the human timeline", async () => {
    render(
      <div>
        <AiAuditPanel entries={signal.timeline.filter((entry) => entry.source === "ai")} canView={true} />
        <SignalAuditPanel signalId={signal.id} fallbackTimeline={signal.timeline} />
      </div>,
    )

    expect(screen.getByText(/agent proposed a report narrative/i)).toBeTruthy()
    expect(await screen.findByText(/human review began/i)).toBeTruthy()
    expect(screen.queryAllByText(/agent proposed a report narrative/i)).toHaveLength(1)
  })

  it("hides the AI audit panel from non-admin viewers", () => {
    const { container } = render(<AiAuditPanel entries={signal.timeline} canView={false} />)
    expect(container.innerHTML).toBe("")
  })

  it("uses the canvas shell for reports instead of the legacy sidebar workflow", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: RequestInfo | URL) => {
        const normalizedUrl = String(input).toLowerCase()

        if (normalizedUrl.endsWith("/api/safety/signals")) {
          return {
            ok: true,
            json: async () => ({ signals: [] }),
          }
        }

        if (normalizedUrl.endsWith("/api/safety/config")) {
          return {
            ok: true,
            json: async () => ({ products: [], events: [], rules: [] }),
          }
        }

        if (normalizedUrl.endsWith("/api/safety/diagnostics")) {
          return {
            ok: true,
            json: async () => ({
              failedImports: [],
              extractionFailures: [],
              citationGaps: [],
            }),
          }
        }

        return {
          ok: true,
          json: async () => ({ events: [] }),
        }
      }),
    )

    render(<SafetyWorkspace />)

    expect(
      await screen.findByRole("heading", {
        name: /draft the narrative last\. keep citations, rationale, and export actions in one place\./i,
      }),
    ).toBeTruthy()
    expect(screen.getByText(/narrative drafting/i)).toBeTruthy()
    expect(screen.queryByText(/choose a signal before drafting reports/i)).toBeNull()
    expect(screen.queryByText(/pv signal desk/i)).toBeNull()
  })
})